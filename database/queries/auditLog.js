import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create audit log entry
 * @param {object} auditData - Audit data
 * @returns {object} - Created audit log
 */
export function createAuditLog(auditData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO audit_log (guild_id, moderator_id, action, target, details, timestamp)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      auditData.guild_id,
      auditData.moderator_id,
      auditData.action,
      auditData.target || null,
      auditData.details || null,
      auditData.timestamp
    );

    return getAuditLogById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create audit log', err);
    throw err;
  }
}

/**
 * Get audit log by internal ID
 * @param {number} id - Audit log internal ID
 * @returns {object|null} - Audit log or null
 */
export function getAuditLogById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM audit_log WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get audit log by ID', err);
    return null;
  }
}

/**
 * Get audit logs for a guild
 * @param {string} guildId - Guild ID
 * @param {number} limit - Limit results
 * @returns {Array} - Array of audit logs
 */
export function getGuildAuditLogs(guildId, limit = 100) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM audit_log WHERE guild_id = ? ORDER BY timestamp DESC LIMIT ?');
    return stmt.all(guildId, limit);
  } catch (err) {
    logError('Failed to get guild audit logs', err);
    return [];
  }
}

/**
 * Get audit logs by moderator
 * @param {string} guildId - Guild ID
 * @param {string} moderatorId - Moderator user ID
 * @returns {Array} - Array of audit logs
 */
export function getAuditLogsByModerator(guildId, moderatorId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM audit_log WHERE guild_id = ? AND moderator_id = ? ORDER BY timestamp DESC');
    return stmt.all(guildId, moderatorId);
  } catch (err) {
    logError('Failed to get audit logs by moderator', err);
    return [];
  }
}

/**
 * Get audit logs by action
 * @param {string} guildId - Guild ID
 * @param {string} action - Action type
 * @returns {Array} - Array of audit logs
 */
export function getAuditLogsByAction(guildId, action) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM audit_log WHERE guild_id = ? AND action = ? ORDER BY timestamp DESC');
    return stmt.all(guildId, action);
  } catch (err) {
    logError('Failed to get audit logs by action', err);
    return [];
  }
}
