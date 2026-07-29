import * as watchlistQueries from '../database/queries/watchlist.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { error as logError } from '../utils/logger.js';

/**
 * Add user to watchlist
 * @param {object} watchlistData - Watchlist data
 * @returns {object|null} - Created watchlist entry or null
 */
export function addToWatchlist(watchlistData) {
  try {
    const timestamp = getUTCTimestamp();
    
    const newEntry = watchlistQueries.createWatchlist({
      ...watchlistData,
      date_added: timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: watchlistData.guild_id,
      moderator_id: watchlistData.added_by,
      action: 'watchlist_added',
      target: watchlistData.user_id,
      details: JSON.stringify(watchlistData),
      timestamp,
    });

    return newEntry;
  } catch (err) {
    logError('Failed to add to watchlist', err);
    return null;
  }
}

/**
 * Remove user from watchlist
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @param {string} removedBy - User ID of remover
 * @returns {boolean} - True if removed
 */
export function removeFromWatchlist(guildId, userId, removedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const watchlistData = watchlistQueries.getWatchlistByUser(guildId, userId);
    
    if (!watchlistData) {
      return false;
    }

    const removed = watchlistQueries.removeWatchlist(guildId, userId);
    
    if (removed) {
      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: removedBy,
        action: 'watchlist_removed',
        target: userId,
        timestamp,
      });
    }

    return removed;
  } catch (err) {
    logError('Failed to remove from watchlist', err);
    return false;
  }
}

/**
 * Get watchlist entry by user ID
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Watchlist entry or null
 */
export function getWatchlistByUser(guildId, userId) {
  try {
    return watchlistQueries.getWatchlistByUser(guildId, userId);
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
    return watchlistQueries.getGuildWatchlist(guildId);
  } catch (err) {
    logError('Failed to get guild watchlist', err);
    return [];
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
    return watchlistQueries.updateWatchlistMessageId(id, messageId);
  } catch (err) {
    logError('Failed to update watchlist message ID', err);
    return false;
  }
}
