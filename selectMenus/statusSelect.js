import { StringSelectMenuBuilder } from 'discord.js';
import { CASE_STATUS } from '../utils/constants.js';

/**
 * Create status select menu
 * @param {string} customId - Custom ID for the select menu
 * @returns {StringSelectMenuBuilder} - Status select menu
 */
export function createStatusSelectMenu(customId = 'status_select') {
  const select = new StringSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder('Select a status')
    .addOptions(
      Object.values(CASE_STATUS).map(status => ({
        label: status,
        value: status,
      }))
    );

  return select;
}
