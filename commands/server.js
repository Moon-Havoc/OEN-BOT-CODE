import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getGuildSettings } from '../../utils/permissions.js';
import { isValidDiscordId, isValidUrl, sanitizeInput } from '../../utils/validators.js';
import { error as logError, command } from '../../utils/logger.js';

export const data = new SlashCommandBuilder()
  .setName('expose')
  .setDescription('Expose a malicious server')
  .addStringOption(option =>
    option.setName('invite')
      .setDescription('Server invite link')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('owner_username')
      .setDescription('Server owner username')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('owner_user_id')
      .setDescription('Server owner user ID')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('reason')
      .setDescription('Reason for exposure')
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName('proof')
      .setDescription('Proof/evidence')
      .setRequired(true)
  );

export async function execute(interaction) {
  const guildId = interaction.guildId;
  const userId = interaction.user.id;

  // Check if settings are configured
  const settings = getGuildSettings(guildId);
  if (!settings || !settings.exposed_servers_channel_id) {
    await interaction.reply({
      content: 'Bot settings not configured. Please ask an owner to configure the Exposed Servers channel.',
      ephemeral: true
    });
    return;
  }

  const invite = interaction.options.getString('invite');
  const ownerUsername = sanitizeInput(interaction.options.getString('owner_username'));
  const ownerUserId = interaction.options.getString('owner_user_id');
  const reason = sanitizeInput(interaction.options.getString('reason'));
  const proof = sanitizeInput(interaction.options.getString('proof'));

  if (!isValidDiscordId(ownerUserId)) {
    await interaction.reply({
      content: 'Invalid owner user ID.',
      ephemeral: true
    });
    return;
  }

  if (!isValidUrl(invite)) {
    await interaction.reply({
      content: 'Invalid invite URL.',
      ephemeral: true
    });
    return;
  }

  try {
    // Create embed
    const embed = new EmbedBuilder()
      .setColor(0xc0392b)
      .setTitle('⚠️ Malicious Server Exposed')
      .addFields(
        { name: 'Server Invite', value: invite, inline: false },
        { name: 'Owner Username', value: ownerUsername, inline: true },
        { name: 'Owner User ID', value: ownerUserId, inline: true },
        { name: 'Reason', value: reason, inline: false },
        { name: 'Proof', value: proof, inline: false }
      )
      .setTimestamp()
      .setFooter({ text: `Exposed by ${userId}` });

    // Send to exposed servers channel
    const exposedChannel = await interaction.guild.channels.fetch(settings.exposed_servers_channel_id);
    await exposedChannel.send({ embeds: [embed] });

    // Log command
    command('server expose', userId, guildId, { ownerUsername, ownerUserId });

    await interaction.reply({
      content: 'Server exposed successfully.',
      ephemeral: true
    });
  } catch (err) {
    logError('Failed to expose server', err);
    await interaction.reply({
      content: 'An error occurred while exposing the server.',
      ephemeral: true
    });
  }
}
