import { SlashCommandBuilder } from 'discord.js';
import { addRaider, updateRaiderMessageId } from '../../services/raiderService.js';
import { getGuildSettings } from '../../utils/permissions.js';
import { createRaiderAddedEmbed } from '../../embeds/raiderEmbeds.js';
import { isValidDiscordId, sanitizeInput } from '../../utils/validators.js';
import { error as logError, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('add')
  .setDescription('Add a user to the known raiders database')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('Username of the raider')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('User ID of the raider')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('proof')
      .setDescription('Proof/evidence of raiding behavior')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if settings are configured
  const settings = getGuildSettings(guildId);
  if (!settings || !settings.raiders_channel_id) {
    await interaction.reply({
      content: 'Bot settings not configured. Please ask an owner to configure the Raiders channel.',
      ephemeral: true
    });
    return;
  }

  const username = sanitizeInput(interaction.options.getString('username'));
  const targetUserId = interaction.options.getString('user_id');
  const proof = sanitizeInput(interaction.options.getString('proof'));

  if (!isValidDiscordId(targetUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  try {
    // Add the raider
    const newRaider = addRaider({
      guild_id: guildId,
      username: username,
      user_id: targetUserId,
      proof: proof,
      added_by: userId
    });

    if (!newRaider) {
      await interaction.reply({
        content: 'Failed to add raider. They may already be in the database.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createRaiderAddedEmbed(newRaider);

    // Send to raiders channel
    const raidersChannel = await interaction.guild.channels.fetch(settings.raiders_channel_id);
    const message = await raidersChannel.send({ embeds: [embed] });

    // Update raider with message ID
    updateRaiderMessageId(newRaider.id, message.id);

    // DM the raider
    try {
      const targetUser = await interaction.client.users.fetch(targetUserId);
      await targetUser.send({
        content: `You have been added to a known raiders database.\n\nUsername: ${username}\nUser ID: ${targetUserId}`
      });
    } catch (err) {
      logError('Failed to DM raider', err);
    }

    // Log command
    command('raider add', userId, guildId, { username, targetUserId });

    await interaction.reply({
      content: `${username} added to known raiders database.`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to add raider', err);
    await interaction.reply({
      content: 'An error occurred while adding the raider.',
      ephemeral: true
    });
  }
}
