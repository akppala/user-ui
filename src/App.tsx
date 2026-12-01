import { useState } from 'react'
import './App.css'
import Headers from './components/header'
import { Footer } from './components/footer'
import { Table } from './components/table'
import { CustomerDashboard } from './components/customer-dashboard'
import LoginPage from './auth/login-page'
import { useAuth } from './auth/auth-provider'

type WorkspacePage = 'overview' | 'customers'

function App() {
  const { user, loading } = useAuth()
  const [activePage, setActivePage] = useState<WorkspacePage>('customers')

  if (loading) {
    return <main className="auth-loading" role="status">Verifying your Google sign-in...</main>
  }

  if (!user) return <LoginPage />

  return (
    <div className="app">
      <Headers />
      <div className="workspace-shell">
        <aside className="workspace-sidebar">
          <p className="sidebar-caption">Workspace</p>
          <nav className="workspace-navigation" aria-label="Main navigation">
            <button
              type="button"
              className={`workspace-nav-item ${activePage === 'overview' ? 'active' : ''}`}
              aria-current={activePage === 'overview' ? 'page' : undefined}
              onClick={() => setActivePage('overview')}
            >
              <span aria-hidden="true">▦</span>
              Overview
            </button>
            <button
              type="button"
              className={`workspace-nav-item ${activePage === 'customers' ? 'active' : ''}`}
              aria-current={activePage === 'customers' ? 'page' : undefined}
              onClick={() => setActivePage('customers')}
            >
              <span aria-hidden="true">♙</span>
              Customers
            </button>
          </nav>
        </aside>
        <main className="workspace-content">
          {activePage === 'customers' ? (
            <Table />
          ) : (
            <CustomerDashboard onOpenCustomers={() => setActivePage('customers')} />
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}

export default App
