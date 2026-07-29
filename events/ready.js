import { Events, ActivityType } from 'discord.js';
import { initDatabase, closeDatabase } from '../database/init.js';
import { scheduleDailyBackups } from '../database/backup.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.ClientReady;
export const once = true;

export async function execute(client) {
  try {
    // Initialize database
    initDatabase();

    info('Bot is ready', {
      username: client.user.tag,
      guilds: client.guilds.cache.size,
      users: client.users.cache.size
    });

    // Schedule daily backups
    scheduleDailyBackups(0); // Backup at midnight UTC

    // Set bot activity
    client.user.setActivity('/help | Investigations Bot', { type: ActivityType.Watching });
  } catch (err) {
    logError('Failed in ready event', err);
  }
}
