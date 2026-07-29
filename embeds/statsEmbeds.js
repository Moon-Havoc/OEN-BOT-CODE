import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { userMention } from '../utils/helpers.js';

/**
 * Create investigator leaderboard embed
 */
export function createLeaderboardEmbed(investigators, guildStats) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle('📊 Investigator Leaderboard')
    .addFields(
      { name: 'Total Cases Opened', value: guildStats.totalOpened.toString(), inline: true },
      { name: 'Total Cases Closed', value: guildStats.totalClosed.toString(), inline: true },
      { name: 'Total Evidence Added', value: guildStats.totalEvidence.toString(), inline: true },
      { name: 'Active Investigations', value: guildStats.activeCases.toString(), inline: true },
      { name: 'Average Investigation Time', value: guildStats.avgTime || 'N/A', inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Investigator Statistics' });

  if (investigators.length > 0) {
    const leaderboard = investigators
      .sort((a, b) => (b.cases_opened + b.cases_closed) - (a.cases_opened + a.cases_closed))
      .slice(0, 10)
      .map((inv, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        return `${medal} ${userMention(inv.user_id)} - ${inv.cases_opened + inv.cases_closed} cases (${inv.cases_closed} closed)`;
      })
      .join('\n');

    embed.addFields({ name: 'Top Investigators', value: leaderboard || 'No data available', inline: false });
  }

  return embed;
}
