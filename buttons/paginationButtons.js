import { ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

/**
 * Create pagination buttons
 * @param {number} currentPage - Current page
 * @param {number} totalPages - Total pages
 * @param {string} customIdPrefix - Custom ID prefix for buttons
 * @returns {ActionRowBuilder} - Action row with buttons
 */
export function createPaginationButtons(currentPage, totalPages, customIdPrefix = 'pagination') {
  const row = new ActionRowBuilder();

  // Previous button
  const prevButton = new ButtonBuilder()
    .setCustomId(`${customIdPrefix}_prev_${currentPage}`)
    .setLabel('Previous')
    .setStyle(ButtonStyle.Primary)
    .setDisabled(currentPage <= 1);

  // Next button
  const nextButton = new ButtonBuilder()
    .setCustomId(`${customIdPrefix}_next_${currentPage}`)
    .setLabel('Next')
    .setStyle(ButtonStyle.Primary)
    .setDisabled(currentPage >= totalPages);

  row.addComponents(prevButton, nextButton);

  return row;
}
