import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CustomerDashboard } from './customer-dashboard'
import type { DashboardCustomer } from './customer-dashboard-data'

const customers: DashboardCustomer[] = [
  { id: 1, name: 'Alex Doe', email: 'alex@example.com', phone: '4155551111', company: 'Acme', accountManager: 'Jordan Lee', status: 'active' },
  { id: 2, name: 'Casey Doe', email: 'casey@example.com', phone: '4155552222', company: 'Acme', accountManager: 'Jordan Lee', status: 'prospect' },
  { id: 3, name: 'Riley Doe', email: 'riley@example.com', phone: '4155553333', company: 'Northwind', accountManager: 'Morgan Smith', status: 'churned' },
]

function response(content: DashboardCustomer[], success = true) {
  return {
    ok: success,
    status: success ? 200 : 500,
    json: async () => ({ success, message: 'Dashboard could not load', data: { content, totalPages: 1 } }),
  }
}

describe('CustomerDashboard', () => {
  it('loads customer data, status metrics, and manager/company hierarchy', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(customers)))
    const onOpenCustomers = vi.fn()
    render(<CustomerDashboard onOpenCustomers={onOpenCustomers} />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading customer reporting data')
    expect(await screen.findByText('Reporting hierarchy')).toBeInTheDocument()
    expect(screen.getByText('Total customers').parentElement).toHaveTextContent('3')
    expect(screen.getByText('Active').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Prospects').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Churned').parentElement).toHaveTextContent('1')
    expect(screen.getByText('Reporting managers').parentElement).toHaveTextContent('2')
    expect(screen.getByText('Jordan Lee')).toBeInTheDocument()
    expect(screen.getByText('Acme')).toBeInTheDocument()
    expect(screen.getByText('Alex Doe')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Open customer directory' }))
    expect(onOpenCustomers).toHaveBeenCalledOnce()
  })

  it('shows and dismisses a customer loading error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response([], false)))
    render(<CustomerDashboard onOpenCustomers={vi.fn()} />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Dashboard could not load')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss error' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })

  it('renders the empty hierarchy when there are no customers', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response([])))
    render(<CustomerDashboard onOpenCustomers={vi.fn()} />)

    expect(await screen.findByText('No customer reporting relationships found.')).toBeInTheDocument()
    expect(screen.getByText('Total customers').parentElement).toHaveTextContent('0')
  })
})
