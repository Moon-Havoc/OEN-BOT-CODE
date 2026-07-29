import { SlashCommandBuilder } from 'discord.js';
import { getCasesByUser } from '../../services/caseService.js';
import { getWatchlistByUser } from '../../services/watchlistService.js';
import { getRaiderByUser } from '../../services/raiderService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseHistoryEmbed } from '../../embeds/caseEmbeds.js';
import { isValidDiscordId, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('history')
  .setDescription('View complete user history')
  .addStringOption(option =>
    option.setName('username')
      .setDescription('Username to search')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('User ID to search')
      .setRequired(false)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case history', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to view user history. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const username = interaction.options.getString('username');
  const targetUserId = interaction.options.getString('user_id');

  // At least one option is required
  if (!username && !targetUserId) {
    await interaction.reply({
      content: 'Please provide either a username or user ID to search.',
      ephemeral: true
    });
    return;
  }

  let searchUserId = targetUserId;

  // If only username provided, we can't search by username directly
  // In a real implementation, you might want to search cases by username
  if (username && !targetUserId) {
    await interaction.reply({
      content: 'User ID is required for history search. Please provide the user ID.',
      ephemeral: true
    });
    return;
  }

  if (!isValidDiscordId(searchUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  try {
    // Get user's cases
    const cases = getCasesByUser(guildId, searchUserId);
    
    // Check watchlist status
    const watchlistEntry = getWatchlistByUser(guildId, searchUserId);
    
    // Check raider status
    const raiderEntry = getRaiderByUser(guildId, searchUserId);

    // Get username from cases or watchlist/raider entries
    const displayName = cases[0]?.subject_username || 
                       watchlistEntry?.username || 
                       raiderEntry?.username || 
                       'Unknown';

    const userData = {
      username: displayName,
      user_id: searchUserId
    };

    const embed = createCaseHistoryEmbed(userData, cases, !!watchlistEntry, !!raiderEntry);

    // Log command
    command('case history', userId, guildId, { targetUserId: searchUserId, caseCount: cases.length });

    await interaction.reply({
      embeds: [embed],
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to get user history', err);
    await interaction.reply({
      content: 'An error occurred while retrieving user history.',
      ephemeral: true
    });
  }
}
