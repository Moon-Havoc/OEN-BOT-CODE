import { SlashCommandBuilder } from 'discord.js';
import { removeRaider, getRaiderByUser } from '../../services/raiderService.js';
import { getGuildSettings } from '../../utils/permissions.js';
import { createRaiderRemovedEmbed } from '../../embeds/raiderEmbeds.js';
import { isValidDiscordId } from '../../utils/validators.js';
import { error as logError, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('remove')
  .setDescription('Remove a user from the known raiders database')
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('User ID of the raider to remove')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  const targetUserId = interaction.options.getString('user_id');

  if (!isValidDiscordId(targetUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  // Get the raider entry
  const raiderData = getRaiderByUser(guildId, targetUserId);
  if (!raiderData) {
    await interaction.reply({
      content: 'User not found in raiders database.',
      ephemeral: true
    });
    return;
  }

  try {
    // Remove the raider
    const removed = removeRaider(guildId, targetUserId, userId);
    if (!removed) {
      await interaction.reply({
        content: 'Failed to remove raider from database.',
        ephemeral: true
      });
      return;
    }

    // Delete original message if possible
    if (raiderData.message_id) {
      try {
        const settings = getGuildSettings(guildId);
        if (settings && settings.raiders_channel_id) {
          const raidersChannel = await interaction.guild.channels.fetch(settings.raiders_channel_id);
          const message = await raidersChannel.messages.fetch(raiderData.message_id);
          await message.delete();
        }
      } catch (err) {
        logError('Failed to delete raider message', err);
      }
    }

    // Create embed
    const embed = createRaiderRemovedEmbed(raiderData, userId);

    // Send to raiders channel
    const settings = getGuildSettings(guildId);
    if (settings && settings.raiders_channel_id) {
      const raidersChannel = await interaction.guild.channels.fetch(settings.raiders_channel_id);
      await raidersChannel.send({ embeds: [embed] });
    }

    // Log command
    command('raider remove', userId, guildId, { targetUserId });

    await interaction.reply({
      content: `User removed from known raiders database.`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to remove raider', err);
    await interaction.reply({
      content: 'An error occurred while removing the raider.',
      ephemeral: true
    });
  }
}
