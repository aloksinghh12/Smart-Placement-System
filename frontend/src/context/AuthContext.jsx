import { createContext, useContext, useEffect, useState } from 'react'
import API from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  const syncAuthToken = (token, rememberMe = true) => {
    if (typeof window === 'undefined') {
      return
    }

    if (token) {
      if (rememberMe) {
        localStorage.setItem('token', token)
        sessionStorage.removeItem('token')
      } else {
        sessionStorage.setItem('token', token)
        localStorage.removeItem('token')
      }
      API.defaults.headers.common.Authorization = `Bearer ${token}`
      return
    }

    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    delete API.defaults.headers.common.Authorization
  }

  useEffect(() => {
    const restoreSession = async () => {
      const hasSessionHint = typeof document !== 'undefined' && document.cookie.includes('sessionPresent=true')
      const storedToken = typeof window !== 'undefined' ? (localStorage.getItem('token') || sessionStorage.getItem('token')) : ''

      if (!hasSessionHint && !storedToken) {
        setLoading(false)
        return
      }

      try {
        if (storedToken) {
          API.defaults.headers.common.Authorization = `Bearer ${storedToken}`
        }

        const response = await API.get('/auth/me')
        const nextUser = response.data?.user || response.data

        setUser(nextUser)
        localStorage.setItem('user', JSON.stringify(nextUser))
      } catch (error) {
        localStorage.removeItem('user')
        syncAuthToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  const login = (payload, rememberMe = true) => {
    const nextUser = payload?.user || payload
    const nextToken = payload?.token || payload?.accessToken || ''

    setUser(nextUser)
    localStorage.setItem('user', JSON.stringify(nextUser))
    syncAuthToken(nextToken, rememberMe)
  }

  const logout = async () => {
    try {
      await API.post('/auth/logout')
    } catch (error) {
      // Ignore network errors here and still clear local state.
    }
    localStorage.removeItem('user')
    syncAuthToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}