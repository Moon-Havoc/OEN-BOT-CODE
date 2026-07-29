import { Events } from 'discord.js';
import { error as logError } from '../utils/logger.js';

export const name = Events.Error;

export function execute(error) {
  logError('Discord client error', error);
}
