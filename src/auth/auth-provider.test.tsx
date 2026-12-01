import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getAccessToken, saveAccessToken } from './token'
import { AuthProvider, useAuth } from './auth-provider'

const testUser = {
  subject: 'google-subject-1',
  name: 'Riley Doe',
  email: 'riley@example.com',
  picture: null,
  active: true,
  roles: ['customers.read'],
  privileges: ['customers.read'],
}

function AuthProbe() {
  const { user, loading, error, signIn, signOut } = useAuth()
  return (
    <div>
      <span>{loading ? 'loading' : 'ready'}</span>
      <span>{user?.name ?? 'signed out'}</span>
      {error && <div role="alert">{error}</div>}
      <button type="button" onClick={() => void signIn('google-id-token')}>Sign in</button>
      <button type="button" onClick={signOut}>Sign out</button>
    </div>
  )
}

function renderAuthProbe() {
  return render(<AuthProvider><AuthProbe /></AuthProvider>)
}

describe('AuthProvider', () => {
  it('finishes initial loading without a saved token', async () => {
    renderAuthProbe()
    await waitFor(() => expect(screen.getByText('ready')).toBeInTheDocument())
    expect(screen.getByText('signed out')).toBeInTheDocument()
  })

  it('restores a user from a saved token', async () => {
    saveAccessToken('saved-token')
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: testUser }),
    })
    vi.stubGlobal('fetch', fetchMock)

    renderAuthProbe()

    expect(await screen.findByText('Riley Doe')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/me$/),
      { headers: { Authorization: 'Bearer saved-token' } },
    )
  })

  it('stores the Google credential and loads the verified user on sign-in', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: testUser }),
    })
    vi.stubGlobal('fetch', fetchMock)
    renderAuthProbe()

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Riley Doe')).toBeInTheDocument()
    expect(getAccessToken()).toBe('google-id-token')
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/auth\/me$/),
      { headers: { Authorization: 'Bearer google-id-token' } },
    )
  })

  it('clears the token and shows an error when the server rejects sign-in', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false })
    vi.stubGlobal('fetch', fetchMock)
    renderAuthProbe()

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be verified')
    expect(getAccessToken()).toBeNull()
    expect(screen.getByText('signed out')).toBeInTheDocument()
  })

  it('clears an expired saved session and reports that it expired', async () => {
    saveAccessToken('expired-token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))
    renderAuthProbe()

    expect(await screen.findByRole('alert')).toHaveTextContent('sign-in has expired')
    expect(getAccessToken()).toBeNull()
  })

  it('signs out and clears the saved token', async () => {
    saveAccessToken('saved-token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: testUser }) }))
    renderAuthProbe()
    expect(await screen.findByText('Riley Doe')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(screen.getByText('signed out')).toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
  })
})
