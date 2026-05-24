import { createContext, useContext, useEffect, useState } from 'react'
import API from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restoreSession = async () => {
      const hasSessionHint = typeof document !== 'undefined' && document.cookie.includes('sessionPresent=true')

      if (!hasSessionHint) {
        setLoading(false)
        return
      }

      try {
        const response = await API.get('/auth/me')
        setUser(response.data)
        localStorage.setItem('user', JSON.stringify(response.data))
      } catch (error) {
        localStorage.removeItem('user')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [])

  const login = (payload) => {
    const nextUser = payload?.user || payload
    setUser(nextUser)
    localStorage.setItem('user', JSON.stringify(nextUser))
  }

  const logout = async () => {
    try {
      await API.post('/auth/logout')
    } catch (error) {
      // Ignore network errors here and still clear local state.
    }
    localStorage.removeItem('user')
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