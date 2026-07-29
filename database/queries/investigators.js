import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create investigator entry
 * @param {object} investigatorData - Investigator data
 * @returns {object} - Created investigator
 */
export function createInvestigator(investigatorData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO investigators (guild_id, user_id, cases_opened, cases_closed, evidence_added, cases_reopened)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      investigatorData.guild_id,
      investigatorData.user_id,
      investigatorData.cases_opened || 0,
      investigatorData.cases_closed || 0,
      investigatorData.evidence_added || 0,
      investigatorData.cases_reopened || 0
    );

    return getInvestigatorById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create investigator', err);
    throw err;
  }
}

/**
 * Get investigator by internal ID
 * @param {number} id - Investigator internal ID
 * @returns {object|null} - Investigator or null
 */
export function getInvestigatorById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM investigators WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get investigator by ID', err);
    return null;
  }
}

/**
 * Get investigator by user ID and guild
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Investigator or null
 */
export function getInvestigatorByUser(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM investigators WHERE guild_id = ? AND user_id = ?');
    return stmt.get(guildId, userId) || null;
  } catch (err) {
    logError('Failed to get investigator by user', err);
    return null;
  }
}

/**
 * Get all investigators for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of investigators
 */
export function getGuildInvestigators(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM investigators WHERE guild_id = ?');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild investigators', err);
    return [];
  }
}

/**
 * Increment cases opened
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if updated
 */
export function incrementCasesOpened(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO investigators (guild_id, user_id, cases_opened)
      VALUES (?, ?, 1)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET cases_opened = cases_opened + 1
    `);
    stmt.run(guildId, userId);
    return true;
  } catch (err) {
    logError('Failed to increment cases opened', err);
    return false;
  }
}

/**
 * Increment cases closed
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if updated
 */
export function incrementCasesClosed(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO investigators (guild_id, user_id, cases_closed)
      VALUES (?, ?, 1)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET cases_closed = cases_closed + 1
    `);
    stmt.run(guildId, userId);
    return true;
  } catch (err) {
    logError('Failed to increment cases closed', err);
    return false;
  }
}

/**
 * Increment evidence added
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if updated
 */
export function incrementEvidenceAdded(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO investigators (guild_id, user_id, evidence_added)
      VALUES (?, ?, 1)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET evidence_added = evidence_added + 1
    `);
    stmt.run(guildId, userId);
    return true;
  } catch (err) {
    logError('Failed to increment evidence added', err);
    return false;
  }
}

/**
 * Increment cases reopened
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if updated
 */
export function incrementCasesReopened(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO investigators (guild_id, user_id, cases_reopened)
      VALUES (?, ?, 1)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET cases_reopened = cases_reopened + 1
    `);
    stmt.run(guildId, userId);
    return true;
  } catch (err) {
    logError('Failed to increment cases reopened', err);
    return false;
  }
}

/**
 * Get investigator stats for guild
 * @param {string} guildId - Guild ID
 * @returns {object} - Stats object
 */
export function getInvestigatorStats(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT 
        SUM(cases_opened) as total_opened,
        SUM(cases_closed) as total_closed,
        SUM(evidence_added) as total_evidence,
        SUM(cases_reopened) as total_reopened
      FROM investigators WHERE guild_id = ?
    `);
    return stmt.get(guildId) || { total_opened: 0, total_closed: 0, total_evidence: 0, total_reopened: 0 };
  } catch (err) {
    logError('Failed to get investigator stats', err);
    return { total_opened: 0, total_closed: 0, total_evidence: 0, total_reopened: 0 };
  }
}
