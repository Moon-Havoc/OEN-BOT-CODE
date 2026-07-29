import { upsertSettings, getSettingsByGuild, updateSetting } from '../database/queries/settings.js';
import { error as logError } from '../utils/logger.js';

/**
 * Get settings for a guild
 * @param {string} guildId - Guild ID
 * @returns {object|null} - Settings or null
 */
export function getSettings(guildId) {
  try {
    return getSettingsByGuild(guildId);
  } catch (err) {
    logError('Failed to get settings', err);
    return null;
  }
}

/**
 * Update settings for a guild
 * @param {string} guildId - Guild ID
 * @param {object} settings - Settings object
 * @returns {object|null} - Updated settings or null
 */
export function updateSettings(guildId, settings) {
  try {
    return upsertSettings({ guild_id: guildId, ...settings });
  } catch (err) {
    logError('Failed to update settings', err);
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
export function updateSingleSetting(guildId, settingName, value) {
  try {
    return updateSetting(guildId, settingName, value);
  } catch (err) {
    logError('Failed to update single setting', err);
    return false;
  }
}

/**
 * Check if guild is configured
 * @param {string} guildId - Guild ID
 * @returns {boolean} - True if configured
 */
export function isConfigured(guildId) {
  const settings = getSettings(guildId);
  return settings !== null;
}

/**
 * Get required channel or role
 * @param {string} guildId - Guild ID
 * @param {string} key - Setting key
 * @returns {string|null} - Channel/role ID or null
 */
export function getRequiredSetting(guildId, key) {
  const settings = getSettings(guildId);
  return settings?.[key] || null;
}
