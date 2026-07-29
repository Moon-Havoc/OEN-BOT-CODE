import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create watchlist entry
 * @param {object} watchlistData - Watchlist data
 * @returns {object} - Created watchlist entry
 */
export function createWatchlist(watchlistData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO watchlist (guild_id, username, user_id, reason, added_by, date_added, message_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      watchlistData.guild_id,
      watchlistData.username,
      watchlistData.user_id,
      watchlistData.reason,
      watchlistData.added_by,
      watchlistData.date_added,
      watchlistData.message_id || null
    );

    return getWatchlistById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create watchlist entry', err);
    throw err;
  }
}

/**
 * Get watchlist entry by internal ID
 * @param {number} id - Watchlist internal ID
 * @returns {object|null} - Watchlist entry or null
 */
export function getWatchlistById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM watchlist WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get watchlist by ID', err);
    return null;
  }
}

/**
 * Get watchlist entry by user ID and guild
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Watchlist entry or null
 */
export function getWatchlistByUser(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM watchlist WHERE guild_id = ? AND user_id = ?');
    return stmt.get(guildId, userId) || null;
  } catch (err) {
    logError('Failed to get watchlist by user', err);
    return null;
  }
}

/**
 * Get all watchlist entries for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of watchlist entries
 */
export function getGuildWatchlist(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM watchlist WHERE guild_id = ? ORDER BY date_added DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild watchlist', err);
    return [];
  }
}

/**
 * Remove watchlist entry
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if removed
 */
export function removeWatchlist(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM watchlist WHERE guild_id = ? AND user_id = ?');
    const result = stmt.run(guildId, userId);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to remove watchlist entry', err);
    return false;
  }
}

/**
 * Update watchlist message ID
 * @param {number} id - Watchlist internal ID
 * @param {string} messageId - Discord message ID
 * @returns {boolean} - True if updated
 */
export function updateWatchlistMessageId(id, messageId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('UPDATE watchlist SET message_id = ? WHERE id = ?');
    const result = stmt.run(messageId, id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update watchlist message ID', err);
    return false;
  }
}
