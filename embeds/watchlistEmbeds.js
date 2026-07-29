import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { formatDate, userMention } from '../utils/helpers.js';

/**
 * Create watchlist added embed
 */
export function createWatchlistAddedEmbed(watchlistData) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.WATCHLIST)
    .setTitle('👁️ User Added to Watchlist')
    .addFields(
      { name: 'Username', value: watchlistData.username, inline: true },
      { name: 'User ID', value: watchlistData.user_id, inline: true },
      { name: 'Added By', value: userMention(watchlistData.added_by), inline: true },
      { name: 'Date Added', value: formatDate(watchlistData.date_added), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Watchlist System' });

  if (watchlistData.reason) {
    embed.addFields({ name: 'Reason', value: watchlistData.reason, inline: false });
  }

  return embed;
}

/**
 * Create watchlist removed embed
 */
export function createWatchlistRemovedEmbed(watchlistData, removedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle('✅ User Removed from Watchlist')
    .addFields(
      { name: 'Username', value: watchlistData.username, inline: true },
      { name: 'User ID', value: watchlistData.user_id, inline: true },
      { name: 'Removed By', value: userMention(removedBy), inline: true },
      { name: 'Removed At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Watchlist System' });

  return embed;
}

/**
 * Create watchlist monitoring embed (for activity alerts)
 */
export function createWatchlistActivityEmbed(userData, action, details) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.WATCHLIST)
    .setTitle('👁️ Watchlist Activity Detected')
    .addFields(
      { name: 'Username', value: userData.username, inline: true },
      { name: 'User ID', value: userData.user_id, inline: true },
      { name: 'Action', value: action, inline: true },
      { name: 'Timestamp', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Watchlist Monitoring System' });

  if (details) {
    embed.addFields({ name: 'Details', value: details, inline: false });
  }

  return embed;
}
