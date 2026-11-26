import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { usePoll } from '../hooks/usePoll.js'
import { pendingRiders, approveRider } from '../api/orders.js'
import Dispatch from './Dispatch.jsx'

function StaffLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (!username.trim() || !password) return setError('Enter your username and password.')
    setBusy(true)
    setError('')
    try {
      const u = await login(username, password)
      if (u.role === 'rider') navigate('/rider', { replace: true })
    } catch (ex) {
      setError(ex.status === 401 ? 'Wrong username or password.' : ex.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="login">
      <h1>Staff sign in</h1>
      <form className="card" onSubmit={submit} noValidate>
        <label htmlFor="user" className="plain">Username</label>
        <input id="user" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        <label htmlFor="pass" className="plain" style={{ marginTop: 14 }}>Password</label>
        <input id="pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password" />
        <div className="err" role="alert">{error}</div>
        <button className="btn big" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  )
}

function Applicant({ a, onDone }) {
  const [label, setLabel] = useState('')
  const [vehicle, setVehicle] = useState('scooter')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function approve() {
    if (!label.trim()) return setErr('Give them a label, e.g. Scooter 3.')
    setBusy(true)
    setErr('')
    try {
      await approveRider(a.id, { label: label.trim(), vehicle })
      onDone()
    } catch (ex) {
      setErr(ex.message)
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="applicant">
        <div><b>{a.name}</b><span className="sub">{a.email}</span></div>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Label, e.g. Scooter 3"
          aria-label={`Label for ${a.name}`} />
        <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} aria-label={`Vehicle for ${a.name}`}>
          <option value="scooter">Electric scooter</option>
          <option value="trike">3-wheeler</option>
        </select>
        <button className="btn sm" onClick={approve} disabled={busy}>{busy ? '…' : 'Approve'}</button>
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  )
}

function Applications() {
  const { data, refresh } = usePoll(pendingRiders, 15000)
  if (!data || data.length === 0) return null
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <h2>Rider applications ({data.length})</h2>
      {data.map((a) => <Applicant key={a.id} a={a} onDone={refresh} />)}
    </div>
  )
}

export default function Admin() {
  const { user } = useAuth()
  if (user?.role === 'dispatch') {
    return (
      <>
        <Applications />
        <Dispatch />
      </>
    )
  }
  return <StaffLogin />
}