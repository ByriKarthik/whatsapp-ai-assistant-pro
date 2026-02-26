const userMemories = {};

// ---------------- new memory engine for turns + summary ----------------------
const MAX_TURNS = 6;          // recent conversation memory
const SUMMARY_TRIGGER = 12;   // when to compress
const conversationMemory = {}; // per-user store: { turns:[], summary: '' }

const DEFAULT_MODE = 'assistant';
const MAX_EXCHANGES = 10;
const MAX_MESSAGES = MAX_EXCHANGES * 2;

function getUserMemory(userId) {
  if (!userId) {
    throw new Error('userId is required');
  }

  if (!userMemories[userId]) {
    userMemories[userId] = {
      mode: DEFAULT_MODE,
      messages: [],
    };
  }

  return userMemories[userId];
}

// ---- conversation-turn memory helpers --------------------------------------
function getTurnMemory(userId) {
  if (!conversationMemory[userId]) {
    conversationMemory[userId] = { turns: [], summary: "" };
  }
  return conversationMemory[userId];
}

function addTurn(userId, role, content) {
  if (!userId || !role || content === undefined) {
    throw new Error('userId, role and content are required');
  }

  const mem = getTurnMemory(userId);
  mem.turns.push({ role, content });

  // compress if too many turns collected
  if (mem.turns.length > SUMMARY_TRIGGER) {
    compressMemory(userId);
  }
}

function getContext(userId) {
  const mem = getTurnMemory(userId);
  const context = [];
  if (mem.summary) {
    context.push({
      role: 'system',
      content: 'Summary of previous conversation: ' + mem.summary,
    });
  }
  const recent = mem.turns.slice(-MAX_TURNS);
  return context.concat(recent);
}

function compressMemory(userId) {
  const mem = getTurnMemory(userId);
  const old = mem.turns.slice(0, -MAX_TURNS);
  const text = old.map((t) => `${t.role}: ${t.content}`).join("\n");
  const snippet = text.slice(0, 300);
  mem.summary = mem.summary ? mem.summary + " | " + snippet : snippet;
  mem.turns = mem.turns.slice(-MAX_TURNS);
}

function resetMemory(userId) {
  conversationMemory[userId] = { turns: [], summary: "" };
}

function addMessage(userId, role, content) {
  if (!role || !content) {
    throw new Error('role and content are required');
  }

  const memory = getUserMemory(userId);
  memory.messages.push({ role, content });

  if (memory.messages.length > MAX_MESSAGES) {
    memory.messages = memory.messages.slice(-MAX_MESSAGES);
  }

  return memory.messages;
}

function clearMemory(userId) {
  if (!userId) {
    throw new Error('userId is required');
  }

  delete userMemories[userId];
  // also wipe any short-term conversation history
  delete conversationMemory[userId];
}

function setMode(userId, mode) {
  if (!mode) {
    throw new Error('mode is required');
  }

  const memory = getUserMemory(userId);
  memory.mode = mode;
  return memory.mode;
}

// legacy conversation helpers (wrap new engine for compatibility)
function getConversationMemory(userId) {
  return getContext(userId);
}

function addConversationTurn(userId, userMsg, assistantMsg) {
  addTurn(userId, 'user', userMsg);
  addTurn(userId, 'assistant', assistantMsg);
}

function getMode(userId) {
  const memory = getUserMemory(userId);
  return memory.mode;
}

module.exports = {
  getUserMemory,
  addMessage,
  clearMemory,
  setMode,
  getMode,
  // conversation / turn memory
  addTurn,
  getContext,
  resetMemory,
  // legacy helpers
  getConversationMemory,
  addConversationTurn,
};
