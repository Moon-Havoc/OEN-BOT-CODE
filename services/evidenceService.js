import * as evidenceQueries from '../database/queries/evidence.js';
import * as investigatorQueries from '../database/queries/investigators.js';
import * as timelineQueries from '../database/queries/timeline.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { TIMELINE_ACTIONS } from '../utils/constants.js';
import { error as logError } from '../utils/logger.js';

/**
 * Add evidence to a case
 * @param {object} evidenceData - Evidence data
 * @returns {object|null} - Created evidence or null
 */
export function addEvidence(evidenceData) {
  try {
    const timestamp = getUTCTimestamp();
    const evidenceNumber = evidenceQueries.getNextEvidenceNumber(evidenceData.case_id);
    
    const newEvidence = evidenceQueries.createEvidence({
      ...evidenceData,
      evidence_number: evidenceNumber,
      timestamp,
    });

    // Update investigator stats
    investigatorQueries.incrementEvidenceAdded(evidenceData.guild_id, evidenceData.submitted_by);

    // Create timeline entry
    timelineQueries.createTimelineEntry({
      guild_id: evidenceData.guild_id,
      case_id: evidenceData.case_id,
      action_type: TIMELINE_ACTIONS.EVIDENCE_ADDED,
      action_details: `Evidence #${evidenceNumber} (${evidenceData.evidence_type}) added by ${evidenceData.submitted_by}`,
      performed_by: evidenceData.submitted_by,
      timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: evidenceData.guild_id,
      moderator_id: evidenceData.submitted_by,
      action: 'evidence_added',
      target: `Evidence #${evidenceNumber}`,
      details: JSON.stringify(evidenceData),
      timestamp,
    });

    return newEvidence;
  } catch (err) {
    logError('Failed to add evidence', err);
    return null;
  }
}

/**
 * Get evidence for a case
 * @param {number} caseId - Case internal ID
 * @returns {Array} - Array of evidence
 */
export function getEvidenceByCase(caseId) {
  try {
    return evidenceQueries.getEvidenceByCase(caseId);
  } catch (err) {
    logError('Failed to get evidence by case', err);
    return [];
  }
}

/**
 * Get evidence by ID
 * @param {number} id - Evidence internal ID
 * @returns {object|null} - Evidence or null
 */
export function getEvidenceById(id) {
  try {
    return evidenceQueries.getEvidenceById(id);
  } catch (err) {
    logError('Failed to get evidence by ID', err);
    return null;
  }
}
