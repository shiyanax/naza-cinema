import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, LogIn } from 'lucide-react'

const LoginPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!username.trim() || !password.trim()) {
      setError('Enter a username and password to continue.')
      return
    }

    localStorage.setItem('demoUser', username.trim())
    navigate(searchParams.get('redirect') || '/')
  }

  return (
    <main className="login-page">
      <div className="pattern" />

      <div className="wrapper login-wrapper">
        <Link to="/" className="movie-back-link">
          <ArrowLeft size={16} strokeWidth={2} />
          Back to home
        </Link>

        <section className="login-card">
          <img src="/logo.svg" alt="naxaa-cenema" className="login-logo" />

          <h1 className="login-title">Login</h1>
          <p className="login-copy">Please type your credentials to login.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label>
              Username
              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
              />
            </label>

            {error && <p className="movie-page-error">{error}</p>}

            <button type="submit" className="primary-action">
              <LogIn size={18} strokeWidth={2} />
              Login
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

export default LoginPage
