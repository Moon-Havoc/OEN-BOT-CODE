import { SlashCommandBuilder } from 'discord.js';
import { addEvidence } from '../../services/evidenceService.js';
import { getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator, getGuildSettings } from '../../utils/permissions.js';
import { createEvidenceEmbed } from '../../embeds/evidenceEmbeds.js';
import { isValidCaseNumber, isValidEvidenceType, isValidAttachmentUrl, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';
import { EVIDENCE_TYPES } from '../../utils/constants.js';

export const data = new SlashCommandBuilder()
  .setName('add-evidence')
  .setDescription('Add evidence to a case')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to add evidence to')
      .setRequired(true)
      .setMinValue(1)
  )
  .addStringOption(option =>
    option.setName('evidence_type')
      .setDescription('Type of evidence')
      .setRequired(true)
      .addChoices(...Object.values(EVIDENCE_TYPES).map(type => ({ name: type, value: type })))
  )
  .addStringOption(option =>
    option.setName('content')
      .setDescription('Evidence content or description')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('attachment_url')
      .setDescription('URL to attachment (image, video, PDF, etc.)')
      .setRequired(false)
  )
  .addStringOption(option =>
    option.setName('notes')
      .setDescription('Additional notes')
      .setRequired(false)
  )
  .addAttachmentOption(option =>
    option.setName('attachment')
      .setDescription('Upload an attachment')
      .setRequired(false)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case add-evidence', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to add evidence. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');
  const evidenceType = interaction.options.getString('evidence_type');
  const content = interaction.options.getString('content');
  const attachmentUrl = interaction.options.getString('attachment_url');
  const notes = interaction.options.getString('notes');
  const attachment = interaction.options.getAttachment('attachment');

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

  // Validate evidence type
  if (!isValidEvidenceType(evidenceType)) {
    await interaction.reply({
      content: 'Invalid evidence type.',
      ephemeral: true
    });
    return;
  }

  // Handle attachment
  let finalAttachmentUrl = attachmentUrl;
  if (attachment) {
    finalAttachmentUrl = attachment.url;
  } else if (attachmentUrl && !isValidAttachmentUrl(attachmentUrl)) {
    await interaction.reply({
      content: 'Invalid attachment URL. Must be a valid URL or have a valid file extension.',
      ephemeral: true
    });
    return;
  }

  // At least content or attachment is required
  if (!content && !finalAttachmentUrl) {
    await interaction.reply({
      content: 'Please provide either content or an attachment.',
      ephemeral: true
    });
    return;
  }

  try {
    // Add the evidence
    const newEvidence = addEvidence({
      guild_id: guildId,
      case_id: caseData.id,
      evidence_type: evidenceType,
      evidence_content: sanitizeInput(content) || null,
      attachment_url: finalAttachmentUrl || null,
      submitted_by: userId,
      notes: sanitizeInput(notes) || null
    });

    if (!newEvidence) {
      await interaction.reply({
        content: 'Failed to add evidence. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createEvidenceEmbed(newEvidence, caseNumber);

    // Update forum thread if exists
    if (caseData.forum_thread_id) {
      try {
        const thread = await interaction.guild.channels.fetch(caseData.forum_thread_id);
        
        const messageOptions = { embeds: [embed] };
        
        // If attachment was uploaded, attach it to the forum message
        if (attachment) {
          messageOptions.files = [attachment];
        }
        
        await thread.send(messageOptions);
      } catch (err) {
        logError('Failed to update forum thread', err);
      }
    }

    // Log command
    command('case add-evidence', userId, guildId, { caseNumber, evidenceType });

    await interaction.reply({
      content: `Evidence #${newEvidence.evidence_number} added to Case #${caseNumber} successfully!`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to add evidence', err);
    await interaction.reply({
      content: 'An error occurred while adding evidence.',
      ephemeral: true
    });
  }
}
