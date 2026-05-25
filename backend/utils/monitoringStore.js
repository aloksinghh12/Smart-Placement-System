const MAX_ERRORS = 20

const connections = new Map()
const recentErrors = []

const registerConnection = (socketId, user) => {
  connections.set(socketId, {
    userId: user?.id || socketId,
    role: user?.role || 'guest',
    connectedAt: new Date().toISOString()
  })
}

const unregisterConnection = (socketId) => {
  connections.delete(socketId)
}

const getActiveUserCount = () => connections.size

const recordError = (entry) => {
  recentErrors.unshift({
    message: entry?.message || 'Unknown error',
    source: entry?.source || 'server',
    stack: entry?.stack || '',
    status: entry?.status || 500,
    createdAt: new Date().toISOString()
  })

  if (recentErrors.length > MAX_ERRORS) {
    recentErrors.length = MAX_ERRORS
  }
}

const getRecentErrors = () => recentErrors.slice(0, MAX_ERRORS)

module.exports = {
  getActiveUserCount,
  getRecentErrors,
  recordError,
  registerConnection,
  unregisterConnection
}