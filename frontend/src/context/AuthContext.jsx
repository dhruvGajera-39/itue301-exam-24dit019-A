import { createContext, useContext, useMemo, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const role = user?.role ?? null

  async function login(credentials) {
    const response = await api.post('/auth/login', credentials)
    const { token: newToken, user: loggedInUser } = response.data
    setToken(newToken)
    setUser(loggedInUser)
    return loggedInUser
  }

  function logout() {
    setUser(null)
    setToken(null)
  }

  const value = useMemo(() => ({ user, token, role, login, logout }), [user, token, role])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
