import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

// Pending riders see a waiting screen that switches to the app once dispatch approves them.
export default function RiderGate({ children }) {
  const { user, refreshUser } = useAuth()

  useEffect(() => {
    if (user.approved) return undefined
    const check = () => refreshUser().catch(() => {})
    check()
    const id = setInterval(check, 10000)
    return () => clearInterval(id)
  }, [user.approved, refreshUser])

  if (!user.approved) {
    return (
      <section className="phone">
        <div className="card waiting">
          <h1>Thanks, {user.name}!</h1>
          <p className="lead" style={{ marginBottom: 0 }}>
            Your rider application is waiting for approval from FlexGoo. This page updates by
            itself as soon as you’re approved.
          </p>
        </div>
      </section>
    )
  }
  return children
}