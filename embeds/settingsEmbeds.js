import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { channelMention, roleMention } from '../utils/helpers.js';

/**
 * Create settings view embed
 */
export function createSettingsEmbed(settings) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle('⚙️ Bot Settings')
    .addFields(
      { name: 'Case Forum', value: settings.case_forum_id ? channelMention(settings.case_forum_id) : 'Not configured', inline: true },
      { name: 'Case Logs Channel', value: settings.case_logs_channel_id ? channelMention(settings.case_logs_channel_id) : 'Not configured', inline: true },
      { name: 'Raiders Channel', value: settings.raiders_channel_id ? channelMention(settings.raiders_channel_id) : 'Not configured', inline: true },
      { name: 'Watchlist Channel', value: settings.watchlist_channel_id ? channelMention(settings.watchlist_channel_id) : 'Not configured', inline: true },
      { name: 'Exposed Servers Channel', value: settings.exposed_servers_channel_id ? channelMention(settings.exposed_servers_channel_id) : 'Not configured', inline: true },
      { name: 'Moderator Role', value: settings.moderator_role_id ? roleMention(settings.moderator_role_id) : 'Not configured', inline: true },
      { name: 'Investigator Role', value: settings.investigator_role_id ? roleMention(settings.investigator_role_id) : 'Not configured', inline: true },
      { name: 'Owner Role', value: settings.owner_role_id ? roleMention(settings.owner_role_id) : 'Not configured', inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Settings Configuration' });

  return embed;
}

/**
 * Create setting updated embed
 */
export function createSettingUpdatedEmbed(settingName, oldValue, newValue) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle('✅ Setting Updated')
    .addFields(
      { name: 'Setting', value: settingName, inline: true },
      { name: 'Old Value', value: oldValue || 'Not configured', inline: true },
      { name: 'New Value', value: newValue, inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Settings Configuration' });

  return embed;
}
