import { SlashCommandBuilder } from 'discord.js';
import { searchCases, getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseSearchEmbed } from '../../embeds/caseEmbeds.js';
import { createPaginationButtons } from '../../buttons/paginationButtons.js';
import { isValidCaseNumber, isValidDiscordId, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';
import { paginate } from '../../utils/helpers.js';
import { CASE_STATUS, SEVERITY } from '../../utils/constants.js';

export const data = new SlashCommandBuilder()
  .setName('search')
  .setDescription('Search for cases')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Search by case number')
      .setRequired(false)
      .setMinValue(1)
  )
  .addStringOption(option =>
    option.setName('username')
      .setDescription('Search by subject username')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('Search by subject user ID')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('reporter')
      .setDescription('Search by reporter')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('investigator_id')
      .setDescription('Search by assigned investigator ID')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('status')
      .setDescription('Search by status')
      .setRequired(false)
      .addChoices(...Object.values(CASE_STATUS).map(status => ({ name: status, value: status })))
  )
  .addStringOption(option =>
    option.setName('severity')
      .setDescription('Search by severity')
      .setRequired(false)
      .addChoices(...Object.values(SEVERITY).map(sev => ({ name: sev, value: sev })))
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case search', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to search cases. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');
  const username = interaction.options.getString('username');
  const userIdOption = interaction.options.getString('user_id');
  const reporter = interaction.options.getString('reporter');
  const investigatorId = interaction.options.getString('investigator_id');
  const status = interaction.options.getString('status');
  const severity = interaction.options.getString('severity');

  // Build filters
  const filters = {};
  if (caseNumber) {
    if (!isValidCaseNumber(caseNumber)) {
      await interaction.reply({
        content: 'Invalid case number.',
        ephemeral: true
      });
      return;
    }
    filters.caseNumber = caseNumber;
  }
  if (username) {
    filters.subjectUsername = sanitizeInput(username);
  }
  if (userIdOption) {
    if (!isValidDiscordId(userIdOption)) {
      await interaction.reply({
        content: 'Invalid user ID.',
        ephemeral: true
      });
      return;
    }
    filters.subjectUserId = userIdOption;
  }
  if (reporter) {
    filters.reporter = sanitizeInput(reporter);
  }
  if (investigatorId) {
    if (!isValidDiscordId(investigatorId)) {
      await interaction.reply({
        content: 'Invalid investigator ID.',
        ephemeral: true
      });
      return;
    }
    filters.investigatorId = investigatorId;
  }
  if (status) {
    filters.status = status;
  }
  if (severity) {
    filters.severity = severity;
  }

  // If no filters provided, return error
  if (Object.keys(filters).length === 0) {
    await interaction.reply({
      content: 'Please provide at least one search filter.',
      ephemeral: true
    });
    return;
  }

  try {
    const results = searchCases(guildId, filters);

    if (results.length === 0) {
      await interaction.reply({
        content: 'No cases found matching your search criteria.',
        ephemeral: true
      });
      return;
    }

    if (results.length === 1) {
      // Single result, show case details
      const caseData = results[0];
      await interaction.reply({
        content: `Case #${caseData.case_number} found.`,
        ephemeral: true
      });
      return;
    }

    // Multiple results, use pagination
    const { items, currentPage, totalPages, hasNext, hasPrevious } = paginate(results, 1, 5);

    const embed = createCaseSearchEmbed(items, currentPage, totalPages);
    const buttons = createPaginationButtons(currentPage, totalPages, 'case_search');

    await interaction.reply({
      embeds: [embed],
      components: [buttons],
      ephemeral: true
    });

    // Log command
    command('case search', userId, guildId, { filters, resultCount: results.length });
  } catch (err) {
    logError('Failed to search cases', err);
    await interaction.reply({
      content: 'An error occurred while searching cases.',
      ephemeral: true
    });
  }
}
