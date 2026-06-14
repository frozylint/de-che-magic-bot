require('dotenv').config();
const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
const { status } = require('minecraft-server-util');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ]
});

client.commands = new Collection();

// ── Load commands ──────────────────────────────────────────
const fs = require('fs');
const commandFiles = fs.readdirSync('./commands').filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const cmd = require(`./commands/${file}`);
  client.commands.set(cmd.data.name, cmd);
}

// ── Ready ──────────────────────────────────────────────────
client.on('clientReady', () => {
  console.log(`✅ Bot online: ${client.user.tag}`);
  updateStatus();
  setInterval(updateStatus, 30_000); // cập nhật mỗi 30 giây
});

// ── Slash command handler ──────────────────────────────────
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const cmd = client.commands.get(interaction.commandName);
  if (!cmd) return;
  try {
    await cmd.execute(interaction);
  } catch (err) {
    console.error(err);
    const msg = { content: '❌ Có lỗi xảy ra!', ephemeral: true };
    interaction.replied ? interaction.followUp(msg) : interaction.reply(msg);
  }
});

// ── Chào thành viên mới ────────────────────────────────────
client.on('guildMemberAdd', async member => {
  const channel = member.guild.channels.cache.find(c => c.name === 'chào-mừng');
  if (!channel) return;

  const embed = new EmbedBuilder()
    .setTitle(`👋 Chào mừng ${member.displayName}!`)
    .setDescription(
      `Bạn là thành viên thứ **${member.guild.memberCount}** của **${member.guild.name}**!\n\n` +
      `📌 Đọc luật tại <#${member.guild.channels.cache.find(c => c.name === 'thông-báo-chính-thức')?.id || ''}>\n` +
      `⛏️ IP Minecraft: \`${process.env.MC_HOST}\`\n` +
      `✅ Dùng \`/verify <tên MC>\` để kết nối tài khoản`
    )
    .setColor(0x5865f2)
    .setThumbnail(member.user.displayAvatarURL())
    .setTimestamp();

  channel.send({ embeds: [embed] });

  // Gán role Khách tự động
  const guestRole = member.guild.roles.cache.find(r => r.name === '👤 Khách');
  if (guestRole) member.roles.add(guestRole).catch(() => {});
});

// ── Parse host:port ────────────────────────────────────────
function parseMCHost() {
  const raw = process.env.MC_HOST || '';
  const [host, portStr] = raw.split(':');
  return { host, port: parseInt(portStr) || 25565 };
}

// ── Cập nhật trạng thái bot ────────────────────────────────
async function updateStatus() {
  const { host, port } = parseMCHost();
  try {
    const data = await status(host, port, { timeout: 5000 });
    client.user.setActivity(`⛏️ ${data.players.online}/${data.players.max} người chơi`, { type: 3 });

    // Cập nhật tên kênh thống-kê-live
    const guild = client.guilds.cache.get(process.env.GUILD_ID);
    const ch = guild?.channels.cache.find(c => c.name.includes('thống-kê') || c.name.includes('thong-ke'));
    if (ch) ch.setName(`🟢 Online: ${data.players.online}/${data.players.max}`).catch(() => {});
  } catch {
    client.user.setActivity('🔴 Server offline', { type: 3 });
  }
}

client.login(process.env.DISCORD_TOKEN);
