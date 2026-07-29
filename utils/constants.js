/**
 * Embed color scheme
 */
export const COLORS = {
  OPEN: 0x3498db,           // Blue
  UNDER_INVESTIGATION: 0x9b59b6,  // Purple
  AWAITING_EVIDENCE: 0xf39c12,    // Orange
  DELAYED: 0xe67e22,              // Dark Orange
  CLOSED: 0x27ae60,               // Green
  EVIDENCE: 0xf1c40f,             // Yellow
  WATCHLIST: 0x8e44ad,            // Purple
  RAIDER: 0xe74c3c,               // Red
  EXPOSE: 0xc0392b,               // Dark Red
  ERROR: 0xe74c3c,                // Red
  SUCCESS: 0x27ae60,              // Green
  INFO: 0x3498db,                 // Blue
};

/**
 * Case status options
 */
export const CASE_STATUS = {
  OPEN: 'Open',
  UNDER_INVESTIGATION: 'Under Investigation',
  AWAITING_EVIDENCE: 'Awaiting Evidence',
  DELAYED: 'Delayed',
  CLOSED: 'Closed',
};

/**
 * Evidence types
 */
export const EVIDENCE_TYPES = {
  SCREENSHOT: 'Screenshot',
  MESSAGE_ID: 'Discord Message ID',
  MESSAGE_LINK: 'Discord Message Link',
  IMAGE_LINK: 'Image Link',
  VIDEO_LINK: 'Video Link',
  PDF: 'PDF',
  ZIP: 'ZIP File',
  URL: 'URL',
  OTHER: 'Other',
};

/**
 * Severity levels
 */
export const SEVERITY = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

/**
 * Timeline action types
 */
export const TIMELINE_ACTIONS = {
  OPENED: 'opened',
  EVIDENCE_ADDED: 'evidence_added',
  STATUS_CHANGED: 'status_changed',
  REOPENED: 'reopened',
  CLOSED: 'closed',
  SUMMARY_ADDED: 'summary_added',
  ASSIGNED: 'assigned',
  NOTE_ADDED: 'note_added',
};

/**
 * Pagination settings
 */
export const PAGINATION = {
  ITEMS_PER_PAGE: 5,
};
