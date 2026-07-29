import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create evidence entry
 * @param {object} evidenceData - Evidence data
 * @returns {object} - Created evidence
 */
export function createEvidence(evidenceData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO evidence (
        guild_id, case_id, evidence_number, evidence_type, evidence_content,
        attachment_url, submitted_by, timestamp, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      evidenceData.guild_id,
      evidenceData.case_id,
      evidenceData.evidence_number,
      evidenceData.evidence_type,
      evidenceData.evidence_content || null,
      evidenceData.attachment_url || null,
      evidenceData.submitted_by,
      evidenceData.timestamp,
      evidenceData.notes || null
    );

    return getEvidenceById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create evidence', err);
    throw err;
  }
}

/**
 * Get evidence by internal ID
 * @param {number} id - Evidence internal ID
 * @returns {object|null} - Evidence or null
 */
export function getEvidenceById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM evidence WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get evidence by ID', err);
    return null;
  }
}

/**
 * Get all evidence for a case
 * @param {number} caseId - Case internal ID
 * @returns {Array} - Array of evidence
 */
export function getEvidenceByCase(caseId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM evidence WHERE case_id = ? ORDER BY evidence_number ASC');
    return stmt.all(caseId);
  } catch (err) {
    logError('Failed to get evidence by case', err);
    return [];
  }
}

/**
 * Get next evidence number for a case
 * @param {number} caseId - Case internal ID
 * @returns {number} - Next evidence number
 */
export function getNextEvidenceNumber(caseId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT MAX(evidence_number) as max_num FROM evidence WHERE case_id = ?');
    const result = stmt.get(caseId);
    return (result.max_num || 0) + 1;
  } catch (err) {
    logError('Failed to get next evidence number', err);
    return 1;
  }
}

/**
 * Get evidence count for a case
 * @param {number} caseId - Case internal ID
 * @returns {number} - Evidence count
 */
export function getEvidenceCount(caseId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT COUNT(*) as count FROM evidence WHERE case_id = ?');
    const result = stmt.get(caseId);
    return result.count;
  } catch (err) {
    logError('Failed to get evidence count', err);
    return 0;
  }
}
