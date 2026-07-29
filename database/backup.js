import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { info, error as logError } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backupsDir = path.join(__dirname, '../backups');
const dbPath = path.join(__dirname, '../data/database.db');

// Ensure backups directory exists
if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

/**
 * Create a backup of the database
 */
export function createBackup() {
  try {
    const timestamp = new Date().toISOString().split('T')[0];
    const backupFilename = `database-${timestamp}.db`;
    const backupPath = path.join(backupsDir, backupFilename);

    // Copy database file to backup location
    fs.copyFileSync(dbPath, backupPath);

    info('Database backup created', { path: backupPath });

    // Clean up old backups (keep only 7 most recent)
    cleanupOldBackups();

    return backupPath;
  } catch (err) {
    logError('Failed to create database backup', err);
    throw err;
  }
}

/**
 * Clean up old backups, keeping only the 7 most recent
 */
function cleanupOldBackups() {
  try {
    const files = fs.readdirSync(backupsDir)
      .filter(file => file.startsWith('database-') && file.endsWith('.db'))
      .map(file => ({
        name: file,
        path: path.join(backupsDir, file),
        time: fs.statSync(path.join(backupsDir, file)).mtime.getTime()
      }))
      .sort((a, b) => b.time - a.time); // Sort by time, newest first

    // Delete files beyond the 7 most recent
    if (files.length > 7) {
      const filesToDelete = files.slice(7);
      filesToDelete.forEach(file => {
        fs.unlinkSync(file.path);
        info('Old backup deleted', { file: file.name });
      });
    }
  } catch (err) {
    logError('Failed to cleanup old backups', err);
  }
}

/**
 * Get list of available backups
 * @returns {Array} - Array of backup info
 */
export function getBackups() {
  try {
    const files = fs.readdirSync(backupsDir)
      .filter(file => file.startsWith('database-') && file.endsWith('.db'))
      .map(file => {
        const filePath = path.join(backupsDir, file);
        const stats = fs.statSync(filePath);
        return {
          name: file,
          path: filePath,
          size: stats.size,
          created: stats.mtime
        };
      })
      .sort((a, b) => b.created - a.created);

    return files;
  } catch (err) {
    logError('Failed to get backups', err);
    return [];
  }
}

/**
 * Restore database from a backup
 * @param {string} backupFilename - Name of backup file
 * @returns {boolean} - True if restored
 */
export function restoreBackup(backupFilename) {
  try {
    const backupPath = path.join(backupsDir, backupFilename);
    
    if (!fs.existsSync(backupPath)) {
      logError('Backup file not found', { backupFilename });
      return false;
    }

    // Create a backup of current database before restoring
    const currentBackup = createBackup();
    
    // Copy backup to database location
    fs.copyFileSync(backupPath, dbPath);

    info('Database restored from backup', { backupFilename, previousBackup: currentBackup });

    return true;
  } catch (err) {
    logError('Failed to restore database from backup', err);
    return false;
  }
}

/**
 * Schedule automatic daily backups
 * @param {number} hourUTC - Hour in UTC to run backup (default: 0 = midnight)
 */
export function scheduleDailyBackups(hourUTC = 0) {
  const now = new Date();
  const nextBackup = new Date();
  nextBackup.setUTCHours(hourUTC, 0, 0, 0);

  // If the scheduled time has already passed today, schedule for tomorrow
  if (now > nextBackup) {
    nextBackup.setDate(nextBackup.getDate() + 1);
  }

  const delay = nextBackup - now;

  info('Scheduled daily database backup', { 
    nextBackup: nextBackup.toISOString(),
    delay: `${Math.floor(delay / 1000 / 60 / 60)} hours`
  });

  setTimeout(() => {
    createBackup();
    // Schedule the next backup
    setInterval(createBackup, 24 * 60 * 60 * 1000); // Every 24 hours
  }, delay);
}
