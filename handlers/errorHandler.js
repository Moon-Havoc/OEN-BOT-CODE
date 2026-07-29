import { error as logError } from '../utils/logger.js';

/**
 * Handle errors gracefully
 * @param {Error} error - Error object
 * @param {string} context - Context where error occurred
 */
export function handleError(error, context = 'Unknown') {
  logError(`Error in ${context}`, error);
  
  // Return user-friendly error message
  return {
    content: 'An error occurred. Please try again later.',
    ephemeral: true
  };
}

/**
 * Handle database errors
 * @param {Error} error - Error object
 * @param {string} operation - Database operation
 */
export function handleDatabaseError(error, operation) {
  logError(`Database error during ${operation}`, error);
  
  return {
    content: 'A database error occurred. Your data may not have been saved. Please try again.',
    ephemeral: true
  };
}

/**
 * Handle permission errors
 * @param {string} command - Command name
 * @param {string} requiredRole - Required role
 */
export function handlePermissionError(command, requiredRole) {
  return {
    content: `You do not have permission to use this command. ${requiredRole} role required.`,
    ephemeral: true
  };
}
