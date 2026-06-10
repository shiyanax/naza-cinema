import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'

const GENRES = [
  { label: 'All', id: '' },
  { label: 'Action', id: '28' },
  { label: 'Horror', id: '27' },
  { label: 'Comedy', id: '35' },
  { label: 'Romance', id: '10749' },
  { label: 'Animation', id: '16' },
  { label: 'Thriller', id: '53' },
  { label: 'Sci-Fi', id: '878' },
]

const Navbar = ({ selectedGenre, setSelectedGenre }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false)
  const [demoUser, setDemoUser] = useState(() => localStorage.getItem('demoUser') || '')

  const handleGenreSelect = (genreId) => {
    setSelectedGenre(genreId)
    setIsMenuOpen(false)
  }

  const openAccessModal = () => {
    setIsMenuOpen(false)
    setIsAccessModalOpen(true)
  }

  const handleLogout = () => {
    localStorage.removeItem('demoUser')
    setDemoUser('')
    setIsMenuOpen(false)
  }

  return (
    <nav className="app-navbar">
      <div className="app-navbar-content">
        <div className="app-nav-brand">
          <img src="/logo.svg" alt="naxaa-cenema" className="app-nav-logo" />
        </div>

        <div className="app-nav-desktop-genres">
          {GENRES.map((genre) => (
            <button
              key={genre.label}
              type="button"
              className={`app-nav-genre ${selectedGenre === genre.id ? 'active' : ''}`}
              onClick={() => setSelectedGenre(genre.id)}
            >
              {genre.label}
            </button>
          ))}
        </div>

        <div className="app-nav-auth-desktop">
          {demoUser ? (
            <>
              <span className="nav-user">Hi, {demoUser}</span>
              <button type="button" className="auth-btn auth-login" onClick={handleLogout}>
                <LogOut size={16} strokeWidth={2} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="auth-btn auth-login">
                Login
              </Link>
              <button type="button" className="auth-btn auth-signup" onClick={openAccessModal}>
                Sign Up
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className={`app-nav-hamburger ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label="Open navigation menu"
          aria-expanded={isMenuOpen}
        >
          <Menu size={22} strokeWidth={2.2} />
        </button>
      </div>

      <div
        className={`app-nav-overlay ${isMenuOpen ? 'open' : ''}`}
        onClick={() => setIsMenuOpen(false)}
        role="button"
        tabIndex={-1}
      />

      <aside
        className={`app-nav-drawer ${isMenuOpen ? 'open' : ''}`}
        aria-hidden={!isMenuOpen}
      >
        <div className="app-nav-drawer-inner">
          <div className="app-nav-drawer-head">
            <button
              type="button"
              className="app-nav-close"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={20} strokeWidth={2.2} />
            </button>
          </div>

          <div className="app-nav-mobile-genres">
            <p className="app-nav-mobile-section-title">Genres</p>

            {GENRES.map((genre) => (
              <button
                key={`mobile-${genre.label}`}
                type="button"
                className={`app-nav-genre ${selectedGenre === genre.id ? 'active' : ''}`}
                onClick={() => handleGenreSelect(genre.id)}
              >
                {genre.label}
              </button>
            ))}
          </div>

          <div className="app-nav-auth-mobile">
            <p className="app-nav-mobile-section-title">Account</p>

            {demoUser ? (
              <>
                <span className="nav-user mobile-user">Hi, {demoUser}</span>
                <button type="button" className="auth-btn auth-login" onClick={handleLogout}>
                  <LogOut size={16} strokeWidth={2} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="auth-btn auth-login" onClick={() => setIsMenuOpen(false)}>
                  Login
                </Link>
                <button type="button" className="auth-btn auth-signup" onClick={openAccessModal}>
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {isAccessModalOpen && (
        <div className="access-modal-overlay" onClick={() => setIsAccessModalOpen(false)}>
          <div className="access-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="access-modal-close"
              onClick={() => setIsAccessModalOpen(false)}
              aria-label="Close account access modal"
            >
              <X size={20} strokeWidth={2.2} />
            </button>

            <h2>Account Access</h2>
            <p>
              At this time, new account creation has been suspended due to high traffic. Please contact Naza directly to request access to watch premium movies from this site.
            </p>
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
