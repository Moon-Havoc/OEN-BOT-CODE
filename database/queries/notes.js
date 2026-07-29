import { getDatabase } from '../init.js';
import { error as logError } from '../../utils/logger.js';

/**
 * Create note entry
 * @param {object} noteData - Note data
 * @returns {object} - Created note
 */
export function createNote(noteData) {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO notes (guild_id, case_id, note_content, added_by, timestamp)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      noteData.guild_id,
      noteData.case_id,
      noteData.note_content,
      noteData.added_by,
      noteData.timestamp
    );

    return getNoteById(result.lastInsertRowid);
  } catch (err) {
    logError('Failed to create note', err);
    throw err;
  }
}

/**
 * Get note by internal ID
 * @param {number} id - Note internal ID
 * @returns {object|null} - Note or null
 */
export function getNoteById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM notes WHERE id = ?');
    return stmt.get(id) || null;
  } catch (err) {
    logError('Failed to get note by ID', err);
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
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM notes WHERE case_id = ? ORDER BY timestamp ASC');
    return stmt.all(caseId);
  } catch (err) {
    logError('Failed to get notes by case', err);
    return [];
  }
}

/**
 * Get notes for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of notes
 */
export function getGuildNotes(guildId) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM notes WHERE guild_id = ? ORDER BY timestamp DESC');
    return stmt.all(guildId);
  } catch (err) {
    logError('Failed to get guild notes', err);
    return [];
  }
}

/**
 * Delete note
 * @param {number} id - Note internal ID
 * @returns {boolean} - True if deleted
 */
export function deleteNote(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM notes WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  } catch (err) {
    logError('Failed to delete note', err);
    return false;
  }
}
