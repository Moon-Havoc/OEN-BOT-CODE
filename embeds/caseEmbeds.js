import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { formatDate, userMention } from '../utils/helpers.js';

/**
 * Create case embed for new case
 */
export function createCaseEmbed(caseData) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.OPEN)
    .setTitle(`Case #${caseData.case_number} • ${caseData.subject_username}`)
    .addFields(
      { name: 'Subject Username', value: caseData.subject_username, inline: true },
      { name: 'Subject ID', value: caseData.subject_user_id, inline: true },
      { name: 'Reporter', value: userMention(caseData.reporter), inline: true },
      { name: 'Severity', value: caseData.severity, inline: true },
      { name: 'Evidence Type', value: caseData.evidence_type, inline: true },
      { name: 'Status', value: caseData.status, inline: true },
      { name: 'Opened By', value: userMention(caseData.reporter), inline: true },
      { name: 'Created', value: formatDate(caseData.created_at), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseData.case_number}` });

  if (caseData.investigator_id) {
    embed.addFields({ name: 'Assigned Investigator', value: userMention(caseData.investigator_id), inline: true });
  }

  return embed;
}

/**
 * Create case status embed
 */
export function createCaseStatusEmbed(caseData, oldStatus, newStatus, updatedBy) {
  const embed = new EmbedBuilder()
    .setColor(getStatusColor(newStatus))
    .setTitle(`Case #${caseData.case_number} • Status Updated`)
    .addFields(
      { name: 'Case Number', value: `#${caseData.case_number}`, inline: true },
      { name: 'Subject', value: caseData.subject_username, inline: true },
      { name: 'Old Status', value: oldStatus, inline: true },
      { name: 'New Status', value: newStatus, inline: true },
      { name: 'Updated By', value: userMention(updatedBy), inline: true },
      { name: 'Updated At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseData.case_number}` });

  return embed;
}

/**
 * Create case closed embed
 */
export function createCaseClosedEmbed(caseData, closedBy, summary) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.CLOSED)
    .setTitle(`Case #${caseData.case_number} • Closed`)
    .addFields(
      { name: 'Case Number', value: `#${caseData.case_number}`, inline: true },
      { name: 'Subject', value: caseData.subject_username, inline: true },
      { name: 'Subject ID', value: caseData.subject_user_id, inline: true },
      { name: 'Reporter', value: userMention(caseData.reporter), inline: true },
      { name: 'Severity', value: caseData.severity, inline: true },
      { name: 'Result', value: caseData.status, inline: true },
      { name: 'Closed By', value: userMention(closedBy), inline: true },
      { name: 'Closed Date', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseData.case_number}` });

  if (summary) {
    embed.addFields({ name: 'Summary', value: summary });
  }

  return embed;
}

/**
 * Create case reopened embed
 */
export function createCaseReopenedEmbed(caseData, reopenedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.OPEN)
    .setTitle(`Case #${caseData.case_number} • Reopened`)
    .addFields(
      { name: 'Case Number', value: `#${caseData.case_number}`, inline: true },
      { name: 'Subject', value: caseData.subject_username, inline: true },
      { name: 'Reopened By', value: userMention(reopenedBy), inline: true },
      { name: 'Reopened At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseData.case_number}` });

  return embed;
}

/**
 * Create case assigned embed
 */
export function createCaseAssignedEmbed(caseData, assignedTo, assignedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle(`Case #${caseData.case_number} • Investigator Assigned`)
    .addFields(
      { name: 'Case Number', value: `#${caseData.case_number}`, inline: true },
      { name: 'Subject', value: caseData.subject_username, inline: true },
      { name: 'Assigned To', value: userMention(assignedTo), inline: true },
      { name: 'Assigned By', value: userMention(assignedBy), inline: true },
      { name: 'Assigned At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: `Case #${caseData.case_number}` });

  return embed;
}

/**
 * Create case search results embed
 */
export function createCaseSearchEmbed(cases, page = 1, totalPages = 1) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle(`Case Search Results`)
    .setDescription(`Found ${cases.length} case(s)`);

  cases.forEach((c, index) => {
    embed.addFields({
      name: `#${c.case_number} - ${c.subject_username}`,
      value: `Status: ${c.status} | Severity: ${c.severity} | Created: ${formatDate(c.created_at)}`,
      inline: false
    });
  });

  embed.setFooter({ text: `Page ${page}/${totalPages}` });

  return embed;
}

/**
 * Create case history embed
 */
export function createCaseHistoryEmbed(userData, cases, watchlistStatus, raiderStatus) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle(`User History: ${userData.username}`)
    .addFields(
      { name: 'User ID', value: userData.user_id, inline: true },
      { name: 'Total Cases', value: cases.length.toString(), inline: true },
      { name: 'Open Cases', value: cases.filter(c => c.status === 'Open').length.toString(), inline: true },
      { name: 'Closed Cases', value: cases.filter(c => c.status === 'Closed').length.toString(), inline: true },
      { name: 'Watchlist Status', value: watchlistStatus ? '⚠️ On Watchlist' : '✅ Not on Watchlist', inline: true },
      { name: 'Raider Status', value: raiderStatus ? '⚠️ Known Raider' : '✅ Not Known Raider', inline: true }
    );

  if (cases.length > 0) {
    const caseList = cases.map(c => `#${c.case_number} - ${c.status} - ${c.severity}`).join('\n');
    embed.addFields({ name: 'Cases', value: caseList, inline: false });
  }

  embed.setTimestamp();

  return embed;
}

/**
 * Get color based on status
 */
function getStatusColor(status) {
  const colorMap = {
    'Open': COLORS.OPEN,
    'Under Investigation': COLORS.UNDER_INVESTIGATION,
    'Awaiting Evidence': COLORS.AWAITING_EVIDENCE,
    'Delayed': COLORS.DELAYED,
    'Closed': COLORS.CLOSED,
  };
  return colorMap[status] || COLORS.INFO;
}
