import * as trustQueries from '../database/queries/trustedAlerts.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { error as logError } from '../utils/logger.js';

/**
 * Add user to trusted alerts
 * @param {object} trustData - Trust data
 * @returns {object|null} - Created trust entry or null
 */
export function addTrustedUser(trustData) {
  try {
    const timestamp = getUTCTimestamp();
    
    const newTrust = trustQueries.createTrustedAlert({
      ...trustData,
      date_added: timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: trustData.guild_id,
      moderator_id: trustData.added_by,
      action: 'trusted_added',
      target: trustData.user_id,
      timestamp,
    });

    return newTrust;
  } catch (err) {
    logError('Failed to add trusted user', err);
    return null;
  }
}

/**
 * Remove user from trusted alerts
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @param {string} removedBy - User ID of remover
 * @returns {boolean} - True if removed
 */
export function removeTrustedUser(guildId, userId, removedBy) {
  try {
    const timestamp = getUTCTimestamp();
    const removed = trustQueries.removeTrustedAlert(guildId, userId);
    
    if (removed) {
      // Create audit log
      auditQueries.createAuditLog({
        guild_id: guildId,
        moderator_id: removedBy,
        action: 'trusted_removed',
        target: userId,
        timestamp,
      });
    }

    return removed;
  } catch (err) {
    logError('Failed to remove trusted user', err);
    return false;
  }
}

/**
 * Get trusted user by user ID
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {object|null} - Trust entry or null
 */
export function getTrustedByUser(guildId, userId) {
  try {
    return trustQueries.getTrustedAlertByUser(guildId, userId);
  } catch (err) {
    logError('Failed to get trusted by user', err);
    return null;
  }
}

/**
 * Get all trusted users for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of trusted users
 */
export function getGuildTrustedUsers(guildId) {
  try {
    return trustQueries.getGuildTrustedAlerts(guildId);
  } catch (err) {
    logError('Failed to get guild trusted users', err);
    return [];
  }
}
