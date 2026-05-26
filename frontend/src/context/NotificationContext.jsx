import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

const getApiBase = () => import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? '/api' : 'http://localhost:5000/api')

const getSocketBase = () => getApiBase().replace(/\/api\/?$/, '')

const canSeeNotification = (notification, userRole) => {
  if (!notification?.audience || notification.audience === 'all') {
    return true
  }

  return notification.audience === userRole
}

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!user) {
      setNotifications([])
      setConnected(false)
      return undefined
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setConnected(false)
      return undefined
    }

    const socket = io(getSocketBase(), {
      withCredentials: true,
      auth: { token },
      transports: ['websocket', 'polling']
    })

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('notification:new', (notification) => {
      if (!canSeeNotification(notification, user.role)) {
        return
      }

      setNotifications((current) => [
        { ...notification, read: false },
        ...current
      ].slice(0, 8))
    })

    return () => {
      socket.disconnect()
    }
  }, [user?.id, user?.role])

  const unreadCount = notifications.filter((item) => !item.read).length

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      connected,
      clearNotifications: () => setNotifications([]),
      markAllRead: () => setNotifications((current) => current.map((item) => ({ ...item, read: true })))
    }),
    [connected, notifications, unreadCount]
  )

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)

  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider')
  }

  return context
}