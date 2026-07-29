import { SlashCommandBuilder } from 'discord.js';
import { updateStatus, getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseStatusEmbed } from '../../embeds/caseEmbeds.js';
import { isValidCaseNumber, isValidStatus } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';
import { CASE_STATUS } from '../../utils/constants.js';

export const data = new SlashCommandBuilder()
  .setName('status')
  .setDescription('Update case status')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to update')
      .setRequired(true)
      .setMinValue(1)
  )
  .addStringOption(option =>
    option.setName('new_status')
      .setDescription('New status')
      .setRequired(true)
      .addChoices(...Object.values(CASE_STATUS).map(status => ({ name: status, value: status })))
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case status', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to update case status. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');
  const newStatus = interaction.options.getString('new_status');

  if (!isValidCaseNumber(caseNumber)) {
    await interaction.reply({
      content: 'Invalid case number.',
      ephemeral: true
    });
    return;
  }

  if (!isValidStatus(newStatus)) {
    await interaction.reply({
      content: 'Invalid status.',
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

  const oldStatus = caseData.status;

  if (oldStatus === newStatus) {
    await interaction.reply({
      content: `Case #${caseNumber} already has status: ${newStatus}`,
      ephemeral: true
    });
    return;
  }

  try {
    // Update the case status
    const updatedCase = updateStatus(caseData.id, guildId, newStatus, userId);
    if (!updatedCase) {
      await interaction.reply({
        content: 'Failed to update case status. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createCaseStatusEmbed(updatedCase, oldStatus, newStatus, userId);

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
    command('case status', userId, guildId, { caseNumber, oldStatus, newStatus });

    await interaction.reply({
      content: `Case #${caseNumber} status updated from ${oldStatus} to ${newStatus}`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to update case status', err);
    await interaction.reply({
      content: 'An error occurred while updating the case status.',
      ephemeral: true
    });
  }
}
