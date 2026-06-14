const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('player')
    .setDescription('Tra cứu thông tin người chơi Minecraft')
    .addStringOption(opt =>
      opt.setName('tên')
         .setDescription('Tên người chơi Minecraft')
         .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply();
    const username = interaction.options.getString('tên');

    try {
      // Lấy UUID từ Mojang API (miễn phí, không cần auth)
      const res  = await fetch(`https://api.mojang.com/users/profiles/minecraft/${username}`);

      if (!res.ok) {
        return interaction.editReply({
          embeds: [new EmbedBuilder()
            .setColor(0xef4444)
            .setDescription(`❌ Không tìm thấy người chơi **${username}**`)]
        });
      }

      const { id: uuid, name } = await res.json();
      const avatarUrl = `https://crafatar.com/avatars/${uuid}?size=128&overlay`;
      const skinUrl   = `https://crafatar.com/renders/body/${uuid}?overlay`;

      const embed = new EmbedBuilder()
        .setTitle(`🎮 ${name}`)
        .setColor(0x4caf50)
        .setThumbnail(avatarUrl)
        .addFields(
          { name: '🆔 UUID',      value: `\`${uuid}\``,   inline: false },
          { name: '🔗 NameMC',    value: `[Xem profile](https://namemc.com/profile/${uuid})`, inline: true },
          { name: '🖼️ Skin',      value: `[Xem skin](${skinUrl})`,                           inline: true },
        )
        .setImage(skinUrl)
        .setFooter({ text: 'Dữ liệu từ Mojang API' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

    } catch (err) {
      console.error(err);
      await interaction.editReply({ content: '❌ Lỗi khi tra cứu người chơi.' });
    }
  }
};
