import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Header from './header'
import { useAuth } from '../auth/auth-provider'

vi.mock('../auth/auth-provider', () => ({ useAuth: vi.fn() }))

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

describe('Header account menu', () => {
  const signOut = vi.fn()

  beforeEach(() => {
    signOut.mockReset()
    mockedUseAuth.mockReturnValue({ user, loading: false, error: '', signIn: vi.fn(), signOut })
  })

  it('opens the account menu and displays user details', () => {
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: 'Account menu for Riley Doe' }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getByText('riley@example.com')).toBeInTheDocument()
  })

  it('opens and closes the profile view with Escape', () => {
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: 'Account menu for Riley Doe' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'View profile' }))
    expect(screen.getByText('Profile')).toBeInTheDocument()
    expect(screen.getByText('ID: google-subject')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back to account menu' }))
    expect(screen.getByRole('menuitem', { name: 'View profile' })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes on outside click and signs the user out', () => {
    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: 'Account menu for Riley Doe' }))
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Account menu for Riley Doe' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
  })
})
