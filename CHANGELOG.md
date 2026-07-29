# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added

#### Core Features
- **Case Management System**
  - Open new investigation cases with auto-generated case numbers
  - Close cases with investigation summaries and HTML transcripts
  - Update case status with forum thread synchronization
  - Search cases with multiple filters and pagination
  - Reopen closed cases with verification
  - Assign investigators to cases
  - Add investigator notes (included in transcripts)
  - View complete user history across cases, watchlist, and raider status

- **Evidence System**
  - Add evidence with auto-numbering per case
  - Support for multiple evidence types (Screenshots, Message IDs, Links, Files)
  - Attachment support (images, videos, PDFs, ZIP files)
  - Evidence displayed in forum threads
  - Timeline entries for all evidence additions

- **Raider Database**
  - Add known raiders with proof documentation
  - Remove raiders with automatic message deletion
  - Automatic raid alerts to trusted users via DM
  - No server information leaked in DMs

- **Watchlist System**
  - Add users to watchlist with reasons
  - Remove users from watchlist
  - Automatic monitoring on server join, leave, nickname change, and message send
  - Activity alerts posted to watchlist channel
  - No server information leaked in DMs

- **Trusted Alerts**
  - Add trusted users for raid alerts (Owner only)
  - Remove trusted users (Owner only)
  - DM alerts when known raiders join

- **Investigator Statistics**
  - Leaderboard showing investigator performance
  - Track cases opened, closed, evidence added, reopened
  - Guild statistics (active cases, average investigation time)

- **Server Exposure**
  - Expose malicious servers with detailed information
  - Embeds posted to configured channel

- **Interactive Settings**
  - View current bot settings (Owner only)
  - Configure bot via interactive Discord UI (Owner only)
  - Configure channels: Case Forum, Case Logs, Raiders, Watchlist, Exposed Servers
  - Configure roles: Moderator, Investigator, Owner

#### Database & Storage
- SQLite database with better-sqlite3
- Automatic table creation on startup
- Multi-guild support with complete data isolation
- Auto-incrementing case numbers per guild
- Auto-incrementing evidence numbers per case
- UNIQUE constraints to prevent duplicates
- Foreign key constraints
- Indexed queries for performance
- Automatic daily backups at midnight UTC
- 7-day backup retention
- Manual backup creation and restore

#### Security & Validation
- Input validation for all user inputs
- SQL injection prevention with prepared statements
- Discord ID validation (snowflake format)
- URL and message link validation
- Timestamp validation
- Input sanitization
- Permission-based access control
- No server information in DMs to monitored users

#### Logging & Monitoring
- Structured logging to console and file
- Command usage logging
- Database error logging
- Permission failure logging
- Audit trail of all moderation actions
- Error logging with full context and timestamps

#### Documentation
- Comprehensive README with installation, setup, and troubleshooting
- Command reference with examples
- Database schema documentation
- Project structure overview
- Security features documentation
- Architecture explanation

### Technical Details

#### Architecture
- Modular, layered architecture
- Service layer for business logic
- Data access layer with prepared statements
- Separation of concerns (commands, services, database)
- Error handling throughout

#### Dependencies
- discord.js@^14.14.1
- better-sqlite3@^11.5.0
- dotenv@^16.4.5
- date-fns@^3.3.1

#### Node.js Support
- Requires Node.js 20 LTS or higher
- ES modules support
- Native module compatibility

### Known Limitations

- Settings button handlers return placeholder messages (use command options)
- Pagination buttons return placeholder messages (single-page results work)
- Status selection uses command options instead of select menu

### Security Notes

- All data stored locally in SQLite
- No data transmitted to external servers
- Bot token must be kept secure
- .env file should never be committed to version control

## [Unreleased]

### Planned
- Web dashboard for case management
- Advanced search with date ranges
- Case tagging system
- Automated case escalation
- Integration with external moderation tools
- Multi-language support
- Custom embed themes
- Export cases to CSV/JSON
- Performance metrics dashboard
- Health check endpoint
- Database connection pooling
- Caching layer for frequently accessed data
- Full button handlers for settings configuration
- Pagination button handlers for search results
- Select menu-based status updates
- Modal-based evidence submission

[1.0.0]: https://github.com/yourusername/oen-bot/releases/tag/v1.0.0
