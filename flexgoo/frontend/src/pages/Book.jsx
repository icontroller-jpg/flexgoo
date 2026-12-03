import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { VEHICLES, toZig } from '../lib/pricing.js'
import { createOrder } from '../api/orders.js'

const TOTAL_STEPS = 3
const CITIES = [
  'Harare',
  'Bulawayo',
  'Mutare',
  'Gweru',
  'Kwekwe',
  'Kadoma',
  'Masvingo',
  'Chinhoyi',
  'Victoria Falls',
]
const EMPTY = { city: 'Harare', pickup: '', dropoff: '', phone: '', vehicle: 'scooter', cod: '' }

const HOW_IT_WORKS = [
  { n: 1, title: 'Set your route', text: 'Tell us where to pick up and where it is going.' },
  { n: 2, title: 'Pick a vehicle', text: 'Choose a scooter or 3-wheeler. The fee is shown upfront.' },
  { n: 3, title: 'Track it live', text: 'Share your code on WhatsApp and watch each step to delivery.' },
]

const PERKS = [
  { title: 'Live tracking', text: 'Follow your parcel through 4 clear steps.' },
  { title: 'Delivery photo', text: 'See proof of delivery when the rider drops off.' },
  { title: 'USD and ZiG', text: 'Every price is shown in both currencies.' },
  { title: 'Cash on delivery', text: 'Have the rider collect cash from the receiver.' },
]

function validate(step, form) {
  if (step === 0 && !form.city) return 'Choose your city to continue.'
  if (step === 0 && !form.pickup.trim()) return 'Enter the pickup location to continue.'
  if (step === 0 && !form.dropoff.trim()) return 'Enter the drop-off location to continue.'
  if (step === 1 && form.phone.replace(/\D/g, '').length < 9)
    return 'Enter a valid receiver phone number.'
  if (step === 2 && form.cod !== '' && (Number.isNaN(Number(form.cod)) || Number(form.cod) < 0))
    return 'Cash to collect must be zero or more.'
  return ''
}

const grid = (min) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`,
  gap: 14,
})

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

  // The order API has no city field, so the city is stored as part of each address.
  const withCity = (place) => `${place.trim()}, ${form.city}`

  async function handleSubmit(e) {
    e.preventDefault()
    const problem = validate(step, form)
    if (problem) return setError(problem)
    setError('')

    if (step < TOTAL_STEPS - 1) return setStep(step + 1)

    setBusy(true)
    try {
      const created = await createOrder({
        pickup: withCity(form.pickup),
        dropoff: withCity(form.dropoff),
        phone: form.phone.trim(),
        vehicle: form.vehicle,
        cod: form.cod === '' ? 0 : Number(form.cod),
      })
      setOrder(created)
      setForm({ ...EMPTY, city: form.city }) // remember the city for the next booking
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

  const feeList = Object.values(VEHICLES).map((v) => `${v.label} $${v.fee}`).join(', ')

  const FAQ = [
    {
      q: 'How do I book a delivery?',
      a: 'Choose your city, enter your pickup and drop-off, add the receiver’s phone number, choose a vehicle and tap Book delivery. You get a tracking code straight away.',
    },
    {
      q: 'How much does it cost?',
      a: `Delivery fees are fixed per vehicle: ${feeList}. The fee is set by our server when you book, and it is shown in ZiG as well.`,
    },
    {
      q: 'Can the receiver pay me or you in cash?',
      a: 'Yes. Add an amount under “Cash to collect” and the rider collects it from the receiver on delivery.',
    },
    {
      q: 'How do I track my parcel?',
      a: 'Use your tracking code (like FG-0001) on the Track page, or share it on WhatsApp so the receiver can follow it too.',
    },
  ]

  return (
    <section>
      {/* Hero */}
      <h1>Your parcel, delivered today</h1>
      <p className="lead">
        Book a rider in under a minute. Get a tracking code you can share on WhatsApp.
      </p>

      <div className="grid two">
        {/* Booking card */}
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="prog">
            <div className="track">
              <div style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }} />
            </div>
            <span className="muted">Step {step + 1} of {TOTAL_STEPS}</span>
          </div>

          {step === 0 && (
            <>
              <span className="q">Where is the parcel going?</span>

              <label htmlFor="city" className="plain" style={{ display: 'block', marginTop: 8 }}>
                City
              </label>
              <select id="city" ref={inputRef} value={form.city} onChange={set('city')}
                style={{ width: '100%' }}>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <div style={{ display: 'flex', gap: 12, alignItems: 'stretch', marginTop: 14 }}>
                <div
                  aria-hidden="true"
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 34, paddingBottom: 14 }}
                >
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: 'currentColor' }} />
                  <span style={{ flex: 1, width: 0, borderLeft: '2px dashed currentColor', opacity: 0.4, margin: '4px 0' }} />
                  <span style={{ width: 12, height: 12, border: '2px solid currentColor' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <label htmlFor="pickup" className="plain">Pickup location</label>
                  <input id="pickup" value={form.pickup} onChange={set('pickup')}
                    placeholder="Street, suburb or landmark" autoComplete="off" />
                  <label htmlFor="dropoff" className="plain" style={{ marginTop: 12, display: 'block' }}>
                    Drop location
                  </label>
                  <input id="dropoff" value={form.dropoff} onChange={set('dropoff')}
                    placeholder="Street, suburb or landmark" autoComplete="off" />
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <label htmlFor="phone" className="q">Receiver’s phone number</label>
              <p className="muted recap">
                From {form.pickup}, {form.city}<br />To {form.dropoff}, {form.city}
              </p>
              <input id="phone" ref={inputRef} type="tel" inputMode="tel" value={form.phone}
                onChange={set('phone')} placeholder="+263 77 123 4567" />
            </>
          )}

          {step === 2 && (
            <>
              <span className="q">Choose a vehicle</span>
              <p className="muted recap">
                From {form.pickup}, {form.city}<br />To {form.dropoff}, {form.city}<br />Receiver {form.phone}
              </p>
              <div className="vehs">
                {Object.entries(VEHICLES).map(([key, v]) => (
                  <label key={key} className="veh">
                    <input type="radio" name="vehicle" value={key}
                      checked={form.vehicle === key} onChange={set('vehicle')} />
                    <b>{v.label}</b>
                    <span>{v.note}</span>
                    <strong style={{ display: 'block', marginTop: 4 }}>
                      ${v.fee} · ZiG {toZig(v.fee)}
                    </strong>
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

        {/* Right column: booked confirmation, or the perks */}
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
              <h2>Why send with FlexGoo</h2>
              <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
                {PERKS.map((p) => (
                  <div key={p.title}>
                    <b>{p.title}</b>
                    <p className="muted" style={{ margin: '2px 0 0' }}>{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* How it works */}
      <h2 style={{ marginTop: 40 }}>How it works</h2>
      <div style={grid(200)}>
        {HOW_IT_WORKS.map((s) => (
          <div key={s.n} className="card">
            <span className="pill">Step {s.n}</span>
            <h3 style={{ margin: '10px 0 4px' }}>{s.title}</h3>
            <p className="muted" style={{ margin: 0 }}>{s.text}</p>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <h2 style={{ marginTop: 40 }}>Frequently asked questions</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {FAQ.map((f) => (
          <details key={f.q} className="card">
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{f.q}</summary>
            <p className="muted" style={{ margin: '10px 0 0' }}>{f.a}</p>
          </details>
        ))}
      </div>

      <p
        className="muted powered"
        style={{ marginTop: 32, textAlign: 'center', fontSize: '0.85rem' }}
      >
        Powered by <strong>Panobudika Financials</strong>
      </p>
    </section>
  )
}