import * as investigatorQueries from '../database/queries/investigators.js';
import * as caseQueries from '../database/queries/cases.js';
import * as evidenceQueries from '../database/queries/evidence.js';
import { error as logError } from '../utils/logger.js';

/**
 * Get investigator leaderboard for a guild
 * @param {string} guildId - Guild ID
 * @returns {Array} - Array of investigators with stats
 */
export function getInvestigatorLeaderboard(guildId) {
  try {
    return investigatorQueries.getGuildInvestigators(guildId);
  } catch (err) {
    logError('Failed to get investigator leaderboard', err);
    return [];
  }
}

/**
 * Get guild statistics
 * @param {string} guildId - Guild ID
 * @returns {object} - Guild statistics
 */
export function getGuildStats(guildId) {
  try {
    const investigatorStats = investigatorQueries.getInvestigatorStats(guildId);
    const activeCases = caseQueries.getActiveCasesCount(guildId);
    
    // Calculate average investigation time
    const cases = caseQueries.getGuildCases(guildId);
    const closedCases = cases.filter(c => c.status === 'Closed' && c.created_at && c.closed_at);
    
    let avgTime = null;
    if (closedCases.length > 0) {
      const totalTime = closedCases.reduce((sum, c) => {
        const created = new Date(c.created_at).getTime();
        const closed = new Date(c.closed_at).getTime();
        return sum + (closed - created);
      }, 0);
      const avgMs = totalTime / closedCases.length;
      const hours = Math.floor(avgMs / (1000 * 60 * 60));
      const minutes = Math.floor((avgMs % (1000 * 60 * 60)) / (1000 * 60));
      avgTime = `${hours}h ${minutes}m`;
    }

    return {
      totalOpened: investigatorStats.total_opened || 0,
      totalClosed: investigatorStats.total_closed || 0,
      totalEvidence: investigatorStats.total_evidence || 0,
      totalReopened: investigatorStats.total_reopened || 0,
      activeCases,
      avgTime,
    };
  } catch (err) {
    logError('Failed to get guild stats', err);
    return {
      totalOpened: 0,
      totalClosed: 0,
      totalEvidence: 0,
      totalReopened: 0,
      activeCases: 0,
      avgTime: null,
    };
  }
}
