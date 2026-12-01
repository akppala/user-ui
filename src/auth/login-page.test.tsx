import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from './auth-provider'

vi.mock('./auth-provider', () => ({ useAuth: vi.fn() }))

const mockedUseAuth = vi.mocked(useAuth)

async function renderLoginPage() {
  const { default: LoginPage } = await import('./login-page')
  return render(<LoginPage />)
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-google-client-id')
    Object.defineProperty(window, 'google', { configurable: true, value: undefined })
    document.querySelectorAll('script[src="https://accounts.google.com/gsi/client"]').forEach((script) => script.remove())
    mockedUseAuth.mockReturnValue({
      user: null,
      loading: false,
      error: '',
      signIn: vi.fn(),
      signOut: vi.fn(),
    })
  })

  it('renders the workspace sign-in view and initializes the Google button', async () => {
    const renderButton = vi.fn()
    const initialize = vi.fn()
    Object.defineProperty(window, 'google', {
      configurable: true,
      value: { accounts: { id: { initialize, renderButton } } },
    })

    await renderLoginPage()

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    await waitFor(() => expect(initialize).toHaveBeenCalledWith(expect.objectContaining({ client_id: 'test-google-client-id' })))
    expect(renderButton).toHaveBeenCalledOnce()
  })

  it('passes the returned Google credential to signIn', async () => {
    const signIn = vi.fn().mockResolvedValue(undefined)
    const renderButton = vi.fn()
    let credentialCallback: ((response: { credential?: string }) => void) | undefined
    Object.defineProperty(window, 'google', {
      configurable: true,
      value: {
        accounts: {
          id: {
            initialize: vi.fn((options: { callback: (response: { credential?: string }) => void }) => {
              credentialCallback = options.callback
            }),
            renderButton,
          },
        },
      },
    })
    mockedUseAuth.mockReturnValue({ user: null, loading: false, error: '', signIn, signOut: vi.fn() })

    await renderLoginPage()
    await waitFor(() => expect(renderButton).toHaveBeenCalled())
    credentialCallback?.({ credential: 'google-id-token' })

    expect(signIn).toHaveBeenCalledWith('google-id-token')
  })

  it('shows an error when Google returns no credential', async () => {
    let credentialCallback: ((response: { credential?: string }) => void) | undefined
    Object.defineProperty(window, 'google', {
      configurable: true,
      value: {
        accounts: {
          id: {
            initialize: vi.fn((options: { callback: (response: { credential?: string }) => void }) => {
              credentialCallback = options.callback
            }),
            renderButton: vi.fn(),
          },
        },
      },
    })

    await renderLoginPage()
    await waitFor(() => expect(credentialCallback).toBeDefined())
    credentialCallback?.({})

    expect(await screen.findByRole('alert')).toHaveTextContent('Google did not return a sign-in credential')
  })

  it('shows configuration guidance when the client ID is missing', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '')
    await renderLoginPage()
    expect(screen.getByRole('alert')).toHaveTextContent('Google sign-in is not configured')
  })

  it('reports a Google script loading error', async () => {
    await renderLoginPage()
    const script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]')
    expect(script).not.toBeNull()
    fireEvent.error(script!)
    expect(await screen.findByRole('alert')).toHaveTextContent('Google sign-in could not load')
  })
})
