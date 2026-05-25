import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const API = axios.create({
  baseURL: API_URL || 'http://localhost:5000/api',
  withCredentials: true
})

API.interceptors.request.use((config) => {
  config.withCredentials = true

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')

    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {}
    const isAuthRoute = originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/register') || originalRequest.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true

      try {
        const refreshResponse = await axios.post(`${API.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true })

        if (typeof window !== 'undefined' && refreshResponse.data?.token) {
          const preferSessionStorage = !localStorage.getItem('token') && Boolean(sessionStorage.getItem('token'))

          if (preferSessionStorage) {
            sessionStorage.setItem('token', refreshResponse.data.token)
            localStorage.removeItem('token')
          } else {
            localStorage.setItem('token', refreshResponse.data.token)
            sessionStorage.removeItem('token')
          }
        }

        return API(originalRequest)
      } catch (refreshError) {
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default API