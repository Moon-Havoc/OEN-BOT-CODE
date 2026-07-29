import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';

/**
 * Create raider add modal
 */
export function createRaiderAddModal() {
  const modal = new ModalBuilder()
    .setCustomId('raider_add')
    .setTitle('Add Known Raider');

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

  const proof = new TextInputBuilder()
    .setCustomId('proof')
    .setLabel('Proof')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setPlaceholder('Provide evidence/proof of raiding behavior...')
    .setMaxLength(2000);

  const firstRow = new ActionRowBuilder().addComponents(username);
  const secondRow = new ActionRowBuilder().addComponents(userId);
  const thirdRow = new ActionRowBuilder().addComponents(proof);

  modal.addComponents(firstRow, secondRow, thirdRow);

  return modal;
}
