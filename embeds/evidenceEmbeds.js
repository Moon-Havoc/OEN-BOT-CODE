import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { formatDate, userMention } from '../utils/helpers.js';

/**
 * Create evidence added embed
 */
export function createEvidenceEmbed(evidenceData, caseNumber) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.EVIDENCE)
    .setTitle(`Evidence Added - Case #${caseNumber}`)
    .addFields(
      { name: 'Evidence #', value: evidenceData.evidence_number.toString(), inline: true },
      { name: 'Type', value: evidenceData.evidence_type, inline: true },
      { name: 'Submitted By', value: userMention(evidenceData.submitted_by), inline: true },
      { name: 'Timestamp', value: formatDate(evidenceData.timestamp), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseNumber} • Evidence #${evidenceData.evidence_number}` });

  if (evidenceData.evidence_content) {
    embed.addFields({ name: 'Content', value: evidenceData.evidence_content, inline: false });
  }

  if (evidenceData.attachment_url) {
    embed.addFields({ name: 'Attachment', value: evidenceData.attachment_url, inline: false });
  }

  if (evidenceData.notes) {
    embed.addFields({ name: 'Notes', value: evidenceData.notes, inline: false });
  }

  return embed;
}
