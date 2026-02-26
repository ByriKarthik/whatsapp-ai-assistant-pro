const {
  default: makeWASocket,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason,
} = require("@whiskeysockets/baileys");

const qrcode = require("qrcode-terminal");
let proxyMode = false;

// per-user cooldown storage for safety layer
const userCooldown = new Map();
const COOLDOWN_MS = 2000;

// mimic human typing indicator before sending certain messages
async function simulateTyping(sock, jid, duration = 1500) {
    try {
        await sock.sendPresenceUpdate('composing', jid);
        await new Promise(resolve => setTimeout(resolve, duration));
        await sock.sendPresenceUpdate('paused', jid);
    } catch (err) {
        console.error("Typing indicator error:", err.message);
    }
}

function extractMessageText(message) {
  if (!message?.message) return "";

  return (
    message.message.conversation ||
    message.message.extendedTextMessage?.text ||
    message.message.imageMessage?.caption ||
    message.message.videoMessage?.caption ||
    ""
  );
}

async function startWhatsAppBot(onMessageCallback) {
  const { state, saveCreds } = await useMultiFileAuthState("auth_info");

  const { version } = await fetchLatestBaileysVersion();
  console.log("[WhatsApp] Using WA version:", version);

  const sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    browser: ["Windows", "Chrome", "10.0"],
  });
  const OWNER = sock.user.id.split(":")[0] + "@s.whatsapp.net";

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("\n[WhatsApp] Scan this QR:");
      qrcode.generate(qr, { small: true });
    }

    if (connection) {
      console.log("[WhatsApp] Connection status:", connection);
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

      console.log("[WhatsApp] Connection closed.");

      if (shouldReconnect) {
        console.log("[WhatsApp] Reconnecting...");
        startWhatsAppBot(onMessageCallback);
      } else {
        console.log("[WhatsApp] Logged out. Delete 'auth_info' and restart.");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const message = messages?.[0];
    if (!message) return;

    if (global.commandReplyIds?.has(message.key.id)) {
      return; // Ignore bot's command confirmation message
    }

    if (global.botMessageIds?.has(message.key.id)) {
      return; // Ignore bot's own message
    }

    const userId = message.key.remoteJid;
    const msgId = message.key.id;
    const isFromMe = message.key.fromMe;

    // ------------------ SAFETY FILTERS ------------------

    // Ignore groups (100% safe)
    if (userId?.endsWith("@g.us")) return;

    // Ignore broadcast / status / system messages
    if (!message.message) return;

    // ---- new safety filters ----
    // ignore all media submissions
    if (
      message.message?.imageMessage ||
      message.message?.videoMessage ||
      message.message?.audioMessage ||
      message.message?.documentMessage ||
      message.message?.stickerMessage
    ) {
      return;
    }

    const messageText = extractMessageText(message)?.trim();
    if (!messageText) return;

    // ignore emoji-only chatter
    const emojiOnly = /^[\p{Emoji}\s]+$/u.test(messageText);
    if (emojiOnly) return;

    // per-user cooldown check
    const now = Date.now();
    const lastTime = userCooldown.get(userId) || 0;
    if (now - lastTime < COOLDOWN_MS) {
      return;
    }
    userCooldown.set(userId, now);

    // Prevent duplicate processing
    if (!global.processedMessages) global.processedMessages = new Set();
    if (global.processedMessages.has(msgId)) return;
    global.processedMessages.add(msgId);
    setTimeout(() => global.processedMessages.delete(msgId), 60000);

    // ---------------------------------------------------
    // COMMAND HANDLING (OWNER ONLY)
    // ---------------------------------------------------
    if (userId === OWNER && isFromMe) {
      if (messageText === "/proxy on") {
        proxyMode = true;
        await simulateTyping(sock, userId, 600);
        const sent = await sock.sendMessage(userId, { text: "Proxy mode enabled" });
        if (sent?.key?.id) {
          global.commandReplyIds?.add(sent.key.id);
          setTimeout(() => global.commandReplyIds?.delete(sent.key.id), 60000);
        }
        return;
      }

      if (messageText === "/proxy off") {
        proxyMode = false;
        await simulateTyping(sock, userId, 600);
        const sent = await sock.sendMessage(userId, { text: "Proxy mode disabled" });
        if (sent?.key?.id) {
          global.commandReplyIds?.add(sent.key.id);
          setTimeout(() => global.commandReplyIds?.delete(sent.key.id), 60000);
        }
        return;
      }
    }

    // ---------------------------------------------------
    // MESSAGE ROUTING
    // ---------------------------------------------------
    if (userId !== OWNER) {
      if (!proxyMode) return;
    }

    console.log(`[Incoming] ${userId}: ${messageText}`);

    try {
      await onMessageCallback(messageText, sock, message);
    } catch (err) {
      console.error("[Callback Error]", err.message);
    }
  });

  return sock;
}

module.exports = {
  startWhatsAppBot,
  simulateTyping,
};
