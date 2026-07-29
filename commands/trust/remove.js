import { SlashCommandBuilder } from 'discord.js';
import { removeTrustedUser } from '../../services/trustService.js';
import { isMemberOwner } from '../../utils/permissions.js';
import { createTrustRemovedEmbed } from '../../embeds/trustEmbeds.js';
import { isValidDiscordId } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('remove')
  .setDescription('Remove a user from trusted alerts (Owner only)')
  .addUserOption(option =>
    option.setName('user')
      .setDescription('User to remove from trusted alerts')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is owner
  if (!isMemberOwner(interaction.member)) {
    permissionFailure('trust remove', userId, guildId, 'owner');
    await interaction.reply({
      content: 'You do not have permission to use this command. Owner role required.',
      ephemeral: true
    });
    return;
  }

  const targetUser = interaction.options.getUser('user');
  const targetUserId = targetUser.id;

  if (!isValidDiscordId(targetUserId)) {
    await interaction.reply({
      content: 'Invalid user ID.',
      ephemeral: true
    });
    return;
  }

  try {
    // Remove from trusted alerts
    const removed = removeTrustedUser(guildId, targetUserId, userId);
    if (!removed) {
      await interaction.reply({
        content: 'Failed to remove user from trusted alerts. They may not be in the trusted list.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createTrustRemovedEmbed(targetUserId, userId);

    // Log command
    command('trust remove', userId, guildId, { targetUserId });

    await interaction.reply({
      content: `${targetUser} removed from trusted alerts.`,
      embeds: [embed],
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to remove trusted user', err);
    await interaction.reply({
      content: 'An error occurred while removing the user from trusted alerts.',
      ephemeral: true
    });
  }
}
