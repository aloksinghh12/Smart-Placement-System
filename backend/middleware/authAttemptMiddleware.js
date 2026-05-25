const {
  buildKey,
  getAttemptState,
  getDelayMs,
  isBlocked
} = require('../utils/authAttemptStore')

module.exports = async (req, res, next) => {
  const key = buildKey(req, req.body?.email)
  const state = getAttemptState(key)

  if (isBlocked(state)) {
    return res.status(429).json({ message: 'Too many failed attempts. Try again after 15 minutes.' })
  }

  const delayMs = getDelayMs(state.failedCount)
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs))
  }

  req.authAttemptKey = key
  next()
}