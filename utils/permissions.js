import { getDatabase } from '../database/init.js';
import { error as logError, permissionFailure } from './logger.js';

/**
 * Check if user has investigator role
 * @param {string} guildId - Guild ID
 * @param {string} userId - User ID
 * @returns {boolean} - True if user is investigator
 */
export function isInvestigator(guildId, userId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT investigator_role_id FROM settings WHERE guild_id = ?
    `);
    const setting = stmt.get(guildId);
    
    if (!setting || !setting.investigator_role_id) {
      return false;
    }
    
    // This will be checked against the member's roles in the command handler
    // This is a helper for the role ID lookup
    return setting.investigator_role_id;
  } catch (err) {
    logError('Permission check failed', err);
    return false;
  }
}

/**
 * Check if user has owner role
 * @param {string} guildId - Guild ID
 * @returns {string|null} - Owner role ID or null
 */
export function getOwnerRole(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT owner_role_id FROM settings WHERE guild_id = ?
    `);
    const setting = stmt.get(guildId);
    
    return setting?.owner_role_id || null;
  } catch (err) {
    logError('Failed to get owner role', err);
    return null;
  }
}

/**
 * Check if user has moderator role
 * @param {string} guildId - Guild ID
 * @returns {string|null} - Moderator role ID or null
 */
export function getModeratorRole(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT moderator_role_id FROM settings WHERE guild_id = ?
    `);
    const setting = stmt.get(guildId);
    
    return setting?.moderator_role_id || null;
  } catch (err) {
    logError('Failed to get moderator role', err);
    return null;
  }
}

/**
 * Check if member has required role
 * @param {import('discord.js').GuildMember} member - Guild member
 * @param {string} roleId - Required role ID
 * @returns {boolean} - True if member has role
 */
export function hasRole(member, roleId) {
  if (!roleId) return false;
  return member.roles.cache.has(roleId);
}

/**
 * Check if member is investigator
 * @param {import('discord.js').GuildMember} member - Guild member
 * @returns {boolean} - True if investigator
 */
export function isMemberInvestigator(member) {
  const investigatorRoleId = isInvestigator(member.guild.id, member.id);
  return hasRole(member, investigatorRoleId);
}

/**
 * Check if member is owner
 * @param {import('discord.js').GuildMember} member - Guild member
 * @returns {boolean} - True if owner
 */
export function isMemberOwner(member) {
  const ownerRoleId = getOwnerRole(member.guild.id);
  return hasRole(member, ownerRoleId);
}

/**
 * Check if member is moderator
 * @param {import('discord.js').GuildMember} member - Guild member
 * @returns {boolean} - True if moderator
 */
export function isMemberModerator(member) {
  const moderatorRoleId = getModeratorRole(member.guild.id);
  return hasRole(member, moderatorRoleId);
}

/**
 * Check if settings are configured for guild
 * @param {string} guildId - Guild ID
 * @returns {boolean} - True if configured
 */
export function isGuildConfigured(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT COUNT(*) as count FROM settings WHERE guild_id = ?
    `);
    const result = stmt.get(guildId);
    
    return result.count > 0;
  } catch (err) {
    logError('Failed to check guild configuration', err);
    return false;
  }
}

/**
 * Get all settings for guild
 * @param {string} guildId - Guild ID
 * @returns {object|null} - Settings object or null
 */
export function getGuildSettings(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM settings WHERE guild_id = ?
    `);
    return stmt.get(guildId) || null;
  } catch (err) {
    logError('Failed to get guild settings', err);
    return null;
  }
}
