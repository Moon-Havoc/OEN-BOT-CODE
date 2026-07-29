import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { SCHEMA } from './schema.js';
import { info, error as logError } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'database.db');

/**
 * Initialize database connection
 * @returns {Database} - Database instance
 */
export function initDatabase() {
  try {
    const db = new Database(dbPath, { verbose: null });
    
    // Enable foreign keys
    db.pragma('foreign_keys = ON');
    
    // Create tables
    db.exec(SCHEMA);
    
    info('Database initialized successfully', { path: dbPath });
    
    return db;
  } catch (err) {
    logError('Database initialization failed', err);
    throw err;
  }
}

/**
 * Get database instance
 * @returns {Database} - Database instance
 */
export function getDatabase() {
  try {
    return new Database(dbPath);
  } catch (err) {
    logError('Failed to get database instance', err);
    throw err;
  }
}

/**
 * Close database connection
 * @param {Database} db - Database instance
 */
export function closeDatabase(db) {
  try {
    if (db) {
      db.close();
      info('Database connection closed');
    }
  } catch (err) {
    logError('Failed to close database', err);
  }
}
