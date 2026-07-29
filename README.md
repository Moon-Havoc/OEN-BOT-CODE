# OEN Bot

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/node/v/20.0.0)](https://nodejs.org/)
[![Discord.js](https://img.shields.io/badge/discord.js-v14-blue)](https://discord.js.org/)

A professional Discord investigations and moderation bot for OEN, built with Node.js and discord.js v14. OEN Bot provides comprehensive case management, raid detection, watchlist monitoring, and audit logging capabilities for large moderation teams.

## Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Database Overview](#database-overview)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Setup](#setup)
- [Updating the Bot](#updating-the-bot)
- [Command Reference](#command-reference)
- [FAQ](#faq)
- [Troubleshooting](#troubleshooting)
- [Security Notes](#security-notes)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## Features

### Core Functionality

- [x] **Case Management** - Open, close, search, reopen, and assign investigation cases
- [x] **Evidence System** - Add evidence with auto-numbering and attachment support
- [x] **Timeline Tracking** - Complete timeline of all case actions
- [x] **Investigator Notes** - Private notes for investigators (included in transcripts)
- [x] **Case Transcripts** - HTML transcripts generated on case close
- [x] **Raider Database** - Track known raiders with automatic alerts
- [x] **Watchlist System** - Monitor users with automatic activity alerts
- [x] **Trusted Alerts** - DM trusted users when raiders join
- [x] **Investigator Leaderboard** - Track investigator statistics
- [x] **Multi-Guild Support** - Complete data isolation between servers
- [x] **Automatic Backups** - Daily database backups (keeps 7 most recent)
- [x] **Interactive Settings** - Configure bot via Discord UI components

### Security & Reliability

- [x] Input validation for all user inputs
- [x] SQL injection prevention with prepared statements
- [x] Discord ID validation (snowflake format)
- [x] URL and message link validation
- [x] Permission-based access control
- [x] Comprehensive error handling and logging
- [x] Graceful error recovery
- [x] No server information leaked in DMs


### Case Management Interface
*Placeholder: Case creation modal and forum thread view*

### Evidence Dashboard
*Placeholder: Evidence list with attachments*

### Investigator Leaderboard
*Placeholder: Statistics dashboard showing top investigators*

## Architecture

OEN Bot follows a modular, layered architecture designed for maintainability and scalability:

```
┌─────────────────────────────────────────────────┐
│           Discord API Layer                      │
│         (discord.js v14)                         │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         Command & Event Handlers                 │
│    (Slash Commands, Buttons, Modals, Events)     │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│           Service Layer                          │
│   (Business Logic, Validation, Coordination)     │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         Data Access Layer                        │
│      (Database Queries, Prepared Statements)     │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│         SQLite Database                          │
│      (better-sqlite3, Multi-Guild Support)       │
└─────────────────────────────────────────────────┘
```

### Key Design Principles

- **Separation of Concerns**: Commands, services, and database layers are distinct
- **Service Layer**: Business logic encapsulated in service modules
- **Data Isolation**: Complete multi-guild support with isolated data
- **Error Handling**: Comprehensive try-catch blocks with user-friendly messages
- **Validation**: Input validation at multiple layers
- **Logging**: Structured logging for debugging and audit trails

## Installation

### Prerequisites

- **Node.js** 20 LTS or higher ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- **Discord Bot Token** from the [Discord Developer Portal](https://discord.com/developers/applications)
- Git (for cloning the repository)

### Quick Start

1. **Clone the repository:**
```bash
git clone https://github.com/Moon-Havoc/OEN-BOT-CODE.git
cd oen_bot
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
```bash
cp config/.env.example .env
# Edit .env and add your DISCORD_TOKEN
```

4. **Start the bot:**
```bash
npm start
```

### Development Mode

For development with auto-reload on file changes:
```bash
npm run dev
```

### Dependencies

- `discord.js@^14.14.1` - Discord API wrapper
- `better-sqlite3@^11.5.0` - SQLite database driver
- `dotenv@^16.4.5` - Environment variable management
- `date-fns@^3.3.1` - Date formatting utilities

## Database Overview

OEN Bot uses SQLite with `better-sqlite3` for data persistence. The database is automatically initialized on first startup with all required tables and indexes.

### Database Location
- **Path**: `data/database.db`
- **Format**: SQLite
- **Backup Location**: `backups/database-YYYY-MM-DD.db`

### Tables

| Table | Purpose | Key Features |
|-------|---------|--------------|
| `cases` | Investigation cases | Auto-incrementing case numbers per guild |
| `evidence` | Evidence entries | Auto-numbering per case, UNIQUE constraint |
| `raiders` | Known raiders | Message ID tracking for deletion |
| `watchlist` | Watchlist entries | Activity monitoring |
| `trusted_alerts` | Trusted users | Raid alert recipients |
| `investigators` | Investigator stats | Performance tracking |
| `case_logs` | Closed case logs | Historical records |
| `settings` | Bot settings | Per-guild configuration |
| `timeline` | Case timeline | Complete action history |
| `audit_log` | Audit trail | Moderator actions |
| `notes` | Investigator notes | Private case notes |

### Multi-Guild Support

All tables include a `guild_id` column for complete data isolation:
- Case numbers auto-increment per guild
- Settings, cases, evidence, raiders, and watchlist are isolated
- Data from different servers never mixes

### Backup Strategy

- **Automatic**: Daily backups at midnight UTC
- **Retention**: 7 most recent backups
- **Manual**: Backup creation and restore functions available

## Project Structure

```
oen_bot/
├── commands/              # Slash command implementations
│   ├── case/             # Case management commands
│   │   ├── open.js
│   │   ├── close.js
│   │   ├── status.js
│   │   ├── search.js
│   │   ├── assign.js
│   │   ├── reopen.js
│   │   ├── note.js
│   │   ├── add-evidence.js
│   │   └── history.js
│   ├── raider/           # Raider database commands
│   │   ├── add.js
│   │   └── remove.js
│   ├── watchlist/        # Watchlist commands
│   │   ├── add.js
│   │   └── remove.js
│   ├── trust/            # Trusted alerts commands
│   │   ├── add.js
│   │   └── remove.js
│   ├── settings.js       # Bot configuration
│   ├── investigator.js   # Statistics leaderboard
│   └── server.js         # Server exposure
├── events/               # Discord event handlers
│   ├── ready.js          # Bot ready event
│   ├── interactionCreate.js  # Interaction handling
│   ├── error.js          # Error handling
│   ├── guildMemberAdd.js    # User join monitoring
│   ├── guildMemberRemove.js # User leave monitoring
│   ├── guildMemberUpdate.js # Nickname change monitoring
│   └── messageCreate.js     # Message monitoring
├── handlers/             # Command and event loaders
│   ├── commandHandler.js
│   └── eventHandler.js
├── database/             # Database layer
│   ├── init.js           # Database initialization
│   ├── schema.js         # SQL schema
│   ├── backup.js         # Backup utilities
│   └── queries/          # Database queries
│       ├── cases.js
│       ├── evidence.js
│       ├── raiders.js
│       ├── watchlist.js
│       ├── trustedAlerts.js
│       ├── investigators.js
│       ├── caseLogs.js
│       ├── settings.js
│       ├── timeline.js
│       ├── auditLog.js
│       └── notes.js
├── services/             # Business logic layer
│   ├── caseService.js
│   ├── evidenceService.js
│   ├── noteService.js
│   ├── raiderService.js
│   ├── watchlistService.js
│   ├── trustService.js
│   ├── settingsService.js
│   └── statsService.js
├── embeds/               # Embed builders
│   ├── caseEmbeds.js
│   ├── evidenceEmbeds.js
│   ├── raiderEmbeds.js
│   ├── watchlistEmbeds.js
│   ├── trustEmbeds.js
│   ├── statsEmbeds.js
│   └── settingsEmbeds.js
├── modals/               # Modal builders
│   └── caseModals.js
├── buttons/              # Button builders
│   └── paginationButtons.js
├── selectMenus/          # Select menu builders
│   └── statusSelect.js
├── utils/                # Utility functions
│   ├── logger.js         # Logging utilities
│   ├── validators.js     # Input validation
│   ├── helpers.js        # Helper functions
│   ├── permissions.js    # Permission checks
│   ├── constants.js      # Constants
│   └── transcript.js     # Transcript generation
├── config/               # Configuration
│   ├── .env.example      # Environment template
│   └── index.js          # Config loader
├── logs/                 # Log files (gitignored)
├── backups/              # Database backups (gitignored)
├── transcripts/          # Case transcripts (gitignored)
├── data/                 # Database file (gitignored)
├── index.js              # Entry point
├── package.json          # Dependencies
├── .gitignore            # Git ignore rules
├── .editorconfig         # Editor configuration
├── .gitattributes        # Git attributes
├── LICENSE               # MIT License
├── README.md             # This file
├── CHANGELOG.md          Version history
├── CONTRIBUTING.md       # Contribution guidelines
├── SECURITY.md           # Security policy
└── CODE_OF_CONDUCT.md    # Code of conduct
```

## Setup

### Required Bot Permissions

The bot requires the following Discord permissions:

| Permission | Purpose |
|------------|---------|
| Send Messages | Send responses and alerts |
| Embed Links | Display rich embeds |
| Use Slash Commands | Execute slash commands |
| Manage Threads | Create and manage forum threads |
| Create Forum Posts | Create case forum threads |
| Send Messages in Threads | Post in forum threads |
| Read Message History | Access message history |
| Add Reactions | Add reactions to messages |
| Use External Emojis | Use custom emojis |
| View Channel | Access channels |
| Manage Webhooks | Create and manage webhooks |

### Required Gateway Intents

The bot requires the following Gateway Intents (configured in Discord Developer Portal):

- **Guilds** - Server information
- **GuildMembers** - Member join/leave/update events
- **GuildMessageReactions** - Reaction events
- **GuildWebhooks** - Webhook management
- **MessageContent** - Message content for watchlist monitoring

### Environment Variables

Create a `.env` file in the project root:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_id
```

### First-Time Configuration

1. **Invite the bot to your server** with all required permissions

2. **Configure bot settings** (Owner role required):
   - Use `/settings configure` to open the interactive settings menu
   - Configure the following:
     - **Case Forum** - Where case threads are created
     - **Case Logs Channel** - Where closed case logs are posted
     - **Raiders Channel** - Where raider alerts are posted
     - **Watchlist Channel** - Where watchlist activity is posted
     - **Exposed Servers Channel** - Where malicious servers are exposed
     - **Moderator Role** - Role for basic moderation permissions
     - **Investigator Role** - Role for case management
     - **Owner Role** - Role for bot configuration

3. **Add trusted users** (Owner role required):
   - Use `/trust add @user` to add users who will receive raid alerts

4. **The bot is now ready to use!**

## Updating the Bot

### Updating Dependencies

```bash
npm update
```

### Updating from Previous Version

1. **Stop the bot**
2. **Pull latest changes:**
```bash
git pull origin main
```
3. **Install updated dependencies:**
```bash
npm install
```
4. **Restart the bot:**
```bash
npm start
```

### Database Migrations

The bot automatically handles database schema updates on startup. No manual migration is required.

## Command Reference

### Case Commands

#### `/case open`
Open a new investigation case (Investigator only)

**Options:**
- `subject_username` - Subject username
- `subject_user_id` - Subject Discord user ID
- `reporter` - Reporter username or ID
- `evidence_type` - Type of evidence (Screenshot, Discord Message ID, Discord Message Link, Image Link, Video Link, PDF, ZIP File, URL, Other)
- `severity` - Severity level (Low, Medium, High, Critical)
- `description` - Initial description

**Creates:**
- Case with auto-generated case number
- Forum thread in configured Case Forum
- Timeline entry
- Audit log entry

#### `/case close`
Close an investigation case (Investigator only)

**Options:**
- `case_number` - Case number to close

**Prompts for:**
- Investigation summary (required, minimum 10 characters)

**Creates:**
- HTML transcript
- Case log entry
- Embed in Case Logs channel with transcript attachment
- Timeline entry

#### `/case status`
Update case status (Investigator only)

**Options:**
- `case_number` - Case number to update
- `new_status` - New status (Open, Under Investigation, Awaiting Evidence, Delayed, Closed)

**Updates:**
- Case status in database
- Forum thread with status update
- Timeline entry

#### `/case search`
Search for cases (Investigator only)

**Options:**
- `case_number` - Search by case number
- `username` - Search by subject username
- `user_id` - Search by subject user ID
- `reporter` - Search by reporter
- `investigator_id` - Search by assigned investigator
- `status` - Search by status
- `severity` - Search by severity

**Features:**
- Multiple search criteria supported
- Pagination for multiple results

#### `/case reopen`
Reopen a closed case (Investigator only)

**Options:**
- `case_number` - Case number to reopen
- `username` - Subject username (for verification)
- `user_id` - Subject user ID (for verification)

**Requires:**
- All three fields must match case records

**Updates:**
- Case status to Open
- Forum thread
- Timeline entry

#### `/case assign`
Assign an investigator to a case (Investigator only)

**Options:**
- `case_number` - Case number to assign
- `investigator` - Investigator to assign

**Updates:**
- Assigned investigator in database
- Case embed
- Forum thread
- Timeline entry

#### `/case note`
Add an investigator note to a case (Investigator only)

**Options:**
- `case_number` - Case number to add note to

**Prompts for:**
- Note content (minimum 5 characters)

**Creates:**
- Note entry (not evidence)
- Timeline entry
- Included in case transcript

#### `/case history`
View complete user history (Investigator only)

**Options:**
- `username` - Username to search
- `user_id` - User ID to search

**Displays:**
- Total cases
- Open cases
- Closed cases
- Case numbers
- Watchlist status
- Raider status

### Evidence Commands

#### `/case add-evidence`
Add evidence to a case (Investigator only)

**Options:**
- `case_number` - Case number to add evidence to
- `evidence_type` - Type of evidence
- `content` - Evidence content or description
- `attachment_url` - URL to attachment
- `notes` - Additional notes
- `attachment` - Upload an attachment

**Supports:**
- Images, Videos, PDFs, ZIP files
- Discord message links
- URLs

**Creates:**
- Auto-numbered evidence entry
- Embed in forum thread
- Timeline entry

### Raider Commands

#### `/raider add`
Add a user to the known raiders database

**Options:**
- `username` - Username of the raider
- `user_id` - User ID of the raider
- `proof` - Proof/evidence of raiding behavior

**Creates:**
- Raider entry in database
- Embed in Raiders channel
- DM to the raider (no server info)
- Audit log entry

#### `/raider remove`
Remove a user from the known raiders database

**Options:**
- `user_id` - User ID of the raider to remove

**Removes:**
- Raider from database
- Original Raiders channel message
- Audit log entry

### Watchlist Commands

#### `/watchlist add`
Add a user to the watchlist

**Options:**
- `username` - Username of the user
- `user_id` - User ID of the user
- `reason` - Reason for watchlist

**Creates:**
- Watchlist entry in database
- Embed in Watchlist channel
- DM to the watched user (no server info)
- Audit log entry

**Automatic Monitoring:**
- Alerts on join, leave, nickname change, and message send

#### `/watchlist remove`
Remove a user from the watchlist

**Options:**
- `user_id` - User ID of the user to remove

**Removes:**
- User from watchlist
- Original Watchlist channel message
- Audit log entry

### Trust Commands

#### `/trust add`
Add a user to trusted alerts (Owner only)

**Options:**
- `user` - User to add to trusted alerts

**Creates:**
- Trusted alert entry
- Audit log entry

#### `/trust remove`
Remove a user from trusted alerts (Owner only)

**Options:**
- `user` - User to remove from trusted alerts

**Removes:**
- User from trusted alerts
- Audit log entry

### Investigator Commands

#### `/investigator`
View investigator activity leaderboard (Investigator only)

**Displays:**
- Top investigators by total cases
- Cases opened, closed, evidence added, reopened
- Guild statistics (active cases, average investigation time)

### Server Commands

#### `/expose`
Expose a malicious server

**Options:**
- `invite` - Server invite link
- `owner_username` - Server owner username
- `owner_user_id` - Server owner user ID
- `reason` - Reason for exposure
- `proof` - Proof/evidence

**Creates:**
- Embed in Exposed Servers channel

### Settings Commands

#### `/settings view`
View current bot settings (Owner only)

**Displays:**
- All configured channels and roles

#### `/settings configure`
Configure bot settings interactively (Owner only)

**Features:**
- Interactive UI with buttons, channel selects, and role selects
- Configure all channels and roles without manual ID entry

## FAQ

### Q: Can I use this bot on multiple servers?
**A:** Yes! The bot supports multi-guild deployment with complete data isolation between servers. Each server has its own cases, settings, and data.

### Q: What happens if the database is corrupted?
**A:** The bot automatically creates daily backups. You can restore from a previous backup using the backup utilities. The 7 most recent backups are retained.

### Q: Can I customize the bot's behavior?
**A:** Yes, the bot is designed to be modular. You can modify commands, services, and database queries to fit your needs. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Q: Does the bot store any personal information?
**A:** The bot stores Discord user IDs and usernames for investigation purposes only. All data is stored locally in SQLite. No data is sent to external servers.

### Q: How do I add new investigators?
**A:** Assign the Investigator role to users in your Discord server. The bot checks for this role when granting access to case commands.

### Q: Can I export case data?
**A:** Yes, HTML transcripts are automatically generated when cases are closed. These transcripts include all case details, evidence, timeline, and notes.

### Q: What happens if a raider joins the server?
**A:** Trusted users receive a DM alert with the raider's information. The raider is also DM'd that they've been added to a known raiders database (without server information).

### Q: How are watchlist users monitored?
**A:** The bot monitors watchlist users for: server joins, leaves, nickname changes, and messages. All activity is logged to the configured watchlist channel.

## Troubleshooting

### Bot won't start

**Symptoms:** Bot fails to start or crashes immediately

**Solutions:**
1. Verify your `.env` file contains a valid `DISCORD_TOKEN`
2. Ensure Node.js 20+ is installed: `node --version`
3. Verify all dependencies are installed: `npm install`
4. Check logs in `logs/bot.log` for detailed error messages

### Commands not appearing

**Symptoms:** Slash commands don't show up in Discord

**Solutions:**
1. Ensure the bot has the "Use Slash Commands" permission
2. Check that the bot is in the server
3. Try restarting the bot to re-register commands
4. Verify Gateway Intents are enabled in Discord Developer Portal

### Settings not configured error

**Symptoms:** Commands return "Bot settings not configured" error

**Solutions:**
1. Use `/settings configure` as a user with the Owner role
2. Configure all required channels and roles
3. Ensure the bot has permissions to access those channels

### Database errors

**Symptoms:** Database-related errors in logs

**Solutions:**
1. Check that the `data/` directory exists and is writable
2. Ensure the bot has file system permissions
3. Check logs in `logs/bot.log` for detailed error messages
4. Try restoring from a recent backup

### Forum thread creation failed

**Symptoms:** Cases open but forum threads aren't created

**Solutions:**
1. Ensure the Case Forum is configured in settings
2. Check that the bot has "Create Forum Posts" and "Manage Threads" permissions
3. Verify the forum channel exists and is accessible
4. Ensure the forum channel is a Forum channel, not a regular text channel

### Transcript generation failed

**Symptoms:** Case closes but transcript isn't generated

**Solutions:**
1. Check that the `transcripts/` directory exists and is writable
2. Verify the case has valid data
3. Check logs for specific error messages
4. The case will still close successfully even if transcript fails

## Security Notes

### Data Privacy

- All data is stored locally in SQLite
- No data is transmitted to external servers
- Discord IDs and usernames are stored for investigation purposes only
- No server information is leaked in DMs to monitored users

### Input Validation

- All user inputs are validated and sanitized
- Discord IDs are validated against snowflake format
- URLs are validated for proper format
- SQL injection prevention via prepared statements
- Input length limits to prevent abuse

### Access Control

- Role-based permissions (Owner, Moderator, Investigator)
- Permission failures are logged
- Sensitive commands require specific roles
- Audit trail of all moderation actions

### Best Practices

- Keep your bot token secure
- Never commit `.env` files to version control
- Regularly review audit logs
- Keep dependencies updated
- Use strong, unique passwords for database backups
- Monitor logs for suspicious activity

See [SECURITY.md](SECURITY.md) for detailed security information.

## Future Improvements

### Planned Features

- [ ] Web dashboard for case management
- [ ] Advanced search with date ranges
- [ ] Case tagging system
- [ ] Automated case escalation
- [ ] Integration with external moderation tools
- [ ] Multi-language support
- [ ] Custom embed themes
- [ ] Export cases to CSV/JSON
- [ ] Performance metrics dashboard
- [ ] Health check endpoint

### Performance Optimizations

- [ ] Database connection pooling
- [ ] Caching layer for frequently accessed data
- [ ] Lazy loading for large result sets
- [ ] Query optimization for large guilds

### Enhanced UI Components

- [ ] Full button handlers for settings configuration
- [ ] Pagination button handlers for search results
- [ ] Select menu-based status updates
- [ ] Modal-based evidence submission

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to contribute to this project.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Commit your changes: `git commit -m 'Add some feature'`
5. Push to the branch: `git push origin feature/my-feature`
6. Open a Pull Request

### Code Style

- Use ES6+ syntax
- Follow existing code structure
- Add comments for complex logic
- Write meaningful commit messages
- Update documentation as needed

## Credits

OEN Bot is developed and maintained by the OEN team.

### Technologies Used

- [discord.js](https://discord.js.org/) - Discord API wrapper
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) - SQLite database driver
- [dotenv](https://github.com/motdotla/dotenv) - Environment variable management
- [date-fns](https://date-fns.org/) - Date formatting utilities

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**OEN Bot** - Professional Discord Investigations & Moderation

For support, please open an issue on the GitHub repository.
