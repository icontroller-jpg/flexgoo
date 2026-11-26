import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import GoogleSignIn from '../components/GoogleSignIn.jsx'

export default function Welcome() {
  const { user, googleLogin, setIntent } = useAuth()
  const navigate = useNavigate()
  const [choice, setChoice] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const choiceRef = useRef(null)

  function pick(value) {
    choiceRef.current = value
    setChoice(value)
    setError('')
  }

  async function onCredential(credential) {
    if (!choiceRef.current) return
    setBusy(true)
    setError('')
    try {
      await googleLogin(credential, choiceRef.current)
    } catch (ex) {
      setError(ex.message)
    } finally {
      setBusy(false)
    }
  }

  function continueAsGuest() {
    setIntent('guest')
    navigate('/', { replace: true })
  }

  if (user) {
    return <Navigate to={user.role === 'rider' ? '/rider' : user.role === 'dispatch' ? '/admin' : '/'} replace />
  }

  return (
    <section className="welcome">
      <h1>Welcome to FlexGoo</h1>
      <p className="lead">What brings you here? You’ll only be asked once.</p>

      <div className="choices" role="group" aria-label="What brings you here">
        <button type="button" className="choice" aria-pressed={choice === 'customer'} onClick={() => pick('customer')}>
          <b>Send a parcel</b>
          <span>Book a scooter or 3-wheeler and track it live.</span>
        </button>
        <button type="button" className="choice" aria-pressed={choice === 'rider'} onClick={() => pick('rider')}>
          <b>I’m a rider</b>
          <span>Deliver for FlexGoo and see your jobs.</span>
        </button>
      </div>

      {choice && (
        <div className="gwrap">
          {busy ? <p className="muted">Signing you in…</p> : <GoogleSignIn onCredential={onCredential} />}
          {error && <p className="err" role="alert">{error}</p>}
          {choice === 'rider' && (
            <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
              New riders are approved by FlexGoo before they get jobs.
            </p>
          )}
          {choice === 'customer' && (
            <button type="button" className="linkbtn" onClick={continueAsGuest}>
              Continue without signing in
            </button>
          )}
        </div>
      )}

      <p className="muted" style={{ textAlign: 'center', marginTop: 24 }}>
        Just tracking a parcel? <Link to="/track">No account needed</Link>.
      </p>
    </section>
  )
}