import * as caseQueries from '../database/queries/cases.js';
import * as investigatorQueries from '../database/queries/investigators.js';
import * as timelineQueries from '../database/queries/timeline.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { TIMELINE_ACTIONS } from '../utils/constants.js';
import { error as logError } from '../utils/logger.js';

/**
 * Open a new case
 * @param {object} caseData - Case data
 * @returns {object|null} - Created case or null
 */
export function openCase(caseData) {
  try {
    const timestamp = getUTCTimestamp();
    const caseNumber = caseQueries.getNextCaseNumber(caseData.guild_id);
    
    const newCase = caseQueries.createCase({
      ...caseData,
      case_number: caseNumber,
      status: 'Open',
      created_at: timestamp,
      updated_at: timestamp,
    });

    // Update investigator stats
    investigatorQueries.incrementCasesOpened(caseData.guild_id, caseData.reporter);

    // Create timeline entry
    timelineQueries.createTimelineEntry({
      guild_id: caseData.guild_id,
      case_id: newCase.id,
      action_type: TIMELINE_ACTIONS.OPENED,
      action_details: `Case opened by ${caseData.reporter}`,
      performed_by: caseData.reporter,
      timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: caseData.guild_id,
      moderator_id: caseData.reporter,
      action: 'case_opened',
      target: `Case #${caseNumber}`,
      details: JSON.stringify(caseData),
      timestamp,
    });

    return newCase;
  } catch (err) {
    logError('Failed to open case', err);
    return null;
  }
}

/**
 * Close a case
 * @param {number} caseId - Case internal ID
 * @param {string} guildId - Guild ID
 * @param {string} summary - Closing summary
 * @param {string} closedBy - User ID of closer
 * @returns {object|null} - Updated case or null
 */
export function closeCase(caseId, guildId, summary, closedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const caseData = caseQueries.getCaseById(caseId);
    
    if (!caseData) {
      return null;
    }

    const updated = caseQueries.closeCase(caseId, summary, timestamp);
    
    if (updated) {
      // Update investigator stats
      investigatorQueries.incrementCasesClosed(guildId, closedBy);

      // Create timeline entry
      timelineQueries.createTimelineEntry({
        guild_id: guildId,
        case_id: caseId,
        action_type: TIMELINE_ACTIONS.CLOSED,
        action_details: `Case closed by ${closedBy}`,
        performed_by: closedBy,
        timestamp,
      });

      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: closedBy,
        action: 'case_closed',
        target: `Case #${caseData.case_number}`,
        details: summary,
        timestamp,
      });
    }

    return caseQueries.getCaseById(caseId);
  } catch (err) {
    logError('Failed to close case', err);
    return null;
  }
}

/**
 * Reopen a case
 * @param {number} caseId - Case internal ID
 * @param {string} guildId - Guild ID
 * @param {string} reopenedBy - User ID of reopener
 * @returns {object|null} - Updated case or null
 */
export function reopenCase(caseId, guildId, reopenedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const caseData = caseQueries.getCaseById(caseId);
    
    if (!caseData) {
      return null;
    }

    const updated = caseQueries.reopenCase(caseId, timestamp);
    
    if (updated) {
      // Update investigator stats
      investigatorQueries.incrementCasesReopened(guildId, reopenedBy);

      // Create timeline entry
      timelineQueries.createTimelineEntry({
        guild_id: guildId,
        case_id: caseId,
        action_type: TIMELINE_ACTIONS.REOPENED,
        action_details: `Case reopened by ${reopenedBy}`,
        performed_by: reopenedBy,
        timestamp,
      });

      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: reopenedBy,
        action: 'case_reopened',
        target: `Case #${caseData.case_number}`,
        timestamp,
      });
    }

    return caseQueries.getCaseById(caseId);
  } catch (err) {
    logError('Failed to reopen case', err);
    return null;
  }
}

/**
 * Update case status
 * @param {number} caseId - Case internal ID
 * @param {string} guildId - Guild ID
 * @param {string} newStatus - New status
 * @param {string} updatedBy - User ID of updater
 * @returns {object|null} - Updated case or null
 */
export function updateStatus(caseId, guildId, newStatus, updatedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const caseData = caseQueries.getCaseById(caseId);
    
    if (!caseData) {
      return null;
    }

    const oldStatus = caseData.status;
    const updated = caseQueries.updateCaseStatus(caseId, newStatus, timestamp);
    
    if (updated) {
      // Create timeline entry
      timelineQueries.createTimelineEntry({
        guild_id: guildId,
        case_id: caseId,
        action_type: TIMELINE_ACTIONS.STATUS_CHANGED,
        action_details: `Status changed from ${oldStatus} to ${newStatus} by ${updatedBy}`,
        performed_by: updatedBy,
        timestamp,
      });

      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: updatedBy,
        action: 'status_changed',
        target: `Case #${caseData.case_number}`,
        details: `${oldStatus} -> ${newStatus}`,
        timestamp,
      });
    }

    return caseQueries.getCaseById(caseId);
  } catch (err) {
    logError('Failed to update case status', err);
    return null;
  }
}

/**
 * Assign investigator to case
 * @param {number} caseId - Case internal ID
 * @param {string} guildId - Guild ID
 * @param {string} investigatorId - Investigator user ID
 * @param {string} assignedBy - User ID of assigner
 * @returns {object|null} - Updated case or null
 */
export function assignInvestigator(caseId, guildId, investigatorId, assignedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const caseData = caseQueries.getCaseById(caseId);
    
    if (!caseData) {
      return null;
    }

    const updated = caseQueries.updateCaseInvestigator(caseId, investigatorId, timestamp);
    
    if (updated) {
      // Create timeline entry
      timelineQueries.createTimelineEntry({
        guild_id: guildId,
        case_id: caseId,
        action_type: TIMELINE_ACTIONS.ASSIGNED,
        action_details: `Assigned to ${investigatorId} by ${assignedBy}`,
        performed_by: assignedBy,
        timestamp,
      });

      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: assignedBy,
        action: 'investigator_assigned',
        target: `Case #${caseData.case_number}`,
        details: `Assigned to ${investigatorId}`,
        timestamp,
      });
    }

    return caseQueries.getCaseById(caseId);
  } catch (err) {
    logError('Failed to assign investigator', err);
    return null;
  }
}

/**
 * Search cases
 * @param {string} guildId - Guild ID
 * @param {object} filters - Search filters
 * @returns {Array} - Array of matching cases
 */
export function searchCases(guildId, filters) {
  try {
    return caseQueries.searchCases(guildId, filters);
  } catch (err) {
    logError('Failed to search cases', err);
    return [];
  }
}

/**
 * Get case by number
 * @param {string} guildId - Guild ID
 * @param {number} caseNumber - Case number
 * @returns {object|null} - Case or null
 */
export function getCaseByNumber(guildId, caseNumber) {
  try {
    return caseQueries.getCaseByNumber(guildId, caseNumber);
  } catch (err) {
    logError('Failed to get case by number', err);
    return null;
  }
}

/**
 * Get cases by user
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {Array} - Array of cases
 */
export function getCasesByUser(guildId, userId) {
  try {
    return caseQueries.getCasesByUser(guildId, userId);
  } catch (err) {
    logError('Failed to get cases by user', err);
    return [];
  }
}

/**
 * Update forum thread ID
 * @param {number} caseId - Case internal ID
 * @param {string} forumThreadId - Forum thread ID
 * @returns {boolean} - True if updated
 */
export function updateForumThread(caseId, forumThreadId) {
  try {
    return caseQueries.updateCaseForumThread(caseId, forumThreadId);
  } catch (err) {
    logError('Failed to update forum thread', err);
    return false;
  }
}
