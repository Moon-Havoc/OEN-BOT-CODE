import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create or update settings for a guild
 * @param {object} settingsData - Settings data
 * @returns {object} - Created/updated settings
 */
export function upsertSettings(settingsData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO settings (
        guild_id, case_forum_id, case_logs_channel_id, raiders_channel_id,
        watchlist_channel_id, exposed_servers_channel_id, moderator_role_id,
        investigator_role_id, owner_role_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(guild_id) DO UPDATE SET
        case_forum_id = excluded.case_forum_id,
        case_logs_channel_id = excluded.case_logs_channel_id,
        raiders_channel_id = excluded.raiders_channel_id,
        watchlist_channel_id = excluded.watchlist_channel_id,
        exposed_servers_channel_id = excluded.exposed_servers_channel_id,
        moderator_role_id = excluded.moderator_role_id,
        investigator_role_id = excluded.investigator_role_id,
        owner_role_id = excluded.owner_role_id
    `);
    
    stmt.run(
      settingsData.guild_id,
      settingsData.case_forum_id || null,
      settingsData.case_logs_channel_id || null,
      settingsData.raiders_channel_id || null,
      settingsData.watchlist_channel_id || null,
      settingsData.exposed_servers_channel_id || null,
      settingsData.moderator_role_id || null,
      settingsData.investigator_role_id || null,
      settingsData.owner_role_id || null
    );

    return getSettingsByGuild(settingsData.guild_id);
  } catch (err) {
    logError('Failed to upsert settings', err);
    throw err;
  }
}

/**
 * Get settings by guild ID
 * @param {string} guildId - Guild ID
 * @returns {object|null} - Settings or null
 */
export function getSettingsByGuild(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM settings WHERE guild_id = ?');
    return stmt.get(guildId) || null;
  } catch (err) {
    logError('Failed to get settings by guild', err);
    return null;
  }
}

/**
 * Update a single setting
 * @param {string} guildId - Guild ID
 * @param {string} settingName - Setting name
 * @param {string} value - New value
 * @returns {boolean} - True if updated
 */
export function updateSetting(guildId, settingName, value) {
  try {
    const db = getDatabase();
    // Validate setting name to prevent SQL injection
    const validSettings = [
      'case_forum_id',
      'case_logs_channel_id',
      'raiders_channel_id',
      'watchlist_channel_id',
      'exposed_servers_channel_id',
      'moderator_role_id',
      'investigator_role_id',
      'owner_role_id'
    ];
    
    if (!validSettings.includes(settingName)) {
      logError('Invalid setting name', { settingName });
      return false;
    }
    
    const stmt = db.prepare(`UPDATE settings SET ${settingName} = ? WHERE guild_id = ?`);
    const result = stmt.run(value, guildId);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to update setting', err);
    return false;
  }
}

/**
 * Delete settings for a guild
 * @param {string} guildId - Guild ID
 * @returns {boolean} - True if deleted
 */
export function deleteSettings(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM settings WHERE guild_id = ?');
    const result = stmt.run(guildId);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to delete settings', err);
    return false;
  }
}
