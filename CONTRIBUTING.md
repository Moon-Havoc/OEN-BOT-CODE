# Contributing to OEN Bot

Thank you for your interest in contributing to OEN Bot! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing](#testing)
- [Reporting Issues](#reporting-issues)

## Code of Conduct

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md) when participating in this project.

## Getting Started

### Prerequisites

- Node.js 20 LTS or higher
- npm or yarn
- Git
- A Discord bot token (for testing)

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:
```bash
git clone https://github.com/Moon-Havoc/OEN-BOT-CODE.git
cd oen_bot
```

3. Add the upstream repository:
```bash
git remote add upstream https://github.com/Moon-Havoc/OEN-BOT-CODE.git
```

## Development Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```bash
cp config/.env.example .env
```

3. Edit `.env` and add your Discord bot token

4. Start the bot in development mode:
```bash
npm run dev
```

## Project Structure

Understanding the project structure is essential for making effective contributions:

```
oen_bot/
├── commands/          # Slash command implementations
├── events/           # Discord event handlers
├── handlers/         # Command and event loaders
├── database/         # Database layer (init, schema, queries)
├── services/         # Business logic layer
├── embeds/           # Embed builders
├── modals/           # Modal builders
├── buttons/          # Button builders
├── selectMenus/      # Select menu builders
├── utils/            # Utility functions
└── config/           # Configuration
```

### Where to Make Changes

- **New Commands**: Add to appropriate subdirectory in `commands/`
- **Business Logic**: Add or modify in `services/`
- **Database Operations**: Add queries in `database/queries/`
- **UI Components**: Add to `embeds/`, `modals/`, `buttons/`, or `selectMenus/`
- **Utility Functions**: Add to `utils/`

## Coding Standards

### JavaScript/ES6+

- Use ES6+ syntax (const/let, arrow functions, template literals, destructuring)
- Use async/await for asynchronous operations
- Prefer named exports over default exports
- Use meaningful variable and function names
- Add JSDoc comments for functions

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Use trailing commas in multi-line arrays/objects
- Add space after keywords (if, for, while, etc.)
- Add space around operators

Example:
```javascript
// Good
export async function openCase(caseData) {
  try {
    const timestamp = getUTCTimestamp();
    const newCase = createCase({ ...caseData, timestamp });
    return newCase;
  } catch (err) {
    logError('Failed to open case', err);
    return null;
  }
}

// Bad
export async function openCase(caseData){
  try{
    const timestamp=getUTCTimestamp()
    const newCase=createCase({...caseData,timestamp})
    return newCase
  }catch(err){
    logError('Failed to open case',err)
    return null
  }
}
```

### Error Handling

- Always use try-catch blocks for operations that may fail
- Log errors with context using the logger
- Return null or appropriate error value on failure
- Provide user-friendly error messages in commands

Example:
```javascript
export function getCaseById(id) {
  try {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM cases WHERE id = ?');
    return stmt.get(id);
  } catch (err) {
    logError('Failed to get case by ID', err);
    return null;
  }
}
```

### Database Operations

- Always use prepared statements to prevent SQL injection
- Use parameterized queries
- Close database connections when done
- Handle database errors gracefully

Example:
```javascript
// Good
const stmt = db.prepare('SELECT * FROM cases WHERE guild_id = ?');
const cases = stmt.all(guildId);

// Bad
const cases = db.exec(`SELECT * FROM cases WHERE guild_id = '${guildId}'`);
```

### Input Validation

- Validate all user inputs
- Use the provided validator functions
- Sanitize inputs before processing
- Return user-friendly error messages for invalid inputs

Example:
```javascript
if (!isValidDiscordId(userId)) {
  await interaction.reply({
    content: 'Invalid user ID.',
    ephemeral: true
  });
  return;
}
```

### Comments

- Add comments for complex logic
- Explain why, not what (the code shows what)
- Keep comments concise and relevant
- Remove commented-out code before committing

## Commit Guidelines

### Commit Message Format

Follow conventional commits format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```
feat(case): add case reopening functionality

Implement the ability to reopen closed cases with verification.
Includes timeline entry and audit log updates.

Closes #123
```

```
fix(database): prevent duplicate evidence entries

Add UNIQUE constraint on (case_id, evidence_number) to prevent
duplicate evidence entries from being added to the same case.

Fixes #456
```

## Pull Request Process

### Before Submitting

1. **Update documentation** if your changes affect user-facing features
2. **Add tests** if applicable (we're working on adding test coverage)
3. **Update CHANGELOG.md** with your changes
4. **Ensure code follows coding standards**
5. **Test your changes thoroughly**

### Submitting a PR

1. Create a new branch:
```bash
git checkout -b feature/your-feature-name
```

2. Make your changes and commit:
```bash
git add .
git commit -m "feat(scope): description of your changes"
```

3. Push to your fork:
```bash
git push origin feature/your-feature-name
```

4. Open a Pull Request on GitHub

### PR Description

Include in your PR description:
- **Summary**: Brief description of changes
- **Motivation**: Why this change is needed
- **Changes**: List of files changed
- **Testing**: How you tested the changes
- **Screenshots**: If applicable (for UI changes)
- **Related Issues**: Link to related issues

### Review Process

1. Your PR will be reviewed by maintainers
2. Address any feedback or requested changes
3. Once approved, your PR will be merged
4. Thank you for your contribution!

## Testing

### Manual Testing

For Discord bot features, manual testing is currently required:

1. Start the bot in development mode
2. Test your changes in a test server
3. Verify all edge cases
4. Check error handling

### Test Server Setup

- Create a dedicated test server
- Invite your bot with all required permissions
- Use test data (not real user data)
- Clean up test data after testing

## Reporting Issues

### Bug Reports

When reporting bugs, please include:

- **Description**: Clear description of the bug
- **Steps to Reproduce**: Detailed steps to reproduce
- **Expected Behavior**: What should happen
- **Actual Behavior**: What actually happens
- **Environment**: Node.js version, OS, etc.
- **Logs**: Relevant log entries (redact sensitive info)
- **Screenshots**: If applicable

### Feature Requests

When requesting features, please include:

- **Description**: Clear description of the feature
- **Use Case**: Why this feature is needed
- **Proposed Solution**: How you envision it working
- **Alternatives**: Any alternative solutions considered

## Questions

If you have questions about contributing:

1. Check existing documentation
2. Search existing issues and PRs
3. Open an issue with the "question" label

## License

By contributing to OEN Bot, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to OEN Bot! Your contributions help make this project better for everyone.
