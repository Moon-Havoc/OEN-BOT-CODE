import { SlashCommandBuilder } from 'discord.js';
import { addToWatchlist, updateWatchlistMessageId } from '../../services/watchlistService.js';
import { getGuildSettings } from '../../utils/permissions.js';
import { createWatchlistAddedEmbed } from '../../embeds/watchlistEmbeds.js';
import { isValidDiscordId, sanitizeInput } from '../../utils/validators.js';
import { error as logError, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('add')
  .setDescription('Add a user to the watchlist')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('Username of the user')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('User ID of the user')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('reason')
      .setDescription('Reason for watchlist')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if settings are configured
  const settings = getGuildSettings(guildId);
  if (!settings || !settings.watchlist_channel_id) {
    await interaction.reply({
      content: 'Bot settings not configured. Please ask an owner to configure the Watchlist channel.',
      ephemeral: true
    });
    return;
  }

  const username = sanitizeInput(interaction.options.getString('username'));
  const targetUserId = interaction.options.getString('user_id');
  const reason = sanitizeInput(interaction.options.getString('reason'));

  if (!isValidDiscordId(targetUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  try {
    // Add to watchlist
    const newEntry = addToWatchlist({
      guild_id: guildId,
      username: username,
      user_id: targetUserId,
      reason: reason,
      added_by: userId
    });

    if (!newEntry) {
      await interaction.reply({
        content: 'Failed to add user to watchlist. They may already be on the watchlist.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createWatchlistAddedEmbed(newEntry);

    // Send to watchlist channel
    const watchlistChannel = await interaction.guild.channels.fetch(settings.watchlist_channel_id);
    const message = await watchlistChannel.send({ embeds: [embed] });

    // Update watchlist with message ID
    updateWatchlistMessageId(newEntry.id, message.id);

    // DM the watched user
    try {
      const targetUser = await interaction.client.users.fetch(targetUserId);
      await targetUser.send({
        content: `You have been added to a monitoring watchlist.\n\nUsername: ${username}\nUser ID: ${targetUserId}`
      });
    } catch (err) {
      logError('Failed to DM watched user', err);
    }

    // Log command
    command('watchlist add', userId, guildId, { username, targetUserId });

    await interaction.reply({
      content: `${username} added to watchlist.`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to add to watchlist', err);
    await interaction.reply({
      content: 'An error occurred while adding the user to watchlist.',
      ephemeral: true
    });
  }
}
