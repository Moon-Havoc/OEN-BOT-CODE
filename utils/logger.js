import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logsDir = path.join(__dirname, '../logs');

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFile = path.join(logsDir, 'bot.log');

/**
 * Log a message to console and file with timestamp
 * @param {string} level - Log level (INFO, WARN, ERROR, DEBUG)
 * @param {string} message - Log message
 * @param {object} data - Additional data to log (optional)
 */
export function log(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...(data && { data })
  };

  const logLine = `[${timestamp}] [${level}] ${message}${data ? ` ${JSON.stringify(data)}` : ''}\n`;

  // Console output with colors
  const colors = {
    INFO: '\x1b[36m',    // Cyan
    WARN: '\x1b[33m',    // Yellow
    ERROR: '\x1b[31m',   // Red
    DEBUG: '\x1b[35m',   // Magenta
    RESET: '\x1b[0m'
  };

  console.log(`${colors[level] || ''}${logLine.trim()}${colors.RESET}`);

  // File output
  fs.appendFileSync(logFile, logLine);
}

/**
 * Log info message
 */
export function info(message, data) {
  log('INFO', message, data);
}

/**
 * Log warning message
 */
export function warn(message, data) {
  log('WARN', message, data);
}

/**
 * Log error message
 */
export function error(message, data) {
  log('ERROR', message, data);
}

/**
 * Log debug message
 */
export function debug(message, data) {
  log('DEBUG', message, data);
}

/**
 * Log command usage
 */
export function command(commandName, userId, guildId, options) {
  info(`Command executed: ${commandName}`, {
    userId,
    guildId,
    options
  });
}

/**
 * Log database error
 */
export function databaseError(operation, error) {
  error(`Database error during ${operation}`, {
    error: error.message,
    stack: error.stack
  });
}

/**
 * Log permission failure
 */
export function permissionFailure(commandName, userId, guildId, requiredRole) {
  warn(`Permission denied for ${commandName}`, {
    userId,
    guildId,
    requiredRole
  });
}
