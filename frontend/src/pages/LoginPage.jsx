import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      const user = await login({ email, password })
      navigate(user.role === 'doctor' ? '/doctor' : '/my-appointments')
    } catch {
      setMessage('Sign-in is not available until the authentication API is connected.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page-shell">
      <form className="form-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Welcome to MediSlot</p>
        <h1>Sign in</h1>
        <p className="page-intro">Sign in to manage clinic appointments.</p>
        <label className="form-field">
          Email address
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="form-field">
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button className="button-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="helper-text">Authentication will be enabled when the backend login endpoint is ready.</p>
        {message && <p className="form-message" role="alert">{message}</p>}
      </form>
    </main>
  )
}

export default LoginPage
