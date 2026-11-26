import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { trackOrder } from '../api/orders.js'
import { STATUS } from '../lib/fleet.js'
import { VEHICLES } from '../lib/pricing.js'

export default function Track() {
  const { code: param } = useParams()
  const navigate = useNavigate()
  const [input, setInput] = useState(param || '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!param) {
      setOrder(null)
      setError('')
      return
    }
    try {
      setOrder(await trackOrder(param))
      setError('')
    } catch (ex) {
      setOrder(null)
      setError(ex.status === 404 ? 'No parcel with that code. Check it and try again.' : ex.message)
    }
  }, [param])

  useEffect(() => {
    setInput(param || '')
    load()
    const id = setInterval(load, 8000)
    return () => clearInterval(id)
  }, [param, load])

  function submit(e) {
    e.preventDefault()
    const code = input.trim().toUpperCase()
    if (code) navigate(`/track/${code}`)
  }

  return (
    <section>
      <h1>Track a parcel</h1>
      <p className="lead">Type the code you were given, for example FG-0001.</p>

      <div className="card narrow">
        <form className="inline" onSubmit={submit}>
          <input value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="FG-0001" aria-label="Tracking code" style={{ textTransform: 'uppercase' }} />
          <button className="btn" type="submit">Track</button>
        </form>

        {error && <p className="err" role="alert">{error}</p>}

        {order && (
          <div style={{ marginTop: 16 }}>
            <div className="row between">
              <span className="c big">{order.code}</span>
              <span className="pill">{STATUS[order.status]}</span>
            </div>

            <div className="steps">
              {STATUS.map((name, i) => (
                <div key={name} className={i <= order.status ? 'd' : ''}>{name}</div>
              ))}
            </div>

            <p className="muted" style={{ margin: 0 }}>
              {order.pickup} → {order.dropoff}
              <br />
              {VEHICLES[order.vehicle].label}
              {order.rider_name ? ` · rider ${order.rider_name}` : ' · waiting for a rider'}
            </p>

            {order.photo && <img className="pod" alt="Delivery photo" src={order.photo} />}
            {order.status === 3 && !order.photo && (
              <p className="muted">Delivered. Photo proof was not attached.</p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}