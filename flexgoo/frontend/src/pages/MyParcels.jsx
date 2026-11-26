import { Link } from 'react-router-dom'
import { usePoll } from '../hooks/usePoll.js'
import { myOrders } from '../api/orders.js'
import { STATUS } from '../lib/fleet.js'

export default function MyParcels() {
  const { data, error, loading } = usePoll(myOrders, 10000)
  const orders = data || []

  return (
    <section className="phone">
      <h1>My parcels</h1>
      <p className="lead">Parcels you booked while signed in.</p>

      {error && <p className="err" role="alert">{error}</p>}
      {loading && <p className="empty">Loading…</p>}
      {!loading && orders.length === 0 && (
        <p className="empty">No parcels yet. <Link to="/">Book your first one</Link>.</p>
      )}

      {orders.map((o) => (
        <Link key={o.code} to={`/track/${o.code}`} className="card job">
          <div className="hd">
            <span className="c">{o.code}</span>
            <span className="pill">{STATUS[o.status]}</span>
          </div>
          <div className="rt">
            {o.pickup}
            <span>→ {o.dropoff}</span>
          </div>
        </Link>
      ))}
    </section>
  )
}