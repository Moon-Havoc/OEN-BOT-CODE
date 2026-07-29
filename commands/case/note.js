import { SlashCommandBuilder } from 'discord.js';
import { addNote } from '../../services/noteService.js';
import { getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseNoteModal } from '../../modals/caseModals.js';
import { isValidCaseNumber, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('note')
  .setDescription('Add an investigator note to a case')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to add note to')
      .setRequired(true)
      .setMinValue(1)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case note', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to add notes. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');

  if (!isValidCaseNumber(caseNumber)) {
    await interaction.reply({
      content: 'Invalid case number.',
      ephemeral: true
    });
    return;
  }

  // Get the case
  const caseData = getCaseByNumber(guildId, caseNumber);
  if (!caseData) {
    await interaction.reply({
      content: `Case #${caseNumber} not found.`,
      ephemeral: true
    });
    return;
  }

  // Show modal for note
  const modal = createCaseNoteModal();
  await interaction.showModal(modal);

  // Handle modal submission
  try {
    const modalSubmit = await interaction.awaitModalSubmit({
      time: 60000,
      filter: i => i.customId === 'case_note' && i.user.id === userId
    });

    const noteContent = sanitizeInput(modalSubmit.fields.getTextInputValue('note_content'));

    if (!noteContent || noteContent.length < 5) {
      await modalSubmit.reply({
        content: 'Note must be at least 5 characters long.',
        ephemeral: true
      });
      return;
    }

    // Add the note
    const newNote = addNote({
      guild_id: guildId,
      case_id: caseData.id,
      note_content: noteContent,
      added_by: userId
    });

    if (!newNote) {
      await modalSubmit.reply({
        content: 'Failed to add note. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Log command
    command('case note', userId, guildId, { caseNumber });

    await modalSubmit.reply({
      content: `Note added to Case #${caseNumber} successfully!`,
      ephemeral: true
    });
  } catch (err) {
    if (err.code === 'INTERACTION_COLLECTOR_ERROR') {
      await interaction.followUp({
        content: 'Modal submission timed out.',
        ephemeral: true
      });
    } else {
      logError('Failed to handle modal submission', err);
    }
  }
}
