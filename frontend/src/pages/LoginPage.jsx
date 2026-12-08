import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function LoginPage() {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)
    try {
      if (mode === 'register') {
        const response = await api.post('/auth/register', { name, email, password })
        setMessageType('success')
        setMessage(response.data.message || 'Patient account created. You can now sign in.')
        setMode('login')
      } else {
        const user = await login({ email, password })
        navigate(user.role === 'patient' ? '/book' : '/my-appointments')
      }
    } catch (error) {
      setMessageType('error')
      setMessage(error.response?.data?.message || 'Unable to reach MediSlot. Check that the backend is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setMessage('')
    setMessageType('error')
  }

  return (
    <main className="page-shell">
      <form className="form-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Welcome to MediSlot</p>
        <h1>{mode === 'login' ? 'Sign in' : 'Create patient account'}</h1>
        <p className="page-intro">{mode === 'login' ? 'Sign in to manage clinic appointments.' : 'Register as a patient to book a clinic appointment.'}</p>
        {mode === 'register' && (
          <label className="form-field">
            Full name
            <input type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
        )}
        <label className="form-field">
          Email address
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label className="form-field">
          Password
          <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        <button className="button-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
        <p className="auth-switch">
          {mode === 'login' ? 'New to MediSlot?' : 'Already registered?'}{' '}
          <button className="text-button" type="button" onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create a patient account' : 'Sign in'}
          </button>
        </p>
        {message && <p className={`form-message ${messageType === 'success' ? 'form-success' : ''}`} role={messageType === 'error' ? 'alert' : 'status'}>{message}</p>}
      </form>
    </main>
  )
}

export default LoginPage
