const recentMessages = new Map();

function isDuplicate(userId, messageText) {
  const key = userId + messageText;
  const now = Date.now();

  if (recentMessages.has(key)) {
    const lastTime = recentMessages.get(key);
    if (now - lastTime < 3000) {
      return true;
    }
  }

  recentMessages.set(key, now);

  setTimeout(() => {
    recentMessages.delete(key);
  }, 5000);

  return false;
}

module.exports = { isDuplicate };
