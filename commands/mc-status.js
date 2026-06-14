const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { status } = require('minecraft-server-util');

function parseMCHost() {
  const raw = process.env.MC_HOST || '';
  const [host, portStr] = raw.split(':');
  return { host, port: parseInt(portStr) || 25565 };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mc-status')
    .setDescription('Xem trạng thái Minecraft server'),

  async execute(interaction) {
    await interaction.deferReply();
    const { host, port } = parseMCHost();

    try {
      const data = await status(host, port, { timeout: 5000 });

      const embed = new EmbedBuilder()
        .setTitle('⛏️ Minecraft Server Status')
        .setColor(0x4caf50)
        .addFields(
          { name: '🌐 IP',         value: `\`${process.env.MC_HOST}\``,              inline: true },
          { name: '👥 Người chơi', value: `${data.players.online}/${data.players.max}`, inline: true },
          { name: '🎮 Version',    value: data.version.name || 'N/A',                inline: true },
          { name: '📢 MOTD',       value: data.motd?.clean || 'N/A' },
        )
        .setFooter({ text: '🟢 Server đang hoạt động' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

    } catch {
      await interaction.editReply({
        embeds: [new EmbedBuilder()
          .setTitle('🔴 Server Offline')
          .setColor(0xef4444)
          .setDescription('Không thể kết nối tới Minecraft server.')
          .setTimestamp()]
      });
    }
  }
};
