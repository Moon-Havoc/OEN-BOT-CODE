import { Events } from 'discord.js';
import { getWatchlistByUser } from '../services/watchlistService.js';
import { getGuildSettings } from '../utils/permissions.js';
import { createWatchlistActivityEmbed } from '../embeds/watchlistEmbeds.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.MessageCreate;

export async function execute(message) {
  // Ignore bot messages
  if (message.author.bot) return;

  const guildId = message.guildId;
  const userId = message.author.id;
  const username = message.author.username;

  try {
    const settings = getGuildSettings(guildId);
    if (!settings || !settings.watchlist_channel_id) return;

    // Check if user is on watchlist
    const watchlistData = getWatchlistByUser(guildId, userId);
    if (watchlistData) {
      try {
        const watchlistChannel = await message.guild.channels.fetch(settings.watchlist_channel_id);
        const embed = createWatchlistActivityEmbed(
          { username, user_id: userId },
          'Message Sent',
          `Channel: ${message.channel.name}\nContent: ${message.content.slice(0, 200)}${message.content.length > 200 ? '...' : ''}`
        );
        await watchlistChannel.send({ embeds: [embed] });
        
        info('Watchlist activity alert sent', {
          username,
          userId,
          action: 'message_sent'
        });
      } catch (err) {
        logError('Failed to send watchlist alert', err);
      }
    }
  } catch (err) {
    logError('Failed in messageCreate event', err);
  }
}
