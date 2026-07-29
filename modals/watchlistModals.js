import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

/**
 * Create watchlist add modal
 */
export function createWatchlistAddModal() {
  const modal = new ModalBuilder()
    .setCustomId('watchlist_add')
    .setTitle('Add User to Watchlist');

  const username = new TextInputBuilder()
    .setCustomId('username')
    .setLabel('Username')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  const userId = new TextInputBuilder()
    .setCustomId('user_id')
    .setLabel('User ID')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('123456789012345678')
    .setMaxLength(20);

  const reason = new TextInputBuilder()
    .setCustomId('reason')
    .setLabel('Reason')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setPlaceholder('Explain why this user should be monitored...')
    .setMaxLength(2000);

  const firstRow = new ActionRowBuilder().addComponents(username);
  const secondRow = new ActionRowBuilder().addComponents(userId);
  const thirdRow = new ActionRowBuilder().addComponents(reason);

  modal.addComponents(firstRow, secondRow, thirdRow);

  return modal;
}
