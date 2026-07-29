import { EmbedBuilder } from 'discord.js';
import { COLORS } from '../utils/constants.js';
import { formatDate, userMention } from '../utils/helpers.js';

/**
 * Create trusted user added embed
 */
export function createTrustAddedEmbed(userId, addedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.SUCCESS)
    .setTitle('✅ Trusted User Added')
    .addFields(
      { name: 'User ID', value: userId, inline: true },
      { name: 'Added By', value: userMention(addedBy), inline: true },
      { name: 'Added At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Trusted Alerts System' });

  return embed;
}

/**
 * Create trusted user removed embed
 */
export function createTrustRemovedEmbed(userId, removedBy) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.INFO)
    .setTitle('ℹ️ Trusted User Removed')
    .addFields(
      { name: 'User ID', value: userId, inline: true },
      { name: 'Removed By', value: userMention(removedBy), inline: true },
      { name: 'Removed At', value: formatDate(new Date().toISOString()), inline: true }
    )
    .setTimestamp()
    .setFooter({ text: 'Trusted Alerts System' });

  return embed;
}
