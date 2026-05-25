const attempts = new Map()

const WINDOW_MS = 15 * 60 * 1000
const LIMIT = 10

const normalizeEmail = (email = '') => String(email).trim().toLowerCase()

const buildKey = (req, email) => {
  const ip = req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown-ip'
  return `${ip}:${normalizeEmail(email) || 'unknown-email'}`
}

const getAttemptState = (key, now = Date.now()) => {
  const current = attempts.get(key)

  if (!current) {
    return { failedCount: 0, resetAt: now + WINDOW_MS }
  }

  if (current.resetAt <= now) {
    attempts.delete(key)
    return { failedCount: 0, resetAt: now + WINDOW_MS }
  }

  return current
}

const getDelayMs = (failedCount) => {
  if (failedCount >= 9) return 10 * 1000
  if (failedCount >= 7) return 5 * 1000
  if (failedCount >= 4) return 2 * 1000
  return 0
}

const recordFailure = (key, now = Date.now()) => {
  const current = getAttemptState(key, now)
  const nextState = {
    failedCount: current.failedCount + 1,
    resetAt: current.resetAt
  }

  attempts.set(key, nextState)
  return nextState
}

const resetAttempts = (key) => {
  attempts.delete(key)
}

const isBlocked = (state) => state.failedCount >= LIMIT

module.exports = {
  WINDOW_MS,
  LIMIT,
  buildKey,
  getAttemptState,
  getDelayMs,
  isBlocked,
  recordFailure,
  resetAttempts
}