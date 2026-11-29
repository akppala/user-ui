import './App.css'
import Headers from './components/header'
import { Footer } from './components/footer'
import { Table } from './components/table'
import LoginPage from './auth/LoginPage'
import { useAuth } from './auth/AuthProvider'

function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return <main className="auth-loading" role="status">Verifying your Google sign-in...</main>
  }

  if (!user) return <LoginPage />

  return (
    <main className="app">
      <Headers />
       <div className="container">
       <Table />
       </div>
      <Footer />
    </main>
  )
}

export default App
