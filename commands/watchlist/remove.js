import { SlashCommandBuilder } from 'discord.js';
import { removeFromWatchlist, getWatchlistByUser } from '../../services/watchlistService.js';
import { getGuildSettings } from '../../utils/permissions.js';
import { createWatchlistRemovedEmbed } from '../../embeds/watchlistEmbeds.js';
import { isValidDiscordId } from '../../utils/validators.js';
import { error as logError, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('remove')
  .setDescription('Remove a user from the watchlist')
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('User ID of the user to remove')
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

  // Get the watchlist entry
  const watchlistData = getWatchlistByUser(guildId, targetUserId);
  if (!watchlistData) {
    await interaction.reply({
      content: 'User not found on watchlist.',
      ephemeral: true
    });
    return;
  }

  try {
    // Remove from watchlist
    const removed = removeFromWatchlist(guildId, targetUserId, userId);
    if (!removed) {
      await interaction.reply({
        content: 'Failed to remove user from watchlist.',
        ephemeral: true
      });
      return;
    }

    // Delete original message if possible
    if (watchlistData.message_id) {
      try {
        const settings = getGuildSettings(guildId);
        if (settings && settings.watchlist_channel_id) {
          const watchlistChannel = await interaction.guild.channels.fetch(settings.watchlist_channel_id);
          const message = await watchlistChannel.messages.fetch(watchlistData.message_id);
          await message.delete();
        }
      } catch (err) {
        logError('Failed to delete watchlist message', err);
      }
    }

    // Create embed
    const embed = createWatchlistRemovedEmbed(watchlistData, userId);

    // Send to watchlist channel
    const settings = getGuildSettings(guildId);
    if (settings && settings.watchlist_channel_id) {
      const watchlistChannel = await interaction.guild.channels.fetch(settings.watchlist_channel_id);
      await watchlistChannel.send({ embeds: [embed] });
    }

    // Log command
    command('watchlist remove', userId, guildId, { targetUserId });

    await interaction.reply({
      content: `User removed from watchlist.`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to remove from watchlist', err);
    await interaction.reply({
      content: 'An error occurred while removing the user from watchlist.',
      ephemeral: true
    });
  }
}
