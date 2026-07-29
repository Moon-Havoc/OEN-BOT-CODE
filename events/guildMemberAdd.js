import { Events } from 'discord.js';
import { getRaiderByUser } from '../services/raiderService.js';
import { getWatchlistByUser } from '../services/watchlistService.js';
import { getGuildTrustedUsers } from '../services/trustService.js';
import { getGuildSettings } from '../utils/permissions.js';
import { createRaidAlertEmbed } from '../embeds/raiderEmbeds.js';
import { createWatchlistActivityEmbed } from '../embeds/watchlistEmbeds.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.GuildMemberAdd;

export async function execute(member) {
  const guildId = member.guild.id;
  const userId = member.user.id;
  const username = member.user.username;

  try {
    const settings = getGuildSettings(guildId);
    if (!settings) return;

    // Check if user is a known raider
    const raiderData = getRaiderByUser(guildId, userId);
    if (raiderData) {
      // DM all trusted users
      const trustedUsers = getGuildTrustedUsers(guildId);
      
      for (const trusted of trustedUsers) {
        try {
          const trustedUser = await member.client.users.fetch(trusted.user_id);
          const embed = createRaidAlertEmbed(raiderData, member.guild.name, member.joinedAt);
          await trustedUser.send({ embeds: [embed] });
          
          info('Raid alert sent', {
            raider: username,
            raiderId: userId,
            trustedUser: trusted.user_id
          });
        } catch (err) {
          logError('Failed to send raid alert DM', err);
        }
      }
    }

    // Check if user is on watchlist
    const watchlistData = getWatchlistByUser(guildId, userId);
    if (watchlistData && settings.watchlist_channel_id) {
      try {
        const watchlistChannel = await member.guild.channels.fetch(settings.watchlist_channel_id);
        const embed = createWatchlistActivityEmbed(
          { username, user_id: userId },
          'Joined Server',
          `User joined the server at ${member.joinedAt}`
        );
        await watchlistChannel.send({ embeds: [embed] });
        
        info('Watchlist activity alert sent', {
          username,
          userId,
          action: 'joined'
        });
      } catch (err) {
        logError('Failed to send watchlist alert', err);
      }
    }
  } catch (err) {
    logError('Failed in guildMemberAdd event', err);
  }
}
