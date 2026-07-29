import * as noteQueries from '../database/queries/notes.js';
import * as timelineQueries from '../database/queries/timeline.js';
import * as auditQueries from '../database/queries/auditLog.js';
import { getUTCTimestamp } from '../utils/helpers.js';
import { TIMELINE_ACTIONS } from '../utils/constants.js';
import { error as logError } from '../utils/logger.js';

/**
 * Add note to a case
 * @param {object} noteData - Note data
 * @returns {object|null} - Created note or null
 */
export function addNote(noteData) {
  try {
    const timestamp = getUTCTimestamp();
    
    const newNote = noteQueries.createNote({
      ...noteData,
      timestamp,
    });

    // Create timeline entry
    timelineQueries.createTimelineEntry({
      guild_id: noteData.guild_id,
      case_id: noteData.case_id,
      action_type: TIMELINE_ACTIONS.NOTE_ADDED,
      action_details: `Note added by ${noteData.added_by}`,
      performed_by: noteData.added_by,
      timestamp,
    });

    // Create audit log
    auditQueries.createAuditLog({
      guild_id: noteData.guild_id,
      moderator_id: noteData.added_by,
      action: 'note_added',
      target: `Case ID: ${noteData.case_id}`,
      details: noteData.note_content,
      timestamp,
    });

    return newNote;
  } catch (err) {
    logError('Failed to add note', err);
    return null;
  }
}

/**
 * Get notes for a case
 * @param {number} caseId - Case internal ID
 * @returns {Array} - Array of notes
 */
export function getNotesByCase(caseId) {
  try {
    return noteQueries.getNotesByCase(caseId);
  } catch (err) {
    logError('Failed to get notes by case', err);
    return [];
  }
}

/**
 * Get note by ID
 * @param {number} id - Note internal ID
 * @returns {object|null} - Note or null
 */
export function getNoteById(id) {
  try {
    return noteQueries.getNoteById(id);
  } catch (err) {
    logError('Failed to get note by ID', err);
    return null;
  }
}

/**
 * Delete note
 * @param {number} id - Note internal ID
 * @returns {boolean} - True if deleted
 */
export function deleteNote(id) {
  try {
    return noteQueries.deleteNote(id);
  } catch (err) {
    logError('Failed to delete note', err);
    return false;
  }
}
