import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { clearAccessToken, getAccessToken, saveAccessToken } from './token'

export interface AuthenticatedUser {
  subject: string
  name: string | null
  email: string | null
  picture: string | null
  active: boolean
  roles: string[]
  privileges: string[]
}

interface AuthContextValue {
  user: AuthenticatedUser | null
  loading: boolean
  error: string
  signIn: (credential: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function userApiUrl(): string {
  return (import.meta.env.VITE_USER_API_URL?.trim()
    || import.meta.env.VITE_API_URL?.trim()
    || 'http://localhost:8080')
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function currentUser(token: string): Promise<AuthenticatedUser> {
    const response = await fetch(`${userApiUrl()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) throw new Error('Your Google sign-in could not be verified.')
    let res = await response.json()
    return res.data
  }

  async function signIn(credential: string) {
    clearAccessToken()
    setLoading(true)
    setError('')
    try {
      /*const response = await fetch(`${userApiUrl()}/api/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      })
      if (!response.ok) {
        throw new Error('Google sign-in was rejected by the server.')
      }
      const result = await response.json() as AccessTokenResponse*/
      console.log('signIn called with credential:', credential)
      saveAccessToken(credential)
      setUser(await currentUser(credential))
    } catch (reason) {
      clearAccessToken()
      setUser(null)
      setError(reason instanceof Error ? reason.message : 'Google sign-in could not be verified.')
    } finally {
      setLoading(false)
    }
  }

  function signOut() {
    clearAccessToken()
    setUser(null)
    setError('')
  }

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      setLoading(false)
      return
    }
    currentUser(token)
      .then(setUser)
      .catch(() => {
        clearAccessToken()
        setUser(null)
        setError('Your Google sign-in has expired. Please sign in again.')
      })
      .finally(() => setLoading(false))
  }, [])

  const value = useMemo(
    () => ({ user, loading, error, signIn, signOut }),
    [user, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider.')
  return context
}
