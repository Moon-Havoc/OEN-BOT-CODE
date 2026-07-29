import { Client, GatewayIntentBits, Collection, ActivityType } from 'discord.js';
import { config } from './config/index.js';
import { loadCommands } from './handlers/commandHandler.js';
import { loadEvents } from './handlers/eventHandler.js';
import { info, error as logError } from './utils/logger.js';

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.MessageContent,
  ]
});

// Initialize commands collection
client.commands = new Collection();

// Load handlers
async function initialize() {
  try {
    await loadCommands(client);
    await loadEvents(client);
    
    // Login to Discord
    await client.login(config.token);
  } catch (err) {
    logError('Failed to initialize bot', err);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  info('Received SIGINT, shutting down gracefully');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  info('Received SIGTERM, shutting down gracefully');
  client.destroy();
  process.exit(0);
});

// Handle uncaught errors
process.on('uncaughtException', (err) => {
  logError('Uncaught exception', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logError('Unhandled rejection', { reason, promise });
});

// Start the bot
initialize();
