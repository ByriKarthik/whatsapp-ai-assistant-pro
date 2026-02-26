// personality.js
// Handles dynamic personality and tone settings used when constructing system prompts.

let personalityMode = 'assistant'; // assistant | coder | teacher
let toneMode = 'short'; // short | normal | detailed

function setPersonalityMode(mode) {
  if (['assistant', 'coder', 'teacher'].includes(mode)) {
    personalityMode = mode;
  } else {
    throw new Error(`Invalid personality mode: ${mode}`);
  }
}

function setToneMode(tone) {
  if (['short', 'normal', 'detailed'].includes(tone)) {
    toneMode = tone;
  } else {
    throw new Error(`Invalid tone mode: ${tone}`);
  }
}

function getPersonalityMode() {
  return personalityMode;
}

function getToneMode() {
  return toneMode;
}

function buildSystemPrompt() {
  let toneInstruction = '';
  if (toneMode === 'short')
    toneInstruction = 'Reply briefly and concisely unless user asks for detail.';
  if (toneMode === 'normal')
    toneInstruction = 'Reply clearly with moderate explanation.';
  if (toneMode === 'detailed')
    toneInstruction = 'Reply with detailed explanation and examples.';

  let personalityInstruction = '';
  if (personalityMode === 'assistant')
    personalityInstruction = 'You are a helpful AI assistant.';
  if (personalityMode === 'coder')
    personalityInstruction =
      'You are a coding expert. Focus on technical clarity and code when needed.';
  if (personalityMode === 'teacher')
    personalityInstruction =
      'You explain concepts step-by-step in simple understandable way.';

  return `${personalityInstruction} ${toneInstruction}`;
}

module.exports = {
  setPersonalityMode,
  setToneMode,
  getPersonalityMode,
  getToneMode,
  buildSystemPrompt,
};