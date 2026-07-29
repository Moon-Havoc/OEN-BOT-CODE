import { SlashCommandBuilder } from 'discord.js';
import { closeCase } from '../../services/caseService.js';
import { getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator, getGuildSettings } from '../../utils/permissions.js';
import { createCaseCloseModal } from '../../modals/caseModals.js';
import { createCaseClosedEmbed } from '../../embeds/caseEmbeds.js';
import { generateTranscript } from '../../utils/transcript.js';
import { createCaseLog } from '../../database/queries/caseLogs.js';
import { isValidCaseNumber, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';
import { getUTCTimestamp } from '../../utils/helpers.js';

export const data = new SlashCommandBuilder()
  .setName('close')
  .setDescription('Close an investigation case')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to close')
      .setRequired(true)
      .setMinValue(1)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case close', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to close cases. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  // Check if settings are configured
  const settings = getGuildSettings(guildId);
  if (!settings || !settings.case_logs_channel_id) {
    await interaction.reply({
      content: 'Bot settings not configured. Please ask an owner to configure the Case Logs channel.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');

  if (!isValidCaseNumber(caseNumber)) {
    await interaction.reply({
      content: 'Invalid case number.',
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

  if (caseData.status === 'Closed') {
    await interaction.reply({
      content: `Case #${caseNumber} is already closed.`,
      ephemeral: true
    });
    return;
  }

  // Show modal for summary
  const modal = createCaseCloseModal();
  await interaction.showModal(modal);

  // Handle modal submission
  try {
    const modalSubmit = await interaction.awaitModalSubmit({
      time: 60000,
      filter: i => i.customId === 'case_close' && i.user.id === userId
    });

    const summary = sanitizeInput(modalSubmit.fields.getTextInputValue('summary'));

    if (!summary || summary.length < 10) {
      await modalSubmit.reply({
        content: 'Summary must be at least 10 characters long.',
        ephemeral: true
      });
      return;
    }

    // Close the case
    const updatedCase = closeCase(caseData.id, guildId, summary, userId);
    if (!updatedCase) {
      await modalSubmit.reply({
        content: 'Failed to close case. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Generate transcript
    let transcriptPath = null;
    try {
      transcriptPath = generateTranscript(caseData.id);
    } catch (err) {
      logError('Failed to generate transcript', err);
    }

    // Create case log entry
    const forumThreadLink = caseData.forum_thread_id 
      ? `https://discord.com/channels/${guildId}/${caseData.forum_thread_id}`
      : null;

    createCaseLog({
      guild_id: guildId,
      case_number: caseNumber,
      username: caseData.subject_username,
      user_id: caseData.subject_user_id,
      reporter: caseData.reporter,
      severity: caseData.severity,
      result: 'Closed',
      summary: summary,
      closed_by: userId,
      closed_date: getUTCTimestamp(),
      forum_thread_link: forumThreadLink,
      transcript_file: transcriptPath
    });

    // Send to case logs channel
    const logsChannel = await interaction.guild.channels.fetch(settings.case_logs_channel_id);
    const embed = createCaseClosedEmbed(updatedCase, userId, summary);

    const messageOptions = {
      embeds: [embed]
    };

    // Attach transcript if generated
    if (transcriptPath) {
      messageOptions.files = [{
        attachment: transcriptPath,
        name: `case-${caseNumber}-transcript.html`
      }];
    }

    await logsChannel.send(messageOptions);

    // Update forum thread
    if (caseData.forum_thread_id) {
      try {
        const thread = await interaction.guild.channels.fetch(caseData.forum_thread_id);
        await thread.send({ embeds: [embed] });
      } catch (err) {
        logError('Failed to update forum thread', err);
      }
    }

    // Log command
    command('case close', userId, guildId, { caseNumber });

    await modalSubmit.reply({
      content: `Case #${caseNumber} closed successfully! Transcript generated and logged.`,
      ephemeral: true
    });
  } catch (err) {
    if (err.code === 'INTERACTION_COLLECTOR_ERROR') {
      await interaction.followUp({
        content: 'Modal submission timed out.',
        ephemeral: true
      });
    } else {
      logError('Failed to handle modal submission', err);
    }
  }
}
