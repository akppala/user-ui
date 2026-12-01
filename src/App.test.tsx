import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { useAuth } from './auth/auth-provider'

vi.mock('./auth/auth-provider', () => ({ useAuth: vi.fn() }))
vi.mock('./auth/login-page', () => ({ default: () => <div>Login screen</div> }))
vi.mock('./components/header', () => ({ default: () => <header>Workspace header</header> }))
vi.mock('./components/footer', () => ({ Footer: () => <footer>Workspace footer</footer> }))
vi.mock('./components/table', () => ({
  Table: () => <div>Customer table</div>,
}))
vi.mock('./components/customer-dashboard', () => ({
  CustomerDashboard: ({ onOpenCustomers }: { onOpenCustomers: () => void }) => (
    <div>
      <h1>Customer overview</h1>
      <button type="button" onClick={onOpenCustomers}>Open customer directory</button>
    </div>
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

  it('navigates between Overview and Customers and opens the customer directory from Overview', () => {
    mockedUseAuth.mockReturnValue({ user, loading: false, error: '', signIn: vi.fn(), signOut: vi.fn() })
    render(<App />)

    expect(screen.getByText('Workspace header')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Overview/ }))
    expect(screen.getByRole('heading', { name: 'Customer overview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open customer directory' }))
    expect(screen.getByText('Customer table')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Customers' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Workspace footer')
  })
})
