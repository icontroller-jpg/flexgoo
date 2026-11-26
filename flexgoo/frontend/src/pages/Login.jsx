import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const home = (u) => (u.role === 'dispatch' ? '/dispatch' : '/rider')
  if (user) return <Navigate to={home(user)} replace />

  async function submit(e) {
    e.preventDefault()
    if (!username.trim() || !password) return setError('Enter your phone number and PIN.')
    setBusy(true)
    setError('')
    try {
      const u = await login(username, password)
      navigate(location.state?.from || home(u), { replace: true })
    } catch (ex) {
      setError(ex.status === 401 ? 'Wrong phone number or PIN.' : ex.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="login">
      <h1>Staff sign in</h1>
      <p className="lead">For FlexGoo riders and dispatch. Customers don’t need an account.</p>
      <form className="card" onSubmit={submit} noValidate>
        <label htmlFor="user" className="plain">Phone number or username</label>
        <input id="user" value={username} onChange={(e) => setUsername(e.target.value)}
          autoComplete="username" placeholder="263 77 123 4567" />
        <label htmlFor="pass" className="plain" style={{ marginTop: 14 }}>PIN or password</label>
        <input id="pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password" />
        <div className="err" role="alert">{error}</div>
        <button className="btn big" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  )
}