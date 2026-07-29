import { SlashCommandBuilder, ActionRowBuilder, ChannelSelectMenuBuilder, RoleSelectMenuBuilder, ButtonBuilder, ButtonStyle, ChannelType } from 'discord.js';
import { getSettings, updateSettings, updateSingleSetting, isConfigured } from '../services/settingsService.js';
import { isMemberOwner } from '../utils/permissions.js';
import { createSettingsEmbed, createSettingUpdatedEmbed } from '../embeds/settingsEmbeds.js';
import { error as logError, permissionFailure } from '../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('settings')
  .setDescription('Configure bot settings (Owner only)')
  .addSubcommand(subcommand =>
    subcommand
      .setName('view')
      .setDescription('View current settings')
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('configure')
      .setDescription('Configure bot settings interactively')
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if user is owner
  if (!isMemberOwner(interaction.member)) {
    permissionFailure('settings', userId, guildId, 'owner');
    await interaction.reply({
      content: 'You do not have permission to use this command. Owner role required.',
      ephemeral: true
    });
    return;
  }

  const subcommand = interaction.options.getSubcommand();

  if (subcommand === 'view') {
    await handleView(interaction, guildId);
  } else if (subcommand === 'configure') {
    await handleConfigure(interaction, guildId);
  }
}

async function handleView(interaction, guildId) {
  const settings = getSettings(guildId);

  if (!settings) {
    await interaction.reply({
      content: 'Settings have not been configured yet. Use `/settings configure` to set up the bot.',
      ephemeral: true
    });
    return;
  }

  const embed = createSettingsEmbed(settings);
  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function handleConfigure(interaction, guildId) {
  const settings = getSettings(guildId) || {};

  // Create channel select menu for channels
  const channelSelect = new ChannelSelectMenuBuilder()
    .setCustomId('settings_channel_select')
    .setPlaceholder('Select a channel to configure')
    .addChannelTypes(
      ChannelType.GuildText,
      ChannelType.GuildForum,
      ChannelType.GuildAnnouncement
    );

  // Create role select menu for roles
  const roleSelect = new RoleSelectMenuBuilder()
    .setCustomId('settings_role_select')
    .setPlaceholder('Select a role to configure');

  // Create buttons for quick configuration
  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('settings_case_forum')
      .setLabel('Set Case Forum')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('settings_case_logs')
      .setLabel('Set Case Logs Channel')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('settings_raiders')
      .setLabel('Set Raiders Channel')
      .setStyle(ButtonStyle.Primary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('settings_watchlist')
      .setLabel('Set Watchlist Channel')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('settings_exposed')
      .setLabel('Set Exposed Servers Channel')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('settings_investigator')
      .setLabel('Set Investigator Role')
      .setStyle(ButtonStyle.Secondary)
  );

  const row3 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('settings_moderator')
      .setLabel('Set Moderator Role')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('settings_owner')
      .setLabel('Set Owner Role')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId('settings_view')
      .setLabel('View Current Settings')
      .setStyle(ButtonStyle.Success)
  );

  const embed = createSettingsEmbed(settings);

  await interaction.reply({
    content: 'Select a setting to configure:',
    embeds: [embed],
    components: [row1, row2, row3],
    ephemeral: true
  });
}
