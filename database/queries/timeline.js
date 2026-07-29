import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create timeline entry
 * @param {object} timelineData - Timeline data
 * @returns {object} - Created timeline entry
 */
export function createTimelineEntry(timelineData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO timeline (guild_id, case_id, action_type, action_details, performed_by, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      timelineData.guild_id,
      timelineData.case_id,
      timelineData.action_type,
      timelineData.action_details || null,
      timelineData.performed_by,
      timelineData.timestamp
    );

    return getTimelineById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create timeline entry', err);
    throw err;
  }
}

/**
 * Get timeline entry by internal ID
 * @param {number} id - Timeline internal ID
 * @returns {object|null} - Timeline entry or null
 */
export function getTimelineById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM timeline WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get timeline by ID', err);
    return null;
  }
}

/**
 * Get timeline for a case
 * @param {number} caseId - Case internal ID
 * @returns {Array} - Array of timeline entries
 */
export function getTimelineByCase(caseId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM timeline WHERE case_id = ? ORDER BY timestamp ASC');
    return stmt.all(caseId);
  } catch (err) {
    logError('Failed to get timeline by case', err);
    return [];
  }
}

/**
 * Get timeline for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of timeline entries
 */
export function getGuildTimeline(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM timeline WHERE guild_id = ? ORDER BY timestamp DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild timeline', err);
    return [];
  }
}

/**
 * Get timeline by action type
 * @param {string} guildId - Guild ID
 * @param {string} actionType - Action type
 * @returns {Array} - Array of timeline entries
 */
export function getTimelineByAction(guildId, actionType) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM timeline WHERE guild_id = ? AND action_type = ? ORDER BY timestamp DESC');
    return stmt.all(guildId, actionType);
  } catch (err) {
    logError('Failed to get timeline by action', err);
    return [];
  }
}
