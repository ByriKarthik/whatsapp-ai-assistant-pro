const { startWhatsAppBot, simulateTyping } = require('./whatsapp');
const { generateReply, getModePrompt, getLLMReplyFromMessages } = require('./llm');
const { handleCommand } = require('./commands');
const { getMode } = require('./memory');
const { canReply } = require('./rateLimiter');
const { isDuplicate } = require('./antiSpam');
const processedMessages = new Set();
const botMessageIds = global.botMessageIds || new Set();
const commandReplyIds = global.commandReplyIds || new Set();
global.botMessageIds = botMessageIds;
global.commandReplyIds = commandReplyIds;


async function onMessage(messageText, sock, rawMessage) {
  const userId = rawMessage?.key?.remoteJid;
  const msgId = rawMessage?.key?.id;

  if (!userId) {
    console.warn('[Bot] Missing remoteJid, cannot send reply.');
    return;
  }

  if (!msgId) {
    console.warn('[Bot] Missing message id, skipping.');
    return;
  }

  if (processedMessages.has(msgId)) return;
  processedMessages.add(msgId);
  setTimeout(() => processedMessages.delete(msgId), 60000);

  console.log(`[Bot] Received message from ${userId}: ${messageText}`);

  try {
    const isOwner = Boolean(rawMessage?.key?.fromMe);

    if (isDuplicate(userId, messageText)) {
      console.log('[Spam] Duplicate ignored');
      return;
    }

    if (!canReply(userId)) {
      console.log('[RateLimit] Too fast, skipping reply.');
      return;
    }

    let reply = null;
    let usedLlm = false;

    if (isOwner) {
      reply = handleCommand(userId, messageText);
      if (reply) {
        console.log('[Bot] Command detected. Sending command response...');
      }
    }

    if (!reply) {
      console.log('[Bot] No command detected. Sending message to LLM...');
      await sock.sendPresenceUpdate('composing', userId);
      usedLlm = true;
      const mode = getMode(userId);
      reply = await generateReply(
        userId,
        messageText,
        getModePrompt(mode),
        async (messages) => {
          return await getLLMReplyFromMessages(messages, messageText);
        }
      );
    }

    // always show a typing indicator before delivering any text response
    const typingDuration = isOwner ? 600 : 1200;
    await simulateTyping(sock, userId, typingDuration);
    const sentMsg = await sock.sendMessage(userId, { text: reply }, { quoted: rawMessage });
    if (sentMsg?.key?.id) {
      botMessageIds.add(sentMsg.key.id);
      setTimeout(() => botMessageIds.delete(sentMsg.key.id), 60000);
    }
    if (usedLlm) {
      await sock.sendPresenceUpdate('available', userId);
    }
    console.log(`[Bot] Mode: ${getMode(userId)} | Reply: ${reply}`);
    console.log(`[Bot] Reply sent to ${userId}`);
  } catch (error) {
    console.error('[Bot] Error processing message:', error.message);

    try {
      // show typing indicator before the error message as well
      await simulateTyping(sock, userId, 600);
      await sock.sendMessage(userId, {
        text: 'Sorry, something went wrong while processing your message.',
      });
    } catch (sendError) {
      console.error('[Bot] Failed to send error message:', sendError.message);
    }
  }
}

(async () => {
  try {
    console.log('[Bot] Starting WhatsApp bot...');
    await startWhatsAppBot(onMessage);
    console.log('[Bot] Bot is running.');
  } catch (error) {
    console.error('[Bot] Failed to start bot:', error.message);
    process.exit(1);
  }
})();
