import { Events } from 'discord.js';
import { getWatchlistByUser } from '../services/watchlistService.js';
import { getGuildSettings } from '../utils/permissions.js';
import { createWatchlistActivityEmbed } from '../embeds/watchlistEmbeds.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.GuildMemberUpdate;

export async function execute(oldMember, newMember) {
  const guildId = newMember.guild.id;
  const userId = newMember.user.id;
  const username = newMember.user.username;

  try {
    const settings = getGuildSettings(guildId);
    if (!settings || !settings.watchlist_channel_id) return;

    // Check if nickname changed
    if (oldMember.nickname !== newMember.nickname) {
      const watchlistData = getWatchlistByUser(guildId, userId);
      if (watchlistData) {
        try {
          const watchlistChannel = await newMember.guild.channels.fetch(settings.watchlist_channel_id);
          const embed = createWatchlistActivityEmbed(
            { username, user_id: userId },
            'Nickname Changed',
            `Old: ${oldMember.nickname || 'None'}\nNew: ${newMember.nickname || 'None'}`
          );
          await watchlistChannel.send({ embeds: [embed] });
          
          info('Watchlist activity alert sent', {
            username,
            userId,
            action: 'nickname_changed'
          });
        } catch (err) {
          logError('Failed to send watchlist alert', err);
        }
      }
    }
  } catch (err) {
    logError('Failed in guildMemberUpdate event', err);
  }
}
