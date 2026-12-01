import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Search } from './search'

function renderSearch() {
  const props = {
    searchQuery: '',
    onSearchChange: vi.fn(),
    addCustomer: vi.fn(),
    clearSearch: vi.fn(),
    onDownload: vi.fn(),
  }
  render(<Search {...props} />)
  return props
}

describe('Search toolbar and add-customer form', () => {
  it('forwards search, clear, add, and download actions', () => {
    const props = renderSearch()
    fireEvent.change(screen.getByRole('textbox', { name: 'Search customers' }), { target: { value: 'Riley' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    fireEvent.click(screen.getByRole('button', { name: 'Download visible customers as Excel' }))
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))

    expect(props.onSearchChange).toHaveBeenCalledWith('Riley')
    expect(props.clearSearch).toHaveBeenCalledOnce()
    expect(props.onDownload).toHaveBeenCalledOnce()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('shows a common validation alert and blocks an invalid submission', () => {
    const props = renderSearch()
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.')
    expect(screen.getByRole('alert')).toHaveTextContent('Email is required.')
    expect(screen.getByRole('alert')).toHaveTextContent('Phone number is required.')
    expect(props.addCustomer).not.toHaveBeenCalled()
  })

  it('updates the shared validation summary when fields blur', () => {
    renderSearch()
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))
    fireEvent.blur(screen.getByLabelText(/Full Name/))
    fireEvent.blur(screen.getByLabelText(/Email Address/))
    fireEvent.blur(screen.getByLabelText(/Phone Number/))
    fireEvent.blur(screen.getByLabelText(/Manager/))
    fireEvent.blur(screen.getByLabelText(/Company/))
    fireEvent.change(screen.getByLabelText(/Last Contacted/), { target: { value: '2099-01-01' } })
    fireEvent.blur(screen.getByLabelText(/Last Contacted/))

    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.')
    expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.')
  })

  it('dismisses the common validation alert and closes the form on cancel', () => {
    renderSearch()
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss error' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('submits a valid customer record', () => {
    const props = renderSearch()
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Riley Doe' } })
    fireEvent.change(screen.getByLabelText(/Email Address/), { target: { value: 'riley@example.com' } })
    fireEvent.change(screen.getByLabelText(/Phone Number/), { target: { value: '+1 415 555 2671' } })
    fireEvent.change(screen.getByLabelText(/Manager/), { target: { value: 'Jordan Lee' } })
    fireEvent.change(screen.getByLabelText(/Company/), { target: { value: 'Acme' } })
    fireEvent.change(screen.getByLabelText(/Status/), { target: { value: 'prospect' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(props.addCustomer).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Riley Doe',
      email: 'riley@example.com',
      phone: '+1 415 555 2671',
      accountManager: 'Jordan Lee',
      company: 'Acme',
      status: 'prospect',
    }))
  })
})
