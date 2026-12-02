import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/auth-provider'

export default function Header() {
    const { user, signOut } = useAuth()
    const [menuOpen, setMenuOpen] = useState(false)
    const [profileOpen, setProfileOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const name = user?.name?.trim() || user?.email || 'Google account'

    useEffect(() => {
        function closeMenu(event: PointerEvent) {
            if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
                setMenuOpen(false)
                setProfileOpen(false)
            }
        }

        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMenuOpen(false)
                setProfileOpen(false)
            }
        }

        document.addEventListener('pointerdown', closeMenu)
        document.addEventListener('keydown', closeOnEscape)
        return () => {
            document.removeEventListener('pointerdown', closeMenu)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [])

    return (
        <header className="header">
            <img src="logo.svg" alt="Logo" className="logo" width="28" height="28" />
            <h2 className="text-xl font-bold" style={{ margin: 0 }}>Customer Portal</h2>

            <div className="account-menu" ref={menuRef}>
                <button
                    className="account-menu-trigger"
                    type="button"
                    aria-label={`Account menu for ${name}`}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    onClick={() => {
                        setMenuOpen((open) => !open)
                        setProfileOpen(false)
                    }}
                >
                    {user?.picture
                        ? <img src={user.picture} alt="" referrerPolicy="no-referrer" />
                        : <span className="account-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span>}
                </button>

                {menuOpen && (
                    <div className="account-popover" role="menu" aria-label="Account options">
                        {!profileOpen ? (
                            <>
                                <div className="account-summary">
                                    {user?.picture
                                        ? <img src={user.picture} alt="" referrerPolicy="no-referrer" />
                                        : <span className="account-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span>}
                                    <div>
                                        <strong>{name}</strong>
                                        <small>{user?.email || 'Google account'}</small>
                                    </div>
                                </div>
                                <button type="button" role="menuitem" onClick={() => setProfileOpen(true)}>
                                    View profile
                                </button>
                                <button
                                    className="account-signout"
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setMenuOpen(false)
                                        signOut()
                                    }}
                                >
                                    Sign out
                                </button>
                            </>
                        ) : (
                            <>
                                <div className="profile-heading">
                                    <button
                                        type="button"
                                        aria-label="Back to account menu"
                                        onClick={() => setProfileOpen(false)}
                                    >
                                        ‹
                                    </button>
                                    <strong>Profile</strong>
                                </div>
                                <div className="profile-details">
                                    {user?.picture
                                        ? <img src={user.picture} alt="" referrerPolicy="no-referrer" />
                                        : <span className="account-avatar-fallback profile-avatar">{name.slice(0, 1).toUpperCase()}</span>}
                                    <strong>{name}</strong>
                                    <small>{user?.email || 'Google account'}</small>
                                    {user?.subject && <small className="profile-subject">ID: {user.subject}</small>}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}