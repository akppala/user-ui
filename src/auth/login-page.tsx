import { useEffect, useRef, useState } from 'react'
import { useAuth } from './auth-provider'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? ''
const googleScriptUrl = 'https://accounts.google.com/gsi/client'

type GoogleCredentialResponse = { credential?: string }
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string
        callback: (response: GoogleCredentialResponse) => void
      }) => void
      renderButton: (element: HTMLElement, options: Record<string, string>) => void
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentity
  }
}

export default function LoginPage() {
  const buttonRef = useRef<HTMLDivElement>(null)
  const [scriptError, setScriptError] = useState('')
  const { signIn, loading, error } = useAuth()

  useEffect(() => {
    if (!googleClientId) return
    let active = true

    function renderGoogleButton() {
      if (!active || !window.google || !buttonRef.current) return
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (response.credential) void signIn(response.credential)
          else setScriptError('Google did not return a sign-in credential. Please try again.')
        },
      })
      buttonRef.current.replaceChildren()
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        width: '280',
      })
    }

    let script = document.querySelector<HTMLScriptElement>(`script[src="${googleScriptUrl}"]`)
    if (window.google) {
      renderGoogleButton()
    } else {
      if (!script) {
        script = document.createElement('script')
        script.src = googleScriptUrl
        script.async = true
        script.defer = true
        document.head.appendChild(script)
      }
      script.addEventListener('load', renderGoogleButton)
      script.addEventListener('error', () => setScriptError('Google sign-in could not load. Check your connection and try again.'))
    }

    return () => {
      active = false
      script?.removeEventListener('load', renderGoogleButton)
    }
  }, [signIn])

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-mark">A</div>
        <p className="login-eyebrow">CUSTOMER WORKSPACE</p>
        <h1 id="login-title">Sign in</h1>
        <p className="login-description">Use your Google account to continue.</p>
        {!googleClientId ? (
          <div className="login-error" role="alert">
            Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID and restart the app.
          </div>
        ) : (
          <div className="google-login-button" ref={buttonRef} />
        )}
        {(error || scriptError) && <p className="login-error" role="alert">{error || scriptError}</p>}
        {loading && googleClientId && <p className="login-status" role="status">Verifying Google account...</p>}
      </section>
    </main>
  )
}
