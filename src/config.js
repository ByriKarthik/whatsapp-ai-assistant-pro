require('dotenv').config();

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const PORT = process.env.PORT;

if (!OPENROUTER_API_KEY) {
  throw new Error('Missing required environment variable: OPENROUTER_API_KEY');
}

if (!PORT) {
  throw new Error('Missing required environment variable: PORT');
}

module.exports = {
  OPENROUTER_API_KEY,
  PORT,
};
