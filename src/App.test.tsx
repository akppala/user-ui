import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { useAuth } from './auth/auth-provider'

vi.mock('./auth/auth-provider', () => ({ useAuth: vi.fn() }))
vi.mock('./auth/login-page', () => ({ default: () => <div>Login screen</div> }))
vi.mock('./components/header', () => ({ default: () => <header>Workspace header</header> }))
vi.mock('./components/footer', () => ({ Footer: () => <footer>Workspace footer</footer> }))
vi.mock('./components/table', () => ({
  Table: ({ onTotalItemsChange }: { onTotalItemsChange: (total: number) => void }) => (
    <button type="button" onClick={() => onTotalItemsChange(12)}>Load customer total</button>
  ),
}))

const mockedUseAuth = vi.mocked(useAuth)

const user = {
  subject: 'google-subject',
  name: 'Riley Doe',
  email: 'riley@example.com',
  picture: null,
  active: true,
  roles: [],
  privileges: [],
}

describe('App workspace', () => {
  beforeEach(() => {
    mockedUseAuth.mockReset()
  })

  it('shows the authentication loading state', () => {
    mockedUseAuth.mockReturnValue({ user: null, loading: true, error: '', signIn: vi.fn(), signOut: vi.fn() })
    render(<App />)
    expect(screen.getByRole('status')).toHaveTextContent('Verifying your Google sign-in')
  })

  it('shows the login page for signed-out users', () => {
    mockedUseAuth.mockReturnValue({ user: null, loading: false, error: '', signIn: vi.fn(), signOut: vi.fn() })
    render(<App />)
    expect(screen.getByText('Login screen')).toBeInTheDocument()
  })

  it('navigates between Overview and Customers and displays the customer total', () => {
    mockedUseAuth.mockReturnValue({ user, loading: false, error: '', signIn: vi.fn(), signOut: vi.fn() })
    render(<App />)

    expect(screen.getByText('Workspace header')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Overview/ }))
    expect(screen.getByRole('heading', { name: 'Overview' })).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Customers/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Load customer total' }))
    fireEvent.click(screen.getByRole('button', { name: /Overview/ }))
    expect(screen.getByText('12')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Open customer directory/ }))
    expect(screen.getByRole('button', { name: 'Load customer total' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Workspace footer')
  })
})
