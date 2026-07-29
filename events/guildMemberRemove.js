import { Events } from 'discord.js';
import { getWatchlistByUser } from '../services/watchlistService.js';
import { getGuildSettings } from '../utils/permissions.js';
import { createWatchlistActivityEmbed } from '../embeds/watchlistEmbeds.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.GuildMemberRemove;

export async function execute(member) {
  const guildId = member.guild.id;
  const userId = member.user.id;
  const username = member.user.username;

  try {
    const settings = getGuildSettings(guildId);
    if (!settings || !settings.watchlist_channel_id) return;

    // Check if user is on watchlist
    const watchlistData = getWatchlistByUser(guildId, userId);
    if (watchlistData) {
      try {
        const watchlistChannel = await member.guild.channels.fetch(settings.watchlist_channel_id);
        const embed = createWatchlistActivityEmbed(
          { username, user_id: userId },
          'Left Server',
          `User left the server at ${new Date().toISOString()}`
        );
        await watchlistChannel.send({ embeds: [embed] });
        
        info('Watchlist activity alert sent', {
          username,
          userId,
          action: 'left'
        });
      } catch (err) {
        logError('Failed to send watchlist alert', err);
      }
    }
  } catch (err) {
    logError('Failed in guildMemberRemove event', err);
  }
}
