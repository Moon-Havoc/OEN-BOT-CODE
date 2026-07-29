import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create case log entry
 * @param {object} logData - Log data
 * @returns {object} - Created log
 */
export function createCaseLog(logData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO case_logs (
        guild_id, case_number, username, user_id, reporter, severity,
        result, summary, closed_by, closed_date, forum_thread_link, transcript_file
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      logData.guild_id,
      logData.case_number,
      logData.username,
      logData.user_id,
      logData.reporter,
      logData.severity,
      logData.result,
      logData.summary || null,
      logData.closed_by,
      logData.closed_date,
      logData.forum_thread_link || null,
      logData.transcript_file || null
    );

    return getCaseLogById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create case log', err);
    throw err;
  }
}

/**
 * Get case log by internal ID
 * @param {number} id - Log internal ID
 * @returns {object|null} - Log or null
 */
export function getCaseLogById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM case_logs WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get case log by ID', err);
    return null;
  }
}

/**
 * Get case logs for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of case logs
 */
export function getGuildCaseLogs(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM case_logs WHERE guild_id = ? ORDER BY closed_date DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild case logs', err);
    return [];
  }
}

/**
 * Get case log by case number and guild
 * @param {string} guildId - Guild ID
 * @param {number} caseNumber - Case number
 * @returns {object|null} - Log or null
 */
export function getCaseLogByNumber(guildId, caseNumber) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM case_logs WHERE guild_id = ? AND case_number = ?');
    return stmt.get(guildId, caseNumber) || null;
  } catch (err) {
    logError('Failed to get case log by number', err);
    return null;
  }
}
