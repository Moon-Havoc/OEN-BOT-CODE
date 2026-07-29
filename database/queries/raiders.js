import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create raider entry
 * @param {object} raiderData - Raider data
 * @returns {object} - Created raider
 */
export function createRaider(raiderData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO raiders (guild_id, username, user_id, proof, added_by, date_added, message_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      raiderData.guild_id,
      raiderData.username,
      raiderData.user_id,
      raiderData.proof,
      raiderData.added_by,
      raiderData.date_added,
      raiderData.message_id || null
    );

    return getRaiderById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create raider', err);
    throw err;
  }
}

/**
 * Get raider by internal ID
 * @param {number} id - Raider internal ID
 * @returns {object|null} - Raider or null
 */
export function getRaiderById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM raiders WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get raider by ID', err);
    return null;
  }
}

/**
 * Get raider by user ID and guild
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Raider or null
 */
export function getRaiderByUser(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM raiders WHERE guild_id = ? AND user_id = ?');
    return stmt.get(guildId, userId) || null;
  } catch (err) {
    logError('Failed to get raider by user', err);
    return null;
  }
}

/**
 * Get all raiders for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of raiders
 */
export function getGuildRaiders(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM raiders WHERE guild_id = ? ORDER BY date_added DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild raiders', err);
    return [];
  }
}

/**
 * Remove raider
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if removed
 */
export function removeRaider(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM raiders WHERE guild_id = ? AND user_id = ?');
    const result = stmt.run(guildId, userId);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to remove raider', err);
    return false;
  }
}

/**
 * Update raider message ID
 * @param {number} id - Raider internal ID
 * @param {string} messageId - Discord message ID
 * @returns {boolean} - True if updated
 */
export function updateRaiderMessageId(id, messageId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE raiders SET message_id = ? WHERE id = ?');
    const result = stmt.run(messageId, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update raider message ID', err);
    return false;
  }
}
