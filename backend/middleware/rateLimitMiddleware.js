const rateLimit = require('express-rate-limit')

const standardOptions = {
  standardHeaders: true,
  legacyHeaders: false
}

const authLimiter = rateLimit({
  ...standardOptions,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many authentication attempts. Please try again later.' }
})

const apiLimiter = rateLimit({
  ...standardOptions,
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: { message: 'Too many API requests. Please slow down.' }
})

const uploadLimiter = rateLimit({
  ...standardOptions,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many uploads. Please wait before trying again.' }
})

module.exports = {
  apiLimiter,
  authLimiter,
  uploadLimiter
}
