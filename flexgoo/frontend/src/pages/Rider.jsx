import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { usePoll } from '../hooks/usePoll.js'
import { myJobs, jobAction } from '../api/orders.js'
import { STATUS, money } from '../lib/fleet.js'
import { compressImage } from '../lib/image.js'
import { useToast } from '../components/Toast.jsx'

const mapsUrl = (o) =>
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(o.status < 1 ? o.pickup : o.dropoff)

const needsCash = (o) => o.status === 3 && o.got === null

export default function Rider() {
  const { user } = useAuth()
  const { data, error, loading, refresh } = usePoll(myJobs)
  const { show, toast } = useToast()
  const [tab, setTab] = useState('todo')
  const [openCode, setOpenCode] = useState(null)
  const [amt, setAmt] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const orders = data || []
  const todo = orders.filter((o) => o.status < 3 || needsCash(o))
  const done = orders.filter((o) => o.status === 3 && o.got !== null)
  const delivered = orders.filter((o) => o.status === 3)
  const fees = delivered.reduce((s, o) => s + Number(o.fee), 0)
  const held = orders
    .filter((o) => Number(o.got) > 0 && !o.banked)
    .reduce((s, o) => s + Number(o.got), 0)
  const job = orders.find((o) => o.code === openCode)
  const list = tab === 'todo' ? todo : done

  function openJob(o) {
    setOpenCode(o.code)
    setAmt(Number(o.cod) ? String(Number(o.cod)) : '')
    setErr('')
  }

  async function act(code, action, body, message) {
    setBusy(true)
    setErr('')
    try {
      await jobAction(code, action, body)
      await refresh()
      show(message)
    } catch (ex) {
      setErr(ex.message)
    } finally {
      setBusy(false)
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      const blob = await compressImage(file)
      const form = new FormData()
      form.append('photo', blob, 'delivery.jpg')
      await jobAction(job.code, 'deliver', form)
      await refresh()
      show(`${job.code} delivered`)
    } catch (ex) {
      setErr(ex.message || 'Could not upload the photo.')
    } finally {
      setBusy(false)
    }
  }

  function recordCash(none) {
    const value = none ? 0 : parseFloat(amt)
    if (!none && (Number.isNaN(value) || value <= 0)) return setErr('Enter the amount you collected.')
    act(job.code, 'cash', { amount: value }, none ? 'Recorded: no cash' : `${money(value)} recorded`)
  }

  return (
    <section className="phone">
      <h1>Hi {user.rider_name || user.name}</h1>

      <div className="rsum">
        <div><b>{orders.filter((o) => o.status < 3).length}</b><span>To do</span></div>
        <div><b>{delivered.length}</b><span>Delivered</span></div>
        <div><b>{money(fees)}</b><span>Fees earned</span></div>
      </div>

      {error && !job && <p className="err" role="alert">{error}</p>}
      {loading && <p className="empty">Loading your jobs…</p>}

      {!loading && !job && (
        <>
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'todo'} onClick={() => setTab('todo')}>To do</button>
            <button role="tab" aria-selected={tab === 'done'} onClick={() => setTab('done')}>Done</button>
          </div>

          {list.length === 0 && (
            <p className="empty">
              {tab === 'todo'
                ? 'No jobs waiting. New jobs appear here when dispatch assigns them.'
                : 'Nothing delivered yet today.'}
            </p>
          )}

          {list.map((o) => (
            <button key={o.code} className="card job" onClick={() => openJob(o)}>
              <div className="hd">
                <span className="c">{o.code}</span>
                <span>
                  {Number(o.cod) > 0 && <span className="pill cod">COD {money(o.cod)}</span>}{' '}
                  <span className="pill">{needsCash(o) ? 'Collect cash' : STATUS[o.status]}</span>
                </span>
              </div>
              <div className="rt">
                {o.pickup}
                <span>→ {o.dropoff}</span>
              </div>
            </button>
          ))}
        </>
      )}

      {job && (
        <>
          <button className="back" onClick={() => { setOpenCode(null); setErr('') }}>← All jobs</button>

          <div className={'card' + (job.status === 3 && !needsCash(job) ? ' ok' : '')}>
            <div className="hd">
              <span className="c">{job.code}</span>
              {Number(job.cod) > 0
                ? <span className="pill cod">COD {money(job.cod)}</span>
                : <span className="pill">Prepaid</span>}
            </div>

            <div className="steps">
              {STATUS.map((name, i) => (
                <div key={name} className={i <= job.status ? 'd' : ''}>{name}</div>
              ))}
            </div>

            <div className="stop"><i>Pickup</i>{job.pickup}</div>
            <div className="stop"><i>Drop-off</i>{job.dropoff}</div>
            <div className="pair">
              <a className="btn ghost" href={`tel:${job.phone.replace(/\s/g, '')}`}>Call</a>
              <a className="btn ghost" target="_blank" rel="noopener noreferrer"
                href={`https://wa.me/${job.phone.replace(/\D/g, '')}`}>WhatsApp</a>
            </div>
          </div>

          {job.status === 0 && (
            <>
              <div className="q">Step 1 · Go to pickup</div>
              <p className="hint">Collect the parcel from the sender, then confirm.</p>
              <a className="btn big dark" href={mapsUrl(job)} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
              <button className="btn big" disabled={busy}
                onClick={() => act(job.code, 'pickup', undefined, `Picked up ${job.code}`)}>
                Picked up
              </button>
            </>
          )}

          {job.status === 1 && (
            <>
              <div className="q">Step 2 · Head to the receiver</div>
              <p className="hint">Tap start when you leave. The customer sees “On the way”.</p>
              <button className="btn big" disabled={busy}
                onClick={() => act(job.code, 'start', undefined, 'Trip started')}>
                Start trip
              </button>
              <a className="btn big ghost" href={mapsUrl(job)} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
            </>
          )}

          {job.status === 2 && (
            <>
              <div className="q">Step 3 · Hand over and photo</div>
              <p className="hint">Take a clear photo of the parcel with the receiver or at the door.</p>
              <a className="btn big dark" href={mapsUrl(job)} target="_blank" rel="noopener noreferrer">Open Google Maps</a>
              <label className={'btn big' + (busy ? ' off' : '')}>
                {busy ? 'Uploading photo…' : 'Delivered + snap photo'}
                <input type="file" accept="image/*" capture="environment" hidden onChange={handlePhoto} />
              </label>
            </>
          )}

          {needsCash(job) && (
            <>
              <div className="q">Step 4 · Cash on delivery</div>
              <p className="hint">
                {Number(job.cod) > 0
                  ? <>Amount due: <b>{money(job.cod)}</b>. Enter what you collected.</>
                  : 'Did you collect any cash from the receiver?'}
              </p>
              <input className="amt" type="number" min="0" step="0.5" inputMode="decimal"
                value={amt} onChange={(e) => setAmt(e.target.value)} aria-label="Cash collected" placeholder="0" />
              <button className="btn big" disabled={busy} onClick={() => recordCash(false)}>Cash collected</button>
              <button className="btn big ghost" disabled={busy} onClick={() => recordCash(true)}>No cash to collect</button>
            </>
          )}

          {job.status === 3 && !needsCash(job) && (
            <>
              <div className="q">All done</div>
              <p className="hint">
                Delivered{Number(job.got) > 0 ? ` · ${money(job.got)} collected` : ''}. Hand cash to dispatch at 5:30 PM.
              </p>
            </>
          )}

          {job.photo && <img className="pod" alt="Delivery photo" src={job.photo} />}
          <div className="err" role="alert">{err}</div>
        </>
      )}

      <div className="foot">
        <span>Cash on hand</span>
        <b>{money(held)}</b>
      </div>
      {toast}
    </section>
  )
}