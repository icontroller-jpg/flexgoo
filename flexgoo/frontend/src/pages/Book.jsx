import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { VEHICLES, toZig } from '../lib/pricing.js'
import { createOrder } from '../api/orders.js'

// Put a photo URL here (e.g. '/hero.jpg') to get a Porter-style image hero.
// Leave empty to keep the plain tinted hero in your own colours.
const HERO_IMAGE = ''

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

function validate(form) {
  if (!form.city) return 'Choose your city to continue.'
  if (!form.pickup.trim()) return 'Enter the pickup address to continue.'
  if (!form.dropoff.trim()) return 'Enter the drop address to continue.'
  if (form.phone.replace(/\D/g, '').length < 9) return 'Enter a valid receiver phone number.'
  if (form.cod !== '' && (Number.isNaN(Number(form.cod)) || Number(form.cod) < 0))
    return 'Cash to collect must be zero or more.'
  return ''
}

const grid = (min, gap = 14) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`,
  gap,
})

const svgProps = {
  width: 64,
  height: 64,
  viewBox: '0 0 64 64',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function VehicleIcon({ kind }) {
  if (kind === 'scooter') {
    return (
      <svg {...svgProps}>
        <circle cx="14" cy="47" r="7" />
        <circle cx="50" cy="47" r="7" />
        <path d="M14 47h18l7-17h8l3 17" />
        <path d="M39 30l-2-12h10" />
        <path d="M24 36h12" />
      </svg>
    )
  }
  if (kind === 'trike') {
    return (
      <svg {...svgProps}>
        <rect x="5" y="18" width="30" height="24" rx="2" />
        <path d="M35 26h12l9 10v6H35" />
        <circle cx="14" cy="47" r="6" />
        <circle cx="28" cy="47" r="6" />
        <circle cx="49" cy="47" r="6" />
      </svg>
    )
  }
  return (
    <svg {...svgProps}>
      <path d="M8 22l24-10 24 10v24L32 56 8 46z" />
      <path d="M8 22l24 10 24-10M32 32v24" />
    </svg>
  )
}

const citySelect = {
  border: 'none',
  background: 'transparent',
  width: 'auto',
  padding: '0 4px',
  margin: 0,
  font: 'inherit',
  fontWeight: 700,
  color: 'inherit',
  cursor: 'pointer',
}

export default function Book() {
  const [form, setForm] = useState(EMPTY)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [order, setOrder] = useState(null)
  const pickupRef = useRef(null)

  useEffect(() => {
    if (open) pickupRef.current?.focus()
  }, [open])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const vehicle = VEHICLES[form.vehicle]
  const fee = vehicle.fee // display only: the server sets the real fee

  // The order API has no city field, so the city is stored as part of each address.
  const withCity = (place) => `${place.trim()}, ${form.city}`

  async function handleSubmit(e) {
    e.preventDefault()
    if (!open) return setOpen(true)
    const problem = validate(form)
    if (problem) return setError(problem)
    setError('')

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
      setForm({ ...EMPTY, city: form.city, vehicle: form.vehicle }) // keep city and vehicle for the next booking
      setOpen(false)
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
      a: 'Choose your city and vehicle, tap Book a delivery, enter the pickup and drop addresses and the receiver’s phone number, then confirm. You get a tracking code straight away.',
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

  const heroStyle = HERO_IMAGE
    ? {
        backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.65), rgba(0,0,0,.15)), url(${HERO_IMAGE})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#fff',
      }
    : {
        background:
          'linear-gradient(135deg, color-mix(in srgb, currentColor 12%, transparent), transparent)',
      }

  return (
    <section>
      {/* Hero */}
      <div style={{ ...heroStyle, borderRadius: 16, padding: '56px 28px 110px' }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(2rem, 6vw, 3.4rem)', lineHeight: 1.1 }}>
          <span style={{ fontWeight: 400 }}>Your parcel,</span>
          <br />
          <span style={{ fontWeight: 800 }}>Our riders.</span>
        </h1>
        <p className="lead" style={{ marginTop: 14, maxWidth: 520, color: 'inherit' }}>
          Fixed fees, live tracking and a delivery photo. Share your code on WhatsApp.
        </p>
      </div>

      {/* Booking card overlapping the hero */}
      <form
        className="card"
        onSubmit={handleSubmit}
        noValidate
        style={{ position: 'relative', marginTop: -64, marginLeft: 12, marginRight: 12 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          <span>City:</span>
          <select aria-label="City" value={form.city} onChange={set('city')} style={citySelect}>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Vehicle tiles + call-to-action tile */}
        <div
          role="radiogroup"
          aria-label="Vehicle"
          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 20, marginTop: 18 }}
        >
          {Object.entries(VEHICLES).map(([key, v]) => {
            const active = form.vehicle === key
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setForm({ ...form, vehicle: key })}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  font: 'inherit',
                  cursor: 'pointer',
                  width: 130,
                  padding: 0,
                  textAlign: 'center',
                }}
              >
                <span
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    height: 110,
                    borderRadius: 16,
                    background: 'color-mix(in srgb, currentColor 7%, transparent)',
                    outline: active ? '3px solid currentColor' : '3px solid transparent',
                    outlineOffset: -3,
                  }}
                >
                  <VehicleIcon kind={key} />
                </span>
                <b style={{ display: 'block', marginTop: 8 }}>{v.label}</b>
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  ${v.fee} · ZiG {toZig(v.fee)}
                </span>
              </button>
            )
          })}

          {!open && (
            <button
              type="button"
              className="btn"
              onClick={() => setOpen(true)}
              style={{
                width: 150,
                height: 110,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                textAlign: 'left',
                padding: 16,
                borderRadius: 14,
              }}
            >
              <span style={{ fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.2 }}>
                Book a<br />delivery
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem' }}>
                takes ~1 min
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </button>
          )}
        </div>

        <p className="muted" style={{ margin: '12px 0 0' }}>{vehicle.note}</p>

        {/* Details: shown after tapping the call-to-action tile */}
        {open && (
          <div style={{ marginTop: 18 }}>
            <div style={{ ...grid(170, 16), alignItems: 'end' }}>
              <div>
                <label htmlFor="pickup" className="plain">Pickup Address <span aria-hidden="true">*</span></label>
                <input id="pickup" ref={pickupRef} value={form.pickup} onChange={set('pickup')}
                  placeholder="Sending from" autoComplete="off" />
              </div>
              <div>
                <label htmlFor="dropoff" className="plain">Drop Address <span aria-hidden="true">*</span></label>
                <input id="dropoff" value={form.dropoff} onChange={set('dropoff')}
                  placeholder="Sending to" autoComplete="off" />
              </div>
              <div>
                <label htmlFor="phone" className="plain">Receiver Phone <span aria-hidden="true">*</span></label>
                <input id="phone" type="tel" inputMode="tel" value={form.phone}
                  onChange={set('phone')} placeholder="+263 77 123 4567" />
              </div>
              <div>
                <label htmlFor="cod" className="plain">Cash to collect, USD</label>
                <input id="cod" type="number" min="0" step="0.5" inputMode="decimal"
                  value={form.cod} onChange={set('cod')} placeholder="Optional" />
              </div>
            </div>

            <div className="price" style={{ marginTop: 14 }}>
              <span>Delivery fee</span>
              <strong>${fee} · ZiG {toZig(fee)}</strong>
            </div>

            <div className="row nav2">
              <button type="button" className="btn ghost"
                onClick={() => { setError(''); setOpen(false) }}>
                Back
              </button>
              <button type="submit" className="btn" style={{ flex: 1 }} disabled={busy}>
                {busy ? 'Booking…' : 'Book delivery'}
              </button>
            </div>
          </div>
        )}

        <div className="err" role="alert">{error}</div>
      </form>

      {/* Booked confirmation */}
      {order && (
        <div className="card ok" style={{ marginTop: 20 }}>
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
      )}

      {/* Perks */}
      <div style={{ ...grid(200), marginTop: 40 }}>
        {PERKS.map((p) => (
          <div key={p.title} className="card">
            <b>{p.title}</b>
            <p className="muted" style={{ margin: '4px 0 0' }}>{p.text}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <h2 id="how" style={{ marginTop: 40 }}>How it works</h2>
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