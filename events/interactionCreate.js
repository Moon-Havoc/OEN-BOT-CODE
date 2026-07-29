import { Events } from 'discord.js';
import { info, error as logError } from '../utils/logger.js';

export const name = Events.InteractionCreate;

export async function execute(interaction) {
  // Handle slash commands
  if (interaction.isChatInputCommand()) {
    const command = interaction.client.commands.get(interaction.commandName);

    if (!command) {
      logError('Command not found', { commandName: interaction.commandName });
      await interaction.reply({
        content: 'Command not found.',
        ephemeral: true
      });
      return;
    }

    try {
      await command.execute(interaction);
    } catch (err) {
      logError('Command execution failed', err);
      
      const errorMessage = 'An error occurred while executing this command.';
      
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: errorMessage, ephemeral: true });
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    }
  }
  
  // Handle button interactions
  else if (interaction.isButton()) {
    try {
      const customId = interaction.customId;
      
      // Handle pagination buttons
      if (customId.startsWith('pagination_')) {
        // Pagination is handled within commands that use it
        await interaction.update({ content: 'Pagination not yet implemented for this context.', ephemeral: true });
      }
      // Handle settings buttons
      else if (customId.startsWith('settings_')) {
        // Settings buttons are handled via select menus in a full implementation
        await interaction.update({ content: 'Use the select menu to configure settings.', ephemeral: true });
      }
    } catch (err) {
      logError('Button interaction failed', err);
      if (!interaction.replied) {
        await interaction.reply({ content: 'An error occurred with this button.', ephemeral: true });
      }
    }
  }
  
  // Handle select menu interactions
  else if (interaction.isStringSelectMenu()) {
    try {
      const customId = interaction.customId;
      
      // Handle status select
      if (customId === 'status_select') {
        // Status selection is handled within commands
        await interaction.update({ content: 'Status selection not yet implemented via select menu.', ephemeral: true });
      }
    } catch (err) {
      logError('Select menu interaction failed', err);
      if (!interaction.replied) {
        await interaction.reply({ content: 'An error occurred with this selection.', ephemeral: true });
      }
    }
  }
  
  // Handle modal submissions
  // Modal submissions are handled within the commands themselves
  // No global modal handling needed
}
