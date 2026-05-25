let ioInstance = null

const setSocketServer = (io) => {
  ioInstance = io
}

const emitNotification = (notification) => {
  if (!ioInstance) {
    return
  }

  ioInstance.emit('notification:new', {
    id: notification?.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    audience: notification?.audience || 'all',
    type: notification?.type || 'info',
    title: notification?.title || 'Update',
    message: notification?.message || '',
    meta: notification?.meta || {},
    createdAt: notification?.createdAt || new Date().toISOString()
  })
}

module.exports = {
  emitNotification,
  setSocketServer
}