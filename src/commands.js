const memory = require('./memory');
const { MODES } = require('./modes');
const { enableProxy, disableProxy, isProxyEnabled } = require('./proxyMode');
const { setPersonalityMode, setToneMode } = require('./personality');
const { resetMemory } = require('./memory');

const AVAILABLE_MODES = Object.keys(MODES);

function handleCommand(userId, message) {
  if (!message || typeof message !== 'string') {
    return null;
  }

  const text = message.trim();
  if (!text.startsWith('/')) {
    return null;
  }

  if (text === '/ping') {
    return 'Pong!';
  }

  if (text === '/help') {
    return (
      'Commands: /mode <assistant|coder|teacher> /tone <short|normal|detailed> ' +
      '/reset /status /proxy'
    );
  }

  if (text.startsWith('/proxy')) {
    const action = text.split(/\s+/)[1]?.toLowerCase();

    if (action === 'on') {
      enableProxy();
      return 'Proxy mode enabled.';
    }

    if (action === 'off') {
      disableProxy();
      return 'Proxy mode disabled.';
    }

    if (action === 'status') {
      return `Proxy mode: ${isProxyEnabled() ? 'ON' : 'OFF'}`;
    }

    return 'Usage: /proxy on | /proxy off | /proxy status';
  }

  if (text.startsWith('/mode')) {
    const parts = text.split(/\s+/);
    const mode = parts[1]?.toLowerCase();
    const PERSONALITIES = ['assistant', 'coder', 'teacher'];

    if (!mode) {
      return 'Usage: /mode <modeName>'; // generic prompt
    }

    if (PERSONALITIES.includes(mode)) {
      // switch personality (and mirror in memory for logging)
      setPersonalityMode(mode);
      memory.setMode(userId, mode);
      return `Personality changed to: ${mode}`;
    }

    // fall back to legacy mode list if available
    if (AVAILABLE_MODES.includes(mode)) {
      memory.setMode(userId, mode);
      return `Mode changed to: ${mode}`;
    }

    return `Unknown mode. Personalities: ${PERSONALITIES.join(', ')}; available modes: ${AVAILABLE_MODES.join(', ')}`;
  }

  if (text === '/reset') {
    memory.clearMemory(userId);
    resetMemory(userId);
    memory.setMode(userId, 'assistant');
    return 'Memory cleared. Mode reset to assistant.';
  }

  if (text === '/status') {
    const currentMode = memory.getMode(userId);
    const userMemory = memory.getUserMemory(userId);
    const memorySize = userMemory.messages.length;
    return `Mode: ${currentMode} | Memory size: ${memorySize}`;
  }

  if (text.startsWith('/tone')) {
    const parts = text.split(/\s+/);
    const tone = parts[1]?.toLowerCase();
    const TONES = ['short', 'normal', 'detailed'];
    if (!tone || !TONES.includes(tone)) {
      return `Tone options: ${TONES.join(', ')}`;
    }
    setToneMode(tone);
    return `Tone changed to: ${tone}`;
  }

  return null;
}

module.exports = {
  handleCommand,
};
