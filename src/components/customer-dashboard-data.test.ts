import { describe, expect, it, vi } from 'vitest'
import { buildReportingHierarchy, fetchAllCustomers, type DashboardCustomer } from './customer-dashboard-data'

const customers: DashboardCustomer[] = [
  { id: 2, name: 'Casey', email: 'casey@example.com', phone: '4155551111', company: 'Northwind', accountManager: 'Jordan Lee', status: 'prospect' },
  { id: 1, name: 'Alex', email: 'alex@example.com', phone: '4155552222', company: 'Acme', accountManager: 'Jordan Lee', status: 'active' },
  { id: 3, name: 'Riley', email: 'riley@example.com', phone: '4155553333', company: 'Acme', accountManager: 'Morgan Smith', status: 'churned' },
]

function pageResponse(content: DashboardCustomer[], totalPages: number, success = true, message?: string) {
  return {
    ok: success,
    status: success ? 200 : 503,
    json: async () => ({ success, message, data: { content, totalPages } }),
  }
}

describe('customer dashboard data', () => {
  it('fetches all pages with bearer auth and a backend-supported page size', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(pageResponse(customers.slice(0, 2), 2))
      .mockResolvedValueOnce(pageResponse(customers.slice(2), 2))
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchAllCustomers('http://localhost:8080', 'test-token')

    expect(result).toHaveLength(3)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'http://localhost:8080/api/customers?page=0&size=100&sort=id%2Casc',
      { headers: { Authorization: 'Bearer test-token' }, signal: undefined },
    )
    expect(fetchMock.mock.calls[1][0]).toContain('page=1')
  })

  it('supports an unauthenticated request when no token is available', async () => {
    const fetchMock = vi.fn().mockResolvedValue(pageResponse(customers, 1))
    vi.stubGlobal('fetch', fetchMock)

    await fetchAllCustomers('http://localhost:8080', null)

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { headers: {}, signal: undefined })
  })

  it('uses the API error message when a page request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(pageResponse([], 0, false, 'Customer API unavailable')))
    await expect(fetchAllCustomers('http://localhost:8080', null)).rejects.toThrow('Customer API unavailable')
  })

  it('rejects malformed page responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true, data: {} }) }))
    await expect(fetchAllCustomers('http://localhost:8080', null)).rejects.toThrow('invalid page response')
  })

  it('groups and sorts customers by manager, company, and name', () => {
    const groups = buildReportingHierarchy(customers)

    expect(groups.map((group) => group.name)).toEqual(['Jordan Lee', 'Morgan Smith'])
    expect(groups[0].customerCount).toBe(2)
    expect(groups[0].companies.map((company) => company.name)).toEqual(['Acme', 'Northwind'])
    expect(groups[0].companies[0].customers[0].name).toBe('Alex')
  })

  it('places records with missing manager/company values in fallback groups', () => {
    const groups = buildReportingHierarchy([{
      ...customers[0],
      accountManager: ' ',
      company: '',
    }])

    expect(groups[0].name).toBe('Unassigned manager')
    expect(groups[0].companies[0].name).toBe('Unassigned company')
  })

  it('returns an empty hierarchy for an empty customer list', () => {
    expect(buildReportingHierarchy([])).toEqual([])
  })
})
