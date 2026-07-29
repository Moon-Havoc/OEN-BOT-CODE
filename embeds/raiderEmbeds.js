import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { formatDate, userMention } from '../utils/helpers.js';

/**
 * Create raider added embed
 */
export function createRaiderAddedEmbed(raiderData) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.RAIDER)
    .setTitle('⚠️ Known Raider Added')
    .addFields(
      { name: 'Username', value: raiderData.username, inline: true },
      { name: 'User ID', value: raiderData.user_id, inline: true },
      { name: 'Added By', value: userMention(raiderData.added_by), inline: true },
      { name: 'Date Added', value: formatDate(raiderData.date_added), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Known Raiders Database' });

  if (raiderData.proof) {
    embed.addFields({ name: 'Proof', value: raiderData.proof, inline: false });
  }

  return embed;
}

/**
 * Create raider removed embed
 */
export function createRaiderRemovedEmbed(raiderData, removedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle('✅ Known Raider Removed')
    .addFields(
      { name: 'Username', value: raiderData.username, inline: true },
      { name: 'User ID', value: raiderData.user_id, inline: true },
      { name: 'Removed By', value: userMention(removedBy), inline: true },
      { name: 'Removed At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Known Raiders Database' });

  return embed;
}

/**
 * Create raid alert embed (for DM)
 */
export function createRaidAlertEmbed(raiderData, guildName, joinTime) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.RAIDER)
    .setTitle('🚨 Known Raider Joined')
    .addFields(
      { name: 'Username', value: raiderData.username, inline: true },
      { name: 'User ID', value: raiderData.user_id, inline: true },
      { name: 'Server', value: guildName, inline: true },
      { name: 'Join Time', value: formatDate(joinTime), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Raid Alert System' });

  return embed;
}
