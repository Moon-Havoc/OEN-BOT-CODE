import { SlashCommandBuilder } from 'discord.js';
import { openCase, updateForumThread } from '../../services/caseService.js';
import { isMemberInvestigator, getGuildSettings } from '../../utils/permissions.js';
import { createCaseEmbed } from '../../embeds/caseEmbeds.js';
import { isValidDiscordId, isValidSeverity, isValidEvidenceType, sanitizeInput } from '../../utils/validators.js';
import { error as logError, permissionFailure, command } from '../../utils/logger.js';
import { SEVERITY, EVIDENCE_TYPES } from '../../utils/constants.js';

export const data = new SlashCommandBuilder()
  .setName('open')
  .setDescription('Open a new investigation case')
  .addStringOption(option =>
    option.setName('subject_username')
      .setDescription('Subject username')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('subject_user_id')
      .setDescription('Subject user ID')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('reporter')
      .setDescription('Reporter username or ID')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('evidence_type')
      .setDescription('Type of evidence')
      .setRequired(true)
      .addChoices(...Object.values(EVIDENCE_TYPES).map(type => ({ name: type, value: type })))
  )
  .addStringOption(option =>
    option.setName('severity')
      .setDescription('Severity level')
      .setRequired(true)
      .addChoices(...Object.values(SEVERITY).map(sev => ({ name: sev, value: sev })))
  )
  .addStringOption(option =>
    option.setName('description')
      .setDescription('Initial description')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is investigator
  if (!isMemberInvestigator(interaction.member)) {
    permissionFailure('case open', userId, guildId, 'investigator');
    await interaction.reply({
      content: 'You do not have permission to open cases. Investigator role required.',
      ephemeral: true
    });
    return;
  }

  // Check if settings are configured
  const settings = getGuildSettings(guildId);
  if (!settings || !settings.case_forum_id) {
    await interaction.reply({
      content: 'Bot settings not configured. Please ask an owner to configure the Case Forum channel.',
      ephemeral: true
    });
    return;
  }

  const subjectUsername = sanitizeInput(interaction.options.getString('subject_username'));
  const subjectUserId = interaction.options.getString('subject_user_id');
  const reporter = sanitizeInput(interaction.options.getString('reporter'));
  const evidenceType = interaction.options.getString('evidence_type');
  const severity = interaction.options.getString('severity');
  const description = sanitizeInput(interaction.options.getString('description'));

  // Validate inputs
  if (!isValidDiscordId(subjectUserId)) {
    await interaction.reply({
      content: 'Invalid subject user ID. Must be a Discord snowflake.',
      ephemeral: true
    });
    return;
  }

  if (!isValidSeverity(severity)) {
    await interaction.reply({
      content: 'Invalid severity level.',
      ephemeral: true
    });
    return;
  }

  try {
    // Create the case
    const newCase = openCase({
      guild_id: guildId,
      subject_username: subjectUsername,
      subject_user_id: subjectUserId,
      reporter: userId,
      evidence_type: evidenceType,
      severity: severity,
    });

    if (!newCase) {
      await interaction.reply({
        content: 'Failed to create case. Please try again.',
        ephemeral: true
      });
      return;
    }

    // Create forum post
    const forum = await interaction.guild.channels.fetch(settings.case_forum_id);
    const thread = await forum.threads.create({
      name: `Case #${newCase.case_number} • ${subjectUsername}`,
      message: {
        content: `Case opened by <@${userId}>`,
        embeds: [createCaseEmbed(newCase)]
      },
      appliedTags: []
    });

    // Update case with forum thread ID
    updateForumThread(newCase.id, thread.id);

    // Log command
    command('case open', userId, guildId, { caseNumber: newCase.case_number });

    await interaction.reply({
      content: `Case #${newCase.case_number} opened successfully! Forum thread created: ${thread}`,
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to open case', err);
    await interaction.reply({
      content: 'An error occurred while opening the case.',
      ephemeral: true
    });
  }
}
