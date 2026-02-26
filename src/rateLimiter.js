const LAST_REPLY_AT = {};
const WINDOW_MS = 2000;

function getRemainingTime(userId) {
  const lastReplyAt = LAST_REPLY_AT[userId];

  if (!lastReplyAt) {
    return 0;
  }

  const elapsed = Date.now() - lastReplyAt;
  const remaining = WINDOW_MS - elapsed;
  return remaining > 0 ? remaining : 0;
}

function canReply(userId) {
  if (!userId) {
    return false;
  }

  if (getRemainingTime(userId) > 0) {
    return false;
  }

  LAST_REPLY_AT[userId] = Date.now();
  return true;
}

module.exports = {
  canReply,
  getRemainingTime,
};
