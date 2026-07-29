import { SlashCommandBuilder } from 'discord.js';
import { reopenCase, getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseReopenedEmbed } from '../../embeds/caseEmbeds.js';
import { isValidCaseNumber, isValidDiscordId, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('reopen')
  .setDescription('Reopen a closed case')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to reopen')
      .setRequired(true)
      .setMinValue(1)
  )
  .addStringOption(option =>
    option.setName('username')
      .setDescription('Subject username (for verification)')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('user_id')
      .setDescription('Subject user ID (for verification)')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case reopen', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to reopen cases. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');
  const username = sanitizeInput(interaction.options.getString('username'));
  const subjectUserId = interaction.options.getString('user_id');

  if (!isValidCaseNumber(caseNumber)) {
    await interaction.reply({
      content: 'Invalid case number.',
      ephemeral: true
    });
    return;
  }

  if (!isValidDiscordId(subjectUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  // Get the case
  const caseData = getCaseByNumber(guildId, caseNumber);
  if (!caseData) {
    await interaction.reply({
      content: `Case #${caseNumber} not found.`,
      ephemeral: true
    });
    return;
  }

  // Verify username and user ID match
  if (caseData.subject_username.toLowerCase() !== username.toLowerCase() || 
      caseData.subject_user_id !== subjectUserId) {
    await interaction.reply({
      content: 'Username or User ID does not match case records. Verification failed.',
      ephemeral: true
    });
    return;
  }

  if (caseData.status !== 'Closed') {
    await interaction.reply({
      content: `Case #${caseNumber} is not closed. Current status: ${caseData.status}`,
      ephemeral: true
    });
    return;
  }

  try {
    // Reopen the case
    const updatedCase = reopenCase(caseData.id, guildId, userId);
    if (!updatedCase) {
      await interaction.reply({
        content: 'Failed to reopen case. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createCaseReopenedEmbed(updatedCase, userId);

    // Update forum thread if exists
    if (caseData.forum_thread_id) {
      try {
        const thread = await interaction.guild.channels.fetch(caseData.forum_thread_id);
        await thread.send({ embeds: [embed] });
      } catch (err) {
        logError('Failed to update forum thread', err);
      }
    }

    // Log command
    command('case reopen', userId, guildId, { caseNumber });

    await interaction.reply({
      content: `Case #${caseNumber} reopened successfully!`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to reopen case', err);
    await interaction.reply({
      content: 'An error occurred while reopening the case.',
      ephemeral: true
    });
  }
}
