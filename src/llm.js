const axios = require('axios');
require('./config');
const memory = require('./memory');
const { addTurn, getContext } = memory;
const { getLocalLLMReply } = require('./localLLM');

// conversation memory lives in memory module; keep short history for each user
// MAX_TURNS defined there, but we only interact through helpers

const { buildSystemPrompt } = require('./personality');

function getMaxTokens(userMessage) {
  const lower = (userMessage || '').toLowerCase();

  if (
    lower.includes('explain in detail') ||
    lower.includes('full explanation') ||
    lower.includes('with code') ||
    lower.includes('deep explanation')
  ) {
    return 300;
  }

  return 120;
}

// internal helper that actually calls remote (and local fallback)
async function getLLMReplyFromMessages(messages, userMessage) {
  try {
    console.log('[LLM] Requesting response...');
    const maxTokens = getMaxTokens(userMessage);
    console.log(`[LLM] Tokens allowed: ${maxTokens}`);

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: messages,
        max_tokens: maxTokens,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost',
          'X-Title': 'WhatsApp AI Bot',
        },
        timeout: 15000,
      }
    );

    const assistantText = response?.data?.choices?.[0]?.message?.content;

    if (!assistantText) {
      console.error('[LLM] No response text returned from OpenRouter.', response?.data);
      throw new Error('No assistant response text returned from OpenRouter');
    }

    return assistantText;
  } catch (error) {
    console.log('[LLM] OpenRouter failed → Switching to Local LLM...');

    try {
      const localReply = await getLocalLLMReply(userMessage);
      return localReply;
    } catch (localErr) {
      console.error('[LLM] Local LLM error:', localErr.message);
      return 'Sorry, I could not process your request right now. Please try again.';
    }
  }
}

// builds combined prompt from mode + personality/tone
function getModePrompt(mode) {
  const modeText = require('./modes').getSystemPrompt(mode);
  const personaText = buildSystemPrompt();
  return `${modeText} ${personaText}`;
}

async function generateReply(userId, userMessage, modePrompt, llmCall) {
  // store user turn in conversation memory and persistent history
  addTurn(userId, 'user', userMessage);
  memory.addMessage(userId, 'user', userMessage);

  const context = getContext(userId);
  const messages = [{ role: 'system', content: modePrompt }, ...context, { role: 'user', content: userMessage }];

  const reply = await llmCall(messages);

  // store assistant reply
  addTurn(userId, 'assistant', reply);
  memory.addMessage(userId, 'assistant', reply);

  return reply;
}

module.exports = {
  generateReply,
  getModePrompt,
  getLLMReplyFromMessages,
};
