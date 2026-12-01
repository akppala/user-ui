import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'
import { Table } from './table'

vi.mock('xlsx', () => ({
  utils: {
    aoa_to_sheet: vi.fn((rows: unknown[][]) => ({ rows })),
    book_new: vi.fn(() => ({ sheets: [] as unknown[] })),
    book_append_sheet: vi.fn((workbook: { sheets: unknown[] }, sheet: unknown, name: string) => {
      workbook.sheets.push({ name, sheet })
    }),
  },
  writeFile: vi.fn(),
}))

const customer = {
  id: 1,
  name: 'Riley Doe',
  email: 'riley@example.com',
  phone: '+1 415 555 2671',
  company: 'Acme',
  accountManager: 'Jordan Lee',
  status: 'active',
  lastContacted: '2024-01-15',
}

function pageResponse(content = [customer]) {
  return {
    ok: true,
    json: async () => ({
      success: true,
      data: { totalPages: 1, totalElements: content.length, content },
    }),
  }
}

function mutationResponse(data: unknown = customer) {
  return { ok: true, json: async () => ({ success: true, data }) }
}

function makeFetchMock() {
  return vi.fn().mockImplementation(() => Promise.resolve(pageResponse()))
}

describe('Table', () => {
  let fetchMock: ReturnType<typeof makeFetchMock>

  beforeEach(() => {
    sessionStorage.setItem('user-ui-access-token', 'test-token')
    fetchMock = makeFetchMock()
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('confirm', vi.fn(() => true))
  })

  it('loads one server page and reports the total customer count', async () => {
    const onTotalItemsChange = vi.fn()
    render(<Table onTotalItemsChange={onTotalItemsChange} />)

    expect(await screen.findByText('Riley Doe')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/customers?page=0&size=25&sort=id%2Casc'),
      expect.objectContaining({ headers: { Authorization: 'Bearer test-token' } }),
    )
    expect(onTotalItemsChange).toHaveBeenCalledWith(1)
  })

  it('blocks saving an inline edit with invalid required fields', async () => {
    render(<Table />)
    await screen.findByText('Riley Doe')
    fireEvent.click(screen.getByTitle('Edit'))
    fireEvent.change(screen.getByDisplayValue('Riley Doe'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Name is required.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('saves an edited customer and updates the displayed row', async () => {
    fetchMock.mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'PUT') return Promise.resolve(mutationResponse({ ...customer, name: 'Riley Updated' }))
      return Promise.resolve(pageResponse())
    })
    render(<Table />)
    await screen.findByText('Riley Doe')
    fireEvent.click(screen.getByTitle('Edit'))
    fireEvent.change(screen.getByDisplayValue('Riley Doe'), { target: { value: 'Riley Updated' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Riley Updated')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/customers/1',
      expect.objectContaining({ method: 'PUT' }),
    )
  })

  it('posts a new customer from the add form and reloads the table', async () => {
    fetchMock.mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'POST') return Promise.resolve(mutationResponse({ ...customer, id: 2 }))
      return Promise.resolve(pageResponse())
    })
    render(<Table />)
    await screen.findByText('Riley Doe')
    fireEvent.click(screen.getByRole('button', { name: 'Add customer' }))
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Casey Smith' } })
    fireEvent.change(screen.getByLabelText(/Email Address/), { target: { value: 'casey@example.com' } })
    fireEvent.change(screen.getByLabelText(/Phone Number/), { target: { value: '415 555 2671' } })
    fireEvent.change(screen.getByLabelText(/Manager/), { target: { value: 'Jordan Lee' } })
    fireEvent.change(screen.getByLabelText(/Company/), { target: { value: 'Acme' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/customers',
      expect.objectContaining({ method: 'POST' }),
    ))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
  })

  it('deletes a customer and reloads the current page', async () => {
    render(<Table />)
    await screen.findByText('Riley Doe')
    fireEvent.click(screen.getByTitle('Delete'))

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/customers/1',
      expect.objectContaining({ method: 'DELETE' }),
    )
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })

  it('exports only the rows currently loaded in the table', async () => {
    render(<Table />)
    await screen.findByText('Riley Doe')
    fireEvent.click(screen.getByRole('button', { name: 'Download visible customers as Excel' }))

    await waitFor(() => expect(XLSX.writeFile).toHaveBeenCalledWith(
      expect.any(Object),
      expect.stringMatching(/^customers-\d{4}-\d{2}-\d{2}\.xlsx$/),
    ))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [headers, ...rows] = vi.mocked(XLSX.utils.aoa_to_sheet).mock.calls.at(-1)?.[0] ?? []
    expect(headers).toContain('Name')
    expect(rows).toEqual([[1, 'Riley Doe', 'riley@example.com', '+1 415 555 2671', 'Acme', 'Jordan Lee', 'active', '2024-01-15']])
  })
})
