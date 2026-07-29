/**
 * Validate Discord User ID (snowflake format)
 * @param {string} userId - User ID to validate
 * @returns {boolean} - True if valid
 */
export function isValidDiscordId(userId) {
  // Discord snowflakes are 17-19 digit numbers
  const snowflakeRegex = /^\d{17,19}$/;
  return snowflakeRegex.test(userId);
}

/**
 * Validate Discord Message Link
 * @param {string} link - Message link to validate
 * @returns {boolean} - True if valid
 */
export function isValidMessageLink(link) {
  // Format: https://discord.com/channels/guildId/channelId/messageId
  const messageLinkRegex = /^https:\/\/(discord\.com|discordapp\.com)\/channels\/\d{17,19}\/\d{17,19}\/\d{17,19}$/;
  return messageLinkRegex.test(link);
}

/**
 * Validate URL
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate timestamp (ISO 8601)
 * @param {string} timestamp - Timestamp to validate
 * @returns {boolean} - True if valid
 */
export function isValidTimestamp(timestamp) {
  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})?$/;
  if (!isoRegex.test(timestamp)) return false;
  
  const date = new Date(timestamp);
  return !isNaN(date.getTime());
}

/**
 * Validate case number
 * @param {number} caseNumber - Case number to validate
 * @returns {boolean} - True if valid
 */
export function isValidCaseNumber(caseNumber) {
  return Number.isInteger(caseNumber) && caseNumber > 0;
}

/**
 * Validate severity
 * @param {string} severity - Severity to validate
 * @returns {boolean} - True if valid
 */
export function isValidSeverity(severity) {
  const validSeverities = ['Low', 'Medium', 'High', 'Critical'];
  return validSeverities.includes(severity);
}

/**
 * Validate status
 * @param {string} status - Status to validate
 * @returns {boolean} - True if valid
 */
export function isValidStatus(status) {
  const validStatuses = ['Open', 'Under Investigation', 'Awaiting Evidence', 'Delayed', 'Closed'];
  return validStatuses.includes(status);
}

/**
 * Validate evidence type
 * @param {string} evidenceType - Evidence type to validate
 * @returns {boolean} - True if valid
 */
export function isValidEvidenceType(evidenceType) {
  const validTypes = ['Screenshot', 'Discord Message ID', 'Discord Message Link', 'Image Link', 'Video Link', 'PDF', 'ZIP File', 'URL', 'Other'];
  return validTypes.includes(evidenceType);
}

/**
 * Sanitize user input to prevent injection
 * @param {string} input - Input to sanitize
 * @returns {string} - Sanitized input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, 2000); // Limit length
}

/**
 * Validate attachment URL
 * @param {string} url - Attachment URL to validate
 * @returns {boolean} - True if valid
 */
export function isValidAttachmentUrl(url) {
  if (!isValidUrl(url)) return false;
  
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.mp4', '.mov', '.pdf', '.zip'];
  const lowerUrl = url.toLowerCase();
  
  // Check if it's a Discord CDN URL or has allowed extension
  if (url.startsWith('https://cdn.discordapp.com/')) return true;
  if (url.startsWith('https://media.discordapp.net/')) return true;
  
  return allowedExtensions.some(ext => lowerUrl.endsWith(ext));
}
