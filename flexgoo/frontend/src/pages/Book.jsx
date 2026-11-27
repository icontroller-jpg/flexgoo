import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { VEHICLES, toZig } from '../lib/pricing.js'
import { createOrder } from '../api/orders.js'

const TOTAL_STEPS = 4
const EMPTY = { pickup: '', dropoff: '', phone: '', vehicle: 'scooter', cod: '' }

function validate(step, form) {
  if (step === 0 && !form.pickup.trim()) return 'Enter the pickup location to continue.'
  if (step === 1 && !form.dropoff.trim()) return 'Enter the drop-off location to continue.'
  if (step === 2 && form.phone.replace(/\D/g, '').length < 9)
    return 'Enter a valid receiver phone number.'
  if (step === 3 && form.cod !== '' && (Number.isNaN(Number(form.cod)) || Number(form.cod) < 0))
    return 'Cash to collect must be zero or more.'
  return ''
}

export default function Book() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState(null)
  const inputRef = useRef(null)
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    inputRef.current?.focus()
  }, [step])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const fee = VEHICLES[form.vehicle].fee // display only: the server sets the real fee

  async function handleSubmit(e) {
    e.preventDefault()
    const problem = validate(step, form)
    if (problem) return setError(problem)
    setError('')

    if (step < TOTAL_STEPS - 1) return setStep(step + 1)

    setBusy(true)
    try {
      const created = await createOrder({
        pickup: form.pickup.trim(),
        dropoff: form.dropoff.trim(),
        phone: form.phone.trim(),
        vehicle: form.vehicle,
        cod: form.cod === '' ? 0 : Number(form.cod),
      })
      setOrder(created)
      setForm(EMPTY)
      setStep(0)
    } catch (ex) {
      setError(ex.message)
    } finally {
      setBusy(false)
    }
  }

  const waLink = order
    ? 'https://wa.me/?text=' +
      encodeURIComponent(
        `Your FlexGoo parcel is booked. Tracking code: ${order.code}. From ${order.pickup} to ${order.dropoff}. Track it: ${window.location.origin}/track/${order.code}`
      )
    : '#'

  return (
    <section>
      <h1>Send a parcel today</h1>
      <p className="lead">One question at a time. We give you a tracking code you can share on WhatsApp.</p>

      <div className="grid two">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="prog">
            <div className="track">
              <div style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }} />
            </div>
            <span className="muted">Step {step + 1} of {TOTAL_STEPS}</span>
          </div>

          {step === 0 && (
            <>
              <label htmlFor="pickup" className="q">Where should we pick up?</label>
              <input id="pickup" ref={inputRef} value={form.pickup} onChange={set('pickup')}
                placeholder="e.g. Avondale Shops, Harare" autoComplete="off" />
            </>
          )}

          {step === 1 && (
            <>
              <label htmlFor="dropoff" className="q">Where is it going?</label>
              <input id="dropoff" ref={inputRef} value={form.dropoff} onChange={set('dropoff')}
                placeholder="e.g. 14 Samora Machel Ave, Harare" autoComplete="off" />
            </>
          )}

          {step === 2 && (
            <>
              <label htmlFor="phone" className="q">Receiver’s phone number</label>
              <input id="phone" ref={inputRef} type="tel" inputMode="tel" value={form.phone}
                onChange={set('phone')} placeholder="+263 77 123 4567" />
            </>
          )}

          {step === 3 && (
            <>
              <span className="q">Choose a vehicle</span>
              <p className="muted recap">
                From {form.pickup}<br />To {form.dropoff}<br />Receiver {form.phone}
              </p>
              <div className="vehs">
                {Object.entries(VEHICLES).map(([key, v]) => (
                  <label key={key} className="veh">
                    <input type="radio" name="vehicle" value={key}
                      checked={form.vehicle === key} onChange={set('vehicle')} />
                    <b>{v.label}</b>
                    <span>{v.note}</span>
                  </label>
                ))}
              </div>
              <label htmlFor="cod" className="plain" style={{ marginTop: 14 }}>
                Cash to collect from the receiver, USD (optional)
              </label>
              <input id="cod" type="number" min="0" step="0.5" inputMode="decimal"
                value={form.cod} onChange={set('cod')} placeholder="0" />
              <div className="price">
                <span>Delivery fee</span>
                <strong>${fee} · ZiG {toZig(fee)}</strong>
              </div>
            </>
          )}

          <div className="row nav2">
            {step > 0 && (
              <button type="button" className="btn ghost" onClick={() => { setError(''); setStep(step - 1) }}>
                Back
              </button>
            )}
            <button type="submit" className="btn" style={{ flex: 1 }} disabled={busy}>
              {step === TOTAL_STEPS - 1 ? (busy ? 'Booking…' : 'Book delivery') : 'Next'}
            </button>
          </div>
          <div className="err" role="alert">{error}</div>
        </form>

        <div>
          {order ? (
            <div className="card ok">
              <span className="pill">Booked</span>
              <div className="code">{order.code}</div>
              <p className="muted">
                {VEHICLES[order.vehicle].label} · ${order.fee} · ZiG {toZig(order.fee)}.
                Save this code to track your parcel.
              </p>
              <div className="row">
                <a className="btn" href={waLink} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
                <Link className="btn ghost" to={`/track/${order.code}`}>Track it</Link>
              </div>
            </div>
          ) : (
            <div className="card">
              <h2>How it works</h2>
              <p className="muted">
                1. Book and get a code like FG-0001.<br />
                2. A rider is assigned and picks up.<br />
                3. Follow the 4 steps live and see the delivery photo.
              </p>
            </div>
          )}
        </div>
      </div>

      <p
        className="muted powered"
        style={{ marginTop: 24, textAlign: 'center', fontSize: '0.85rem' }}
      >
        Powered by <strong>Panobudika Financials</strong>
      </p>
    </section>
  )
}