import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create trusted alert entry
 * @param {object} alertData - Alert data
 * @returns {object} - Created alert
 */
export function createTrustedAlert(alertData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO trusted_alerts (guild_id, user_id, added_by, date_added)
      VALUES (?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      alertData.guild_id,
      alertData.user_id,
      alertData.added_by,
      alertData.date_added
    );

    return getTrustedAlertById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create trusted alert', err);
    throw err;
  }
}

/**
 * Get trusted alert by internal ID
 * @param {number} id - Alert internal ID
 * @returns {object|null} - Alert or null
 */
export function getTrustedAlertById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM trusted_alerts WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get trusted alert by ID', err);
    return null;
  }
}

/**
 * Get trusted alert by user ID and guild
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Alert or null
 */
export function getTrustedAlertByUser(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM trusted_alerts WHERE guild_id = ? AND user_id = ?');
    return stmt.get(guildId, userId) || null;
  } catch (err) {
    logError('Failed to get trusted alert by user', err);
    return null;
  }
}

/**
 * Get all trusted alerts for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of trusted alerts
 */
export function getGuildTrustedAlerts(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM trusted_alerts WHERE guild_id = ? ORDER BY date_added DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild trusted alerts', err);
    return [];
  }
}

/**
 * Remove trusted alert
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if removed
 */
export function removeTrustedAlert(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM trusted_alerts WHERE guild_id = ? AND user_id = ?');
    const result = stmt.run(guildId, userId);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to remove trusted alert', err);
    return false;
  }
}
