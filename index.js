require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  SlashCommandBuilder,
  REST,
  Routes,
  EmbedBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const guarnicoes = [
  "⌈⭐⌋ DPM",
  "⌈⭐⌋ 22° BPM/M",
  "⌈⭐⌋ CAV PM",
  "⌈☠️⌋ FT 22º BPM/M",
  "⌈☠️⌋ BAEP",
  "⌈☠️⌋ ROTA",
  "⌈⚔️⌋ ANCHIETA",
  "⌈💀⌋ HUMAITÁ",
  "⌈☠️⌋ COE",
  "⌈🧑‍🚒⌋ CBMESP",
  "⌈🕵️⌋ PCESP"
];

client.once('ready', () => {
  console.log(`Bot online como ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {

  // COMANDO /registrar
  if (interaction.isChatInputCommand()) {

    if (interaction.commandName === 'registrar') {

      const modal = new ModalBuilder()
        .setCustomId('registroModal')
        .setTitle('Registro Policial');

      const rgInput = new TextInputBuilder()
        .setCustomId('rg')
        .setLabel('RG')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const nomeInput = new TextInputBuilder()
        .setCustomId('nome')
        .setLabel('Nome')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const patenteInput = new TextInputBuilder()
        .setCustomId('patente')
        .setLabel('Patente')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const guarnicaoInput = new TextInputBuilder()
        .setCustomId('guarnicao')
        .setLabel('Guarnição')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(rgInput),
        new ActionRowBuilder().addComponents(nomeInput),
        new ActionRowBuilder().addComponents(patenteInput),
        new ActionRowBuilder().addComponents(guarnicaoInput)
      );

      await interaction.showModal(modal);
    }
  }

  // ENVIO DO FORMULÁRIO
  if (interaction.isModalSubmit()) {

    const rg = interaction.fields.getTextInputValue('rg');
    const nome = interaction.fields.getTextInputValue('nome');
    const patente = interaction.fields.getTextInputValue('patente');
    const guarnicao = interaction.fields.getTextInputValue('guarnicao');

    const embed = new EmbedBuilder()
      .setTitle('📋 Nova Solicitação de Registro')
      .addFields(
        { name: 'RG', value: rg },
        { name: 'Nome', value: nome },
        { name: 'Patente', value: patente },
        { name: 'Guarnição', value: guarnicao }
      )
      .setColor('Blue');

    const aprovar = new ButtonBuilder()
      .setCustomId(`aprovar_${interaction.user.id}_${rg}_${nome}_${patente}_${guarnicao}`)
      .setLabel('Aprovar')
      .setStyle(ButtonStyle.Success);

    const recusar = new ButtonBuilder()
      .setCustomId('recusar')
      .setLabel('Recusar')
      .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder().addComponents(aprovar, recusar);

    const canal = interaction.guild.channels.cache.find(c => c.name === '📋-aprovacao-policial');

    canal.send({ embeds: [embed], components: [row] });

    await interaction.reply({ content: 'Registro enviado para aprovação.', ephemeral: true });
  }

  // BOTÃO APROVAR
  if (interaction.isButton() && interaction.customId.startsWith('aprovar_')) {

    const data = interaction.customId.split('_');
    const userId = data[1];
    const rg = data[2];
    const nome = data[3];
    const patente = data[4];
    const guarnicao = data.slice(5).join('_');

    const member = await interaction.guild.members.fetch(userId);

    const novoNome = `${patente} | ${nome} (${rg})`;

    await member.setNickname(novoNome);

    const cargo = interaction.guild.roles.cache.find(r => r.name === guarnicao);
    if (cargo) await member.roles.add(cargo);

    await interaction.update({ content: '✅ Policial aprovado!', components: [] });
  }

});

client.login(TOKEN);
