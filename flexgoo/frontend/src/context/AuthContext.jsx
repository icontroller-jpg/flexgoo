import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, session } from '../api/client.js'

const AuthContext = createContext(null)
const INTENT = 'flexgoo_intent' // what this device chose on the welcome screen

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => session.user)
  const [intent, setIntentState] = useState(() => localStorage.getItem(INTENT))

  // client.js fires this when a login can no longer be refreshed
  useEffect(() => {
    const out = () => setUser(null)
    window.addEventListener('flexgoo:logout', out)
    return () => window.removeEventListener('flexgoo:logout', out)
  }, [])

  const setIntent = useCallback((value) => {
    localStorage.setItem(INTENT, value)
    setIntentState(value)
  }, [])

  // Staff: username + password
  async function login(username, password) {
    const data = await api.post('/auth/login/', { username, password }, { auth: false })
    session.set(data)
    setUser(data.user)
    return data.user
  }

  // Everyone else: Google. The server decides the role for new accounts.
  async function googleLogin(credential, chosen) {
    const data = await api.post('auth/google/', { credential, intent: chosen }, { auth: false })

    session.set(data)
    setUser(data.user)
    setIntent(data.user.role === 'rider' ? 'rider' : 'customer')
    return data.user
  }

  // Re-reads the account from the server (used while a rider waits for approval)
  const refreshUser = useCallback(async () => {
    const fresh = await api.get('/api/auth/me/')
    session.setUser(fresh)
    setUser(fresh)
    return fresh
  }, [])

  function logout() {
    session.clear()
    setUser(null)
    window.google?.accounts?.id?.disableAutoSelect()
  }

  return (
    <AuthContext.Provider value={{ user, intent, setIntent, login, googleLogin, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)