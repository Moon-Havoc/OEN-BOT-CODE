/**
 * Format date for display
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date
 */
export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC'
  });
}

/**
 * Get current UTC timestamp
 * @returns {string} - ISO timestamp
 */
export function getUTCTimestamp() {
  return new Date().toISOString();
}

/**
 * Truncate string to max length
 * @param {string} str - String to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated string
 */
export function truncate(str, maxLength = 100) {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * Parse case number from string
 * @param {string} str - String to parse
 * @returns {number|null} - Case number or null
 */
export function parseCaseNumber(str) {
  const match = str.match(/#?(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Create pagination embed data
 * @param {Array} items - Items to paginate
 * @param {number} page - Current page
 * @param {number} itemsPerPage - Items per page
 * @returns {object} - Pagination data
 */
export function paginate(items, page = 1, itemsPerPage = 5) {
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pageItems = items.slice(startIndex, endIndex);

  return {
    items: pageItems,
    currentPage,
    totalPages,
    hasNext: currentPage < totalPages,
    hasPrevious: currentPage > 1,
  };
}

/**
 * Get user mention from ID
 * @param {string} userId - User ID
 * @returns {string} - Mention string
 */
export function userMention(userId) {
  return `<@${userId}>`;
}

/**
 * Get channel mention from ID
 * @param {string} channelId - Channel ID
 * @returns {string} - Mention string
 */
export function channelMention(channelId) {
  return `<#${channelId}>`;
}

/**
 * Get role mention from ID
 * @param {string} roleId - Role ID
 * @returns {string} - Mention string
 */
export function roleMention(roleId) {
  return `<@&${roleId}>`;
}
