import { SlashCommandBuilder } from 'discord.js';
import { getInvestigatorLeaderboard, getGuildStats } from '../../services/statsService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createLeaderboardEmbed } from '../../embeds/statsEmbeds.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('investigator')
  .setDescription('View investigator activity leaderboard');

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('investigator', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to view the leaderboard. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  try {
    const investigators = getInvestigatorLeaderboard(guildId);
    const guildStats = getGuildStats(guildId);

    const embed = createLeaderboardEmbed(investigators, guildStats);

    // Log command
    command('investigator', userId, guildId);

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to get investigator leaderboard', err);
    await interaction.reply({
      content: 'An error occurred while retrieving the leaderboard.',
      ephemeral: true
    });
  }
}
