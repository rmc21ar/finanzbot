require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const fs = require("fs");

// 📌 CHANNEL IDS
const EINZAHLUNGEN_CHANNEL = "1521889340605730878";
const AUSZAHLUNGEN_CHANNEL = "1521889389968363560";

// BOT SETUP
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// 📦 DATA LADEN (SAFE)
let data = {};
try {
  if (fs.existsSync("data.json")) {
    data = JSON.parse(fs.readFileSync("data.json", "utf8"));
  }
} catch (err) {
  console.log("❌ Fehler beim Laden von data.json → wird neu erstellt");
  data = {};
}

// READY
client.once("clientReady", () => {
  console.log(`${client.user.tag} ist online!`);
});

// MESSAGE SYSTEM
client.on("messageCreate", (message) => {
  if (message.author.bot) return;

  console.log("MSG:", message.content);

  // 🟢 PING
  if (message.content === "!ping") {
    return message.reply("🏓 Pong!");
  }

  // 💰 EINZAHLEN
  if (message.content.startsWith("!einzahlen")) {
    const args = message.content.trim().split(/\s+/);
    const amount = parseInt(args[1]);
    const user = message.author.id;

    if (isNaN(amount)) {
      return message.reply("Bitte nutze: !einzahlen 100");
    }

    if (!data[user]) {
      data[user] = { deposit: 0, withdraw: 0, balance: 0 };
    }

    data[user].deposit += amount;
    data[user].balance += amount;

    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));

    const channel = client.channels.cache.get(EINZAHLUNGEN_CHANNEL);
    if (channel) {
      channel.send(
        `📥 **EINZAHLUNG**\n👤 ${message.author.username}\n💰 ${amount}\n📊 Balance: ${data[user].balance}`
      );
    }

    return message.reply(`Du hast ${amount} eingezahlt 💰`);
  }

  // 💸 AUSZAHLEN (FIXED)
  if (message.content.startsWith("!auszahlen")) {
    const args = message.content.trim().split(/\s+/);
    const amount = parseInt(args[1]);
    const user = message.author.id;

    if (isNaN(amount)) {
      return message.reply("Bitte nutze: !auszahlen 50");
    }

    // Konto erstellen falls nicht vorhanden
    if (!data[user]) {
      data[user] = { deposit: 0, withdraw: 0, balance: 0 };
    }

    // ❌ CHECK: genug Geld?
    if (data[user].balance < amount) {
      return message.reply("❌ Du hast nicht genug Geld!");
    }

    data[user].withdraw += amount;
    data[user].balance -= amount;

    fs.writeFileSync("data.json", JSON.stringify(data, null, 2));

    const channel = client.channels.cache.get(AUSZAHLUNGEN_CHANNEL);
    if (channel) {
      channel.send(
        `📤 **AUSZAHLUNG**\n👤 ${message.author.username}\n💸 ${amount}\n📊 Balance: ${data[user].balance}`
      );
    }

    return message.reply(`Du hast ${amount} ausgezahlt 💸`);
  }

  // 📊 KONTO
  if (message.content === "!konto") {
    const user = message.author.id;

    if (!data[user]) {
      return message.reply("Kein Konto gefunden.");
    }

    const d = data[user];

    return message.reply(
      `💰 Eingezahlt: ${d.deposit}\n💸 Ausgezahlt: ${d.withdraw}\n📊 Balance: ${d.balance}`
    );
  }
});

// LOGIN
console.log("TOKEN vorhanden:", !!process.env.TOKEN);
console.log("TOKEN Länge:", process.env.TOKEN?.length);
client.login(process.env.TOKEN);