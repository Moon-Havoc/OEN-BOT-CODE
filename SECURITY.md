# Security Policy

## Supported Versions

| Version | Supported          |
|---------|-------------------|
| 1.0.x   | :white_check_mark: Yes |
| < 1.0   | :x: No             |

## Reporting a Vulnerability

If you discover a security vulnerability in OEN Bot, please report it responsibly.

### How to Report

**Do not** open a public issue for security vulnerabilities.

Instead, please send an email to: security@oen-bot.example.com

Include the following information in your report:

- **Description**: A clear description of the vulnerability
- **Steps to Reproduce**: Detailed steps to reproduce the issue
- **Impact**: Potential impact of the vulnerability
- **Proof of Concept**: If applicable, a proof of concept (redact sensitive data)
- **Suggested Fix**: If you have a suggested fix, please include it

### What to Expect

- We will acknowledge receipt of your report within 48 hours
- We will provide a detailed response within 7 days
- We will work with you to understand and resolve the issue
- We will coordinate a release date for the fix
- We will credit you in the release notes (if desired)

### Disclosure Policy

We follow a responsible disclosure process:

1. **Initial Response**: We will acknowledge your report within 48 hours
2. **Investigation**: We will investigate the vulnerability and determine severity
3. **Fix Development**: We will develop a fix for the vulnerability
4. **Coordination**: We will coordinate with you on disclosure timeline
5. **Release**: We will release a security update with the fix
6. **Credit**: We will credit you in the release notes (if desired)

We aim to disclose vulnerabilities within 90 days of the initial report, but this timeline may vary based on complexity and coordination.

## Security Best Practices

### For Bot Owners

#### Bot Token Security

- **Never commit your bot token to version control**
- **Never share your bot token publicly**
- **Use environment variables** to store sensitive data
- **Rotate your bot token** if it's ever compromised
- **Use different tokens** for development and production

#### Environment Variables

- Keep your `.env` file private
- Add `.env` to `.gitignore`
- Use strong, unique values for sensitive data
- Never include `.env` files in backups

#### File Permissions

- Ensure proper file permissions on the `data/` directory
- Restrict access to log files
- Secure backup files
- Use appropriate permissions for the entire project directory

#### Network Security

- Run the bot behind a firewall if possible
- Use a VPN if accessing the server remotely
- Keep the server OS updated
- Use SSH keys for server access

### For Developers

#### Input Validation

- **Always validate user input** before processing
- Use the provided validator functions
- Sanitize inputs to prevent injection attacks
- Validate Discord IDs against snowflake format
- Validate URLs and message links

#### Database Security

- **Always use prepared statements** to prevent SQL injection
- Never concatenate user input into SQL queries
- Use parameterized queries
- Close database connections when done
- Implement proper error handling

#### Error Handling

- **Never expose sensitive information** in error messages
- Log errors with appropriate detail
- Return user-friendly error messages to users
- Do not include stack traces in user-facing errors
- Sanitize log entries before output

#### Access Control

- **Implement proper permission checks** for all commands
- Use role-based access control
- Log permission failures
- Validate user permissions before executing actions
- Implement audit trails for sensitive operations

#### Dependencies

- **Keep dependencies updated**
- Regularly check for security advisories
- Use `npm audit` to check for vulnerabilities
- Review dependency changes before updating
- Pin dependency versions in production

### Data Privacy

#### Data Collection

- The bot stores Discord user IDs and usernames for investigation purposes only
- All data is stored locally in SQLite
- No data is transmitted to external servers
- No personal information beyond Discord IDs and usernames is collected

#### Data Retention

- Cases are retained indefinitely unless manually deleted
- Backups are retained for 7 days
- Logs are retained indefinitely
- Transcripts are retained indefinitely

#### Data Deletion

- Cases can be closed but not deleted (for audit trail)
- Raiders and watchlist entries can be removed
- Database can be manually cleared if needed
- Backups can be manually deleted

## Security Features

### Implemented Security Measures

- **Input Validation**: All user inputs are validated and sanitized
- **SQL Injection Prevention**: Prepared statements for all database queries
- **Discord ID Validation**: Snowflake format validation
- **URL Validation**: Proper URL format checking
- **Permission-Based Access Control**: Role-based permissions
- **Audit Logging**: Complete audit trail of all moderation actions
- **Error Handling**: Comprehensive error handling without exposing sensitive data
- **No Server Information Leakage**: DMs to monitored users don't include server info

### Known Limitations

- The bot does not encrypt data at rest
- The bot does not implement rate limiting (Discord API handles this)
- The bot does not have built-in DDoS protection
- The bot does not implement 2FA for bot owners

## Security Audits

This project has not undergone a formal security audit. We welcome security researchers to review the code and report vulnerabilities following our responsible disclosure process.

## Security Updates

### How to Stay Informed

- **Watch this repository** on GitHub for security advisories
- **Subscribe to releases** for security update notifications
- **Review the CHANGELOG.md** for security-related changes
- **Monitor the SECURITY.md** file for policy updates

### Updating for Security

When a security update is released:

1. **Review the security advisory** to understand the vulnerability
2. **Update immediately** if the vulnerability affects your deployment
3. **Review the changelog** for other changes
4. **Test the update** in a development environment first
5. **Restart the bot** after updating
6. **Monitor logs** for any issues

## Contact

For security-related questions or concerns:

- **Email**: security@oen-bot.example.com
- **GitHub Security**: Use GitHub's private vulnerability reporting feature
- **Discord**: Contact the maintainers in the OEN Discord server (if available)

## Acknowledgments

We thank all security researchers who have helped make OEN Bot more secure by responsibly reporting vulnerabilities.

---

**Last Updated**: January 2024
