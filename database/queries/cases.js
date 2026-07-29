import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create a new case
 * @param {object} caseData - Case data
 * @returns {object} - Created case
 */
export function createCase(caseData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO cases (
        guild_id, case_number, subject_username, subject_user_id, reporter,
        evidence_type, severity, status, forum_thread_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      caseData.guild_id,
      caseData.case_number,
      caseData.subject_username,
      caseData.subject_user_id,
      caseData.reporter,
      caseData.evidence_type,
      caseData.severity,
      caseData.status,
      caseData.forum_thread_id || null,
      caseData.created_at,
      caseData.updated_at
    );

    return getCaseById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create case', err);
    throw err;
  }
}

/**
 * Get case by internal ID
 * @param {number} id - Case internal ID
 * @returns {object|null} - Case or null
 */
export function getCaseById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM cases WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get case by ID', err);
    return null;
  }
}

/**
 * Get case by case number and guild
 * @param {string} guildId - Guild ID
 * @param {number} caseNumber - Case number
 * @returns {object|null} - Case or null
 */
export function getCaseByNumber(guildId, caseNumber) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM cases WHERE guild_id = ? AND case_number = ?');
    return stmt.get(guildId, caseNumber) || null;
  } catch (err) {
    logError('Failed to get case by number', err);
    return null;
  }
}

/**
 * Get all cases for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of cases
 */
export function getGuildCases(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM cases WHERE guild_id = ? ORDER BY case_number DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild cases', err);
    return [];
  }
}

/**
 * Search cases by various criteria
 * @param {string} guildId - Guild ID
 * @param {object} filters - Search filters
 * @returns {Array} - Array of matching cases
 */
export function searchCases(guildId, filters = {}) {
  try {
    const db = getDatabase();
    let query = 'SELECT * FROM cases WHERE guild_id = ?';
    const params = [guildId];

    if (filters.caseNumber) {
      query += ' AND case_number = ?';
      params.push(filters.caseNumber);
    }
    if (filters.subjectUsername) {
      query += ' AND subject_username LIKE ?';
      params.push(`%${filters.subjectUsername}%`);
    }
    if (filters.subjectUserId) {
      query += ' AND subject_user_id = ?';
      params.push(filters.subjectUserId);
    }
    if (filters.reporter) {
      query += ' AND reporter LIKE ?';
      params.push(`%${filters.reporter}%`);
    }
    if (filters.investigatorId) {
      query += ' AND investigator_id = ?';
      params.push(filters.investigatorId);
    }
    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.severity) {
      query += ' AND severity = ?';
      params.push(filters.severity);
    }
    if (filters.createdAfter) {
      query += ' AND created_at >= ?';
      params.push(filters.createdAfter);
    }
    if (filters.createdBefore) {
      query += ' AND created_at <= ?';
      params.push(filters.createdBefore);
    }

    query += ' ORDER BY case_number DESC';

    const stmt = db.prepare(query);
    return stmt.all(...params);
  } catch (err) {
    logError('Failed to search cases', err);
    return [];
  }
}

/**
 * Get cases by user ID
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {Array} - Array of cases
 */
export function getCasesByUser(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM cases WHERE guild_id = ? AND subject_user_id = ? ORDER BY case_number DESC');
    return stmt.all(guildId, userId);
  } catch (err) {
    logError('Failed to get cases by user', err);
    return [];
  }
}

/**
 * Update case status
 * @param {number} id - Case internal ID
 * @param {string} status - New status
 * @param {string} updatedAt - Update timestamp
 * @returns {boolean} - True if updated
 */
export function updateCaseStatus(id, status, updatedAt) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE cases SET status = ?, updated_at = ? WHERE id = ?');
    const result = stmt.run(status, updatedAt, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update case status', err);
    return false;
  }
}

/**
 * Update case investigator
 * @param {number} id - Case internal ID
 * @param {string} investigatorId - Investigator user ID
 * @param {string} updatedAt - Update timestamp
 * @returns {boolean} - True if updated
 */
export function updateCaseInvestigator(id, investigatorId, updatedAt) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE cases SET investigator_id = ?, updated_at = ? WHERE id = ?');
    const result = stmt.run(investigatorId || null, updatedAt, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update case investigator', err);
    return false;
  }
}

/**
 * Close case
 * @param {number} id - Case internal ID
 * @param {string} summary - Closing summary
 * @param {string} closedAt - Close timestamp
 * @returns {boolean} - True if updated
 */
export function closeCase(id, summary, closedAt) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE cases SET status = ?, summary = ?, closed_at = ? WHERE id = ?');
    const result = stmt.run('Closed', summary, closedAt, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to close case', err);
    return false;
  }
}

/**
 * Reopen case
 * @param {number} id - Case internal ID
 * @param {string} reopenedAt - Reopen timestamp
 * @returns {boolean} - True if updated
 */
export function reopenCase(id, reopenedAt) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE cases SET status = ?, reopened_at = ? WHERE id = ?');
    const result = stmt.run('Open', reopenedAt, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to reopen case', err);
    return false;
  }
}

/**
 * Update case forum thread ID
 * @param {number} id - Case internal ID
 * @param {string} forumThreadId - Forum thread ID
 * @returns {boolean} - True if updated
 */
export function updateCaseForumThread(id, forumThreadId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE cases SET forum_thread_id = ? WHERE id = ?');
    const result = stmt.run(forumThreadId, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update case forum thread', err);
    return false;
  }
}

/**
 * Get next case number for guild
 * @param {string} guildId - Guild ID
 * @returns {number} - Next case number
 */
export function getNextCaseNumber(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT MAX(case_number) as max_num FROM cases WHERE guild_id = ?');
    const result = stmt.get(guildId);
    return (result.max_num || 0) + 1;
  } catch (err) {
    logError('Failed to get next case number', err);
    return 1;
  }
}

/**
 * Get active cases count for guild
 * @param {string} guildId - Guild ID
 * @returns {number} - Active cases count
 */
export function getActiveCasesCount(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT COUNT(*) as count FROM cases WHERE guild_id = ? AND status != ?');
    const result = stmt.get(guildId, 'Closed');
    return result.count;
  } catch (err) {
    logError('Failed to get active cases count', err);
    return 0;
  }
}
