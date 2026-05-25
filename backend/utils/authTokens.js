const jwt = require('jsonwebtoken')

const ACCESS_TOKEN_TTL = '15m'
const REFRESH_TOKEN_TTL = '7d'

const getJwtSecret = () => process.env.JWT_SECRET || 'smart-placement-secret'
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || `${getJwtSecret()}-refresh`

const signAccessToken = (payload) =>
  jwt.sign(payload, getJwtSecret(), {
    expiresIn: ACCESS_TOKEN_TTL
  })

const signRefreshToken = (payload) =>
  jwt.sign(payload, getRefreshSecret(), {
    expiresIn: REFRESH_TOKEN_TTL
  })

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  path: '/'
})

const setAccessCookie = (res, token) => {
  res.cookie('accessToken', token, {
    ...baseCookieOptions(),
    maxAge: 15 * 60 * 1000
  })
}

const setRefreshCookie = (res, token) => {
  res.cookie('refreshToken', token, {
    ...baseCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000
  })
}

const setSessionHintCookie = (res) => {
  res.cookie('sessionPresent', 'true', {
    ...baseCookieOptions(),
    httpOnly: false,
    maxAge: 7 * 24 * 60 * 60 * 1000
  })
}

const clearAuthCookies = (res) => {
  res.clearCookie('accessToken', baseCookieOptions())
  res.clearCookie('refreshToken', baseCookieOptions())
  res.clearCookie('sessionPresent', { ...baseCookieOptions(), httpOnly: false })
}

const setAuthCookies = (res, accessToken, refreshToken) => {
  setAccessCookie(res, accessToken)
  setRefreshCookie(res, refreshToken)
  setSessionHintCookie(res)
}

module.exports = {
  clearAuthCookies,
  getRefreshSecret,
  setAccessCookie,
  setAuthCookies,
  setSessionHintCookie,
  setRefreshCookie,
  signAccessToken,
  signRefreshToken,
  getJwtSecret
}
