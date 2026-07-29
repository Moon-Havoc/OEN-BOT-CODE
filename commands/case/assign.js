import { SlashCommandBuilder } from 'discord.js';
import { assignInvestigator, getCaseByNumber } from '../../services/caseService.js';
import { isMemberInvestigator } from '../../utils/permissions.js';
import { createCaseAssignedEmbed } from '../../embeds/caseEmbeds.js';
import { isValidCaseNumber, isValidDiscordId } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('assign')
  .setDescription('Assign an investigator to a case')
  .addIntegerOption(option =>
    option.setName('case_number')
      .setDescription('Case number to assign')
      .setRequired(true)
      .setMinValue(1)
  )
  .addUserOption(option =>
    option.setName('investigator')
      .setDescription('Investigator to assign')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case assign', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to assign investigators. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  const caseNumber = interaction.options.getInteger('case_number');
  const investigator = interaction.options.getUser('investigator');
  const investigatorId = investigator.id;

  if (!isValidCaseNumber(caseNumber)) {
    await interaction.reply({
      content: 'Invalid case number.',
      ephemeral: true
    });
    return;
  }

  if (!isValidDiscordId(investigatorId)) {
    await interaction.reply({
      content: 'Invalid investigator ID.',
      ephemeral: true
    });
    return;
  }

  // Get the case
  const caseData = getCaseByNumber(guildId, caseNumber);
  if (!caseData) {
    await interaction.reply({
      content: `Case #${caseNumber} not found.`,
      ephemeral: true
    });
    return;
  }

  try {
    // Assign the investigator
    const updatedCase = assignInvestigator(caseData.id, guildId, investigatorId, userId);
    if (!updatedCase) {
      await interaction.reply({
        content: 'Failed to assign investigator. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Create embed
    const embed = createCaseAssignedEmbed(updatedCase, investigatorId, userId);

    // Update forum thread if exists
    if (caseData.forum_thread_id) {
      try {
        const thread = await interaction.guild.channels.fetch(caseData.forum_thread_id);
        await thread.send({ embeds: [embed] });
      } catch (err) {
        logError('Failed to update forum thread', err);
      }
    }

    // Log command
    command('case assign', userId, guildId, { caseNumber, investigatorId });

    await interaction.reply({
      content: `Case #${caseNumber} assigned to ${investigator}`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to assign investigator', err);
    await interaction.reply({
      content: 'An error occurred while assigning the investigator.',
      ephemeral: true
    });
  }
}
