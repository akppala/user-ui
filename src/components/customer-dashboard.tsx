import { useEffect, useState } from 'react'
import { getAccessToken } from '../auth/token'
import { ErrorMessage } from './error-message'
import { CustomerDashboardSummary } from './customer-dashboard-summary'
import { fetchAllCustomers, type DashboardCustomer } from './customer-dashboard-data'
import { ReportingHierarchy } from './reporting-hierarchy'

export function CustomerDashboard({ onOpenCustomers }: { onOpenCustomers: () => void }) {
  const [customers, setCustomers] = useState<DashboardCustomer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const apiUrl = import.meta.env.VITE_API_URL?.trim() || 'http://localhost:8080'

  useEffect(() => {
    const controller = new AbortController()
    let mounted = true

    fetchAllCustomers(apiUrl, getAccessToken(), controller.signal)
      .then((records) => {
        if (mounted) setCustomers(records)
      })
      .catch((reason: unknown) => {
        if (!mounted || (reason instanceof DOMException && reason.name === 'AbortError')) return
        setError(reason instanceof Error ? reason.message : 'Could not load the customer dashboard.')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
      controller.abort()
    }
  }, [apiUrl])

  return (
    <section className="customer-dashboard" aria-labelledby="overview-title">
      <div className="dashboard-topline">
        <div className="overview-breadcrumb">Workspace <span>/</span> Overview</div>
        <button className="overview-link" type="button" onClick={onOpenCustomers}>
          Open customer directory <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="overview-eyebrow">CUSTOMER WORKSPACE</p>
      <h1 id="overview-title">Customer overview</h1>
      <p className="overview-description">Customer accounts organized through their reporting structure.</p>

      {loading ? (
        <div className="dashboard-loading" role="status">Loading customer reporting data...</div>
      ) : error ? (
        <ErrorMessage message={error} onDismiss={() => setError('')} />
      ) : (
        <>
          <CustomerDashboardSummary customers={customers} />
          <ReportingHierarchy customers={customers} />
        </>
      )}
    </section>
  )
}
