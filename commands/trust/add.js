import { SlashCommandBuilder } from 'discord.js';
import { addTrustedUser } from '../../services/trustService.js';
import { isMemberOwner } from '../../utils/permissions.js';
import { createTrustAddedEmbed } from '../../embeds/trustEmbeds.js';
import { isValidDiscordId } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('add')
  .setDescription('Add a user to trusted alerts (Owner only)')
  .addUserOption(option =>
    option.setName('user')
      .setDescription('User to add to trusted alerts')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is owner
  if (!isMemberOwner(interaction.member)) {
    permissionFailure('trust add', userId, guildId, 'owner');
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
    // Add to trusted alerts
    const newTrust = addTrustedUser({
      guild_id: guildId,
      user_id: targetUserId,
      added_by: userId
    });

    if (!newTrust) {
      await interaction.reply({
        content: 'Failed to add user to trusted alerts. They may already be trusted.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createTrustAddedEmbed(targetUserId, userId);

    // Log command
    command('trust add', userId, guildId, { targetUserId });

    await interaction.reply({
      content: `${targetUser} added to trusted alerts.`,
      embeds: [embed],
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to add trusted user', err);
    await interaction.reply({
      content: 'An error occurred while adding the user to trusted alerts.',
      ephemeral: true
    });
  }
}
