/**
 * Database schema definitions
 * All tables include guild_id for multi-guild support
 */

export const SCHEMA = `
-- Cases table
CREATE TABLE IF NOT EXISTS cases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  case_number INTEGER NOT NULL,
  subject_username TEXT NOT NULL,
  subject_user_id TEXT NOT NULL,
  reporter TEXT NOT NULL,
  evidence_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  investigator_id TEXT,
  summary TEXT,
  forum_thread_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  closed_at TEXT,
  reopened_at TEXT,
  UNIQUE(guild_id, case_number)
);

-- Evidence table
CREATE TABLE IF NOT EXISTS evidence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  case_id INTEGER NOT NULL,
  evidence_number INTEGER NOT NULL,
  evidence_type TEXT NOT NULL,
  evidence_content TEXT,
  attachment_url TEXT,
  submitted_by TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  notes TEXT,
  FOREIGN KEY (case_id) REFERENCES cases(id),
  UNIQUE(case_id, evidence_number)
);

-- Raiders table
CREATE TABLE IF NOT EXISTS raiders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  username TEXT NOT NULL,
  user_id TEXT NOT NULL,
  proof TEXT NOT NULL,
  added_by TEXT NOT NULL,
  date_added TEXT NOT NULL,
  message_id TEXT,
  UNIQUE(guild_id, user_id)
);

-- Watchlist table
CREATE TABLE IF NOT EXISTS watchlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  username TEXT NOT NULL,
  user_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  added_by TEXT NOT NULL,
  date_added TEXT NOT NULL,
  message_id TEXT,
  UNIQUE(guild_id, user_id)
);

-- Trusted alerts table
CREATE TABLE IF NOT EXISTS trusted_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  added_by TEXT NOT NULL,
  date_added TEXT NOT NULL,
  UNIQUE(guild_id, user_id)
);

-- Investigators table
CREATE TABLE IF NOT EXISTS investigators (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  cases_opened INTEGER DEFAULT 0,
  cases_closed INTEGER DEFAULT 0,
  evidence_added INTEGER DEFAULT 0,
  cases_reopened INTEGER DEFAULT 0,
  UNIQUE(guild_id, user_id)
);

-- Case logs table
CREATE TABLE IF NOT EXISTS case_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  case_number INTEGER NOT NULL,
  username TEXT NOT NULL,
  user_id TEXT NOT NULL,
  reporter TEXT NOT NULL,
  severity TEXT NOT NULL,
  result TEXT NOT NULL,
  summary TEXT,
  closed_by TEXT NOT NULL,
  closed_date TEXT NOT NULL,
  forum_thread_link TEXT,
  transcript_file TEXT
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT UNIQUE NOT NULL,
  case_forum_id TEXT,
  case_logs_channel_id TEXT,
  raiders_channel_id TEXT,
  watchlist_channel_id TEXT,
  exposed_servers_channel_id TEXT,
  moderator_role_id TEXT,
  investigator_role_id TEXT,
  owner_role_id TEXT
);

-- Timeline table
CREATE TABLE IF NOT EXISTS timeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  case_id INTEGER NOT NULL,
  action_type TEXT NOT NULL,
  action_details TEXT,
  performed_by TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (case_id) REFERENCES cases(id)
);

-- Audit log table
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  moderator_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT,
  details TEXT,
  timestamp TEXT NOT NULL
);

-- Notes table
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  case_id INTEGER NOT NULL,
  note_content TEXT NOT NULL,
  added_by TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (case_id) REFERENCES cases(id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cases_guild ON cases(guild_id);
CREATE INDEX IF NOT EXISTS idx_cases_number ON cases(guild_id, case_number);
CREATE INDEX IF NOT EXISTS idx_cases_user ON cases(guild_id, subject_user_id);
CREATE INDEX IF NOT EXISTS idx_evidence_case ON evidence(case_id);
CREATE INDEX IF NOT EXISTS idx_evidence_guild ON evidence(guild_id);
CREATE INDEX IF NOT EXISTS idx_raiders_guild ON raiders(guild_id);
CREATE INDEX IF NOT EXISTS idx_raiders_user ON raiders(guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_guild ON watchlist(guild_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_user ON watchlist(guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_trusted_guild ON trusted_alerts(guild_id);
CREATE INDEX IF NOT EXISTS idx_trusted_user ON trusted_alerts(guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_investigators_guild ON investigators(guild_id);
CREATE INDEX IF NOT EXISTS idx_investigators_user ON investigators(guild_id, user_id);
CREATE INDEX IF NOT EXISTS idx_case_logs_guild ON case_logs(guild_id);
CREATE INDEX IF NOT EXISTS idx_timeline_case ON timeline(case_id);
CREATE INDEX IF NOT EXISTS idx_timeline_guild ON timeline(guild_id);
CREATE INDEX IF NOT EXISTS idx_audit_guild ON audit_log(guild_id);
CREATE INDEX IF NOT EXISTS idx_notes_case ON notes(case_id);
CREATE INDEX IF NOT EXISTS idx_notes_guild ON notes(guild_id);
`;
