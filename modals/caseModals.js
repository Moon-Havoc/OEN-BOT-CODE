import { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import { SEVERITY, EVIDENCE_TYPES } from '../utils/constants.js';

/**
 * Create case open modal
 */
export function createCaseOpenModal() {
  const modal = new ModalBuilder()
    .setCustomId('case_open')
    .setTitle('Open New Case');

  const subjectUsername = new TextInputBuilder()
    .setCustomId('subject_username')
    .setLabel('Subject Username')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100);

  const subjectUserId = new TextInputBuilder()
    .setCustomId('subject_user_id')
    .setLabel('Subject User ID')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('123456789012345678')
    .setMaxLength(20);

  const reporter = new TextInputBuilder()
    .setCustomId('reporter')
    .setLabel('Reporter')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder('Username or User ID')
    .setMaxLength(100);

  const evidenceType = new TextInputBuilder()
    .setCustomId('evidence_type')
    .setLabel('Evidence Type')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder(Object.values(EVIDENCE_TYPES).join(', '))
    .setMaxLength(50);

  const severity = new TextInputBuilder()
    .setCustomId('severity')
    .setLabel('Severity')
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setPlaceholder(Object.values(SEVERITY).join(', '))
    .setMaxLength(20);

  const description = new TextInputBuilder()
    .setCustomId('description')
    .setLabel('Initial Description')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(2000);

  const firstRow = new ActionRowBuilder().addComponents(subjectUsername);
  const secondRow = new ActionRowBuilder().addComponents(subjectUserId);
  const thirdRow = new ActionRowBuilder().addComponents(reporter);
  const fourthRow = new ActionRowBuilder().addComponents(evidenceType);
  const fifthRow = new ActionRowBuilder().addComponents(severity);
  const sixthRow = new ActionRowBuilder().addComponents(description);

  modal.addComponents(firstRow, secondRow, thirdRow, fourthRow, fifthRow, sixthRow);

  return modal;
}

/**
 * Create case close modal
 */
export function createCaseCloseModal() {
  const modal = new ModalBuilder()
    .setCustomId('case_close')
    .setTitle('Close Case - Summary Required');

  const summary = new TextInputBuilder()
    .setCustomId('summary')
    .setLabel('Investigation Summary')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setPlaceholder('Provide a summary of the investigation and outcome...')
    .setMaxLength(2000);

  const firstRow = new ActionRowBuilder().addComponents(summary);

  modal.addComponents(firstRow);

  return modal;
}

/**
 * Create case note modal
 */
export function createCaseNoteModal() {
  const modal = new ModalBuilder()
    .setCustomId('case_note')
    .setTitle('Add Investigator Note');

  const note = new TextInputBuilder()
    .setCustomId('note_content')
    .setLabel('Note Content')
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setPlaceholder('Add a private investigator note...')
    .setMaxLength(2000);

  const firstRow = new ActionRowBuilder().addComponents(note);

  modal.addComponents(firstRow);

  return modal;
}
