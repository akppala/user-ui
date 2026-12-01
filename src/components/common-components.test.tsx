import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CustomerManager from './customer-modal'
import { ErrorMessage } from './error-message'
import { Footer } from './footer'
import { Tab } from './tab'
import { Tabs } from './tabs'

describe('shared components', () => {
  it('renders an error title and message and calls dismiss', () => {
    const onDismiss = vi.fn()
    render(<ErrorMessage title="Validation failed" message="Name is required." onDismiss={onDismiss} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Validation failed')
    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss error' }))
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('renders the current year in the footer', () => {
    render(<Footer />)
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument()
  })

  it('renders Tab children', () => {
    render(<Tab>Tab contents</Tab>)
    expect(screen.getByText('Tab contents')).toBeInTheDocument()
  })

  it('switches tab panels when a tab title is selected', () => {
    render(
      <Tabs>
        <Tab title="First">First panel</Tab>
        <Tab title="Second">Second panel</Tab>
      </Tabs>,
    )

    expect(screen.getByText('First panel')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Second' }))
    expect(screen.getByText('Second panel')).toBeInTheDocument()
    expect(screen.queryByText('First panel')).not.toBeInTheDocument()
  })

  it('opens the standalone customer manager form and adds a customer', () => {
    render(<CustomerManager />)
    fireEvent.click(screen.getByRole('button', { name: '+ Add Customer' }))
    fireEvent.change(screen.getByPlaceholderText('Jane Doe'), { target: { value: 'Riley Doe' } })
    fireEvent.change(screen.getByPlaceholderText('jane@example.com'), { target: { value: 'riley@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('+1 (555) 000-0000'), { target: { value: '555-123-4567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save Customer' }))

    expect(screen.getByText('Riley Doe')).toBeInTheDocument()
    expect(screen.getByText(/riley@example.com \(555-123-4567\)/)).toBeInTheDocument()
  })
})
