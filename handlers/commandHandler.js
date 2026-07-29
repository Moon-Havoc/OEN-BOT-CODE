import { readdirSync } from 'fs';
import { pathToFileURL } from 'url';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { info, error as logError } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Load all commands from the commands directory
 * @param {import('discord.js').Client} client - Discord client
 */
export async function loadCommands(client) {
  const commandsPath = join(__dirname, '../commands');
  
  // Load case commands
  const casePath = join(commandsPath, 'case');
  const caseFiles = readdirSync(casePath).filter(file => file.endsWith('.js'));
  
  for (const file of caseFiles) {
    const filePath = join(casePath, file);
    const command = await import(pathToFileURL(filePath));
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      info('Command loaded', { command: command.data.name, category: 'case' });
    } else {
      logError('Invalid command file', { file });
    }
  }
  
  // Load raider commands
  const raiderPath = join(commandsPath, 'raider');
  const raiderFiles = readdirSync(raiderPath).filter(file => file.endsWith('.js'));
  
  for (const file of raiderFiles) {
    const filePath = join(raiderPath, file);
    const command = await import(pathToFileURL(filePath));
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      info('Command loaded', { command: command.data.name, category: 'raider' });
    } else {
      logError('Invalid command file', { file });
    }
  }
  
  // Load watchlist commands
  const watchlistPath = join(commandsPath, 'watchlist');
  const watchlistFiles = readdirSync(watchlistPath).filter(file => file.endsWith('.js'));
  
  for (const file of watchlistFiles) {
    const filePath = join(watchlistPath, file);
    const command = await import(pathToFileURL(filePath));
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      info('Command loaded', { command: command.data.name, category: 'watchlist' });
    } else {
      logError('Invalid command file', { file });
    }
  }
  
  // Load trust commands
  const trustPath = join(commandsPath, 'trust');
  const trustFiles = readdirSync(trustPath).filter(file => file.endsWith('.js'));
  
  for (const file of trustFiles) {
    const filePath = join(trustPath, file);
    const command = await import(pathToFileURL(filePath));
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      info('Command loaded', { command: command.data.name, category: 'trust' });
    } else {
      logError('Invalid command file', { file });
    }
  }
  
  // Load root-level commands
  const rootFiles = readdirSync(commandsPath).filter(file => file.endsWith('.js'));
  
  for (const file of rootFiles) {
    const filePath = join(commandsPath, file);
    const command = await import(pathToFileURL(filePath));
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      info('Command loaded', { command: command.data.name, category: 'root' });
    } else {
      logError('Invalid command file', { file });
    }
  }

  info('All commands loaded', { total: client.commands.size });
}
