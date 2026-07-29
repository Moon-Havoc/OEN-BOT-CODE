import * as raiderQueries from '../database/queries/raiders.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { error as logError } from '../utils/logger.js';

/**
 * Add raider to database
 * @param {object} raiderData - Raider data
 * @returns {object|null} - Created raider or null
 */
export function addRaider(raiderData) {
  try {
    const timestamp = getUTCTimestamp();
    
    const newRaider = raiderQueries.createRaider({
      ...raiderData,
      date_added: timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: raiderData.guild_id,
      moderator_id: raiderData.added_by,
      action: 'raider_added',
      target: raiderData.user_id,
      details: JSON.stringify(raiderData),
      timestamp,
    });

    return newRaider;
  } catch (err) {
    logError('Failed to add raider', err);
    return null;
  }
}

/**
 * Remove raider from database
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @param {string} removedBy - User ID of remover
 * @returns {boolean} - True if removed
 */
export function removeRaider(guildId, userId, removedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const raiderData = raiderQueries.getRaiderByUser(guildId, userId);
    
    if (!raiderData) {
      return false;
    }

    const removed = raiderQueries.removeRaider(guildId, userId);
    
    if (removed) {
      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: removedBy,
        action: 'raider_removed',
        target: userId,
        timestamp,
      });
    }

    return removed;
  } catch (err) {
    logError('Failed to remove raider', err);
    return false;
  }
}

/**
 * Get raider by user ID
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Raider or null
 */
export function getRaiderByUser(guildId, userId) {
  try {
    return raiderQueries.getRaiderByUser(guildId, userId);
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
    return raiderQueries.getGuildRaiders(guildId);
  } catch (err) {
    logError('Failed to get guild raiders', err);
    return [];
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
    return raiderQueries.updateRaiderMessageId(id, messageId);
  } catch (err) {
    logError('Failed to update raider message ID', err);
    return false;
  }
}
