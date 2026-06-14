const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('server-info')
    .setDescription('Hiển thị thông tin server Minecraft'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('⛏️ Thông tin Server')
      .setColor(0x5865f2)
      .addFields(
        { name: '🌐 IP',       value: `\`${process.env.MC_HOST}\``, inline: true },
        { name: '🔌 Port',     value: '`25565`',                     inline: true },
        { name: '🎮 Phiên bản', value: 'Paper 1.20+',                inline: true },
        { name: '📜 Luật chơi', value:
          '• Không hack, cheat\n' +
          '• Không grief nhà người khác\n' +
          '• Không spam chat\n' +
          '• Tôn trọng người chơi khác'
        },
      )
      .setFooter({ text: process.env.SERVER_NAME || 'ĐẾ CHẾ MAGIC' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
