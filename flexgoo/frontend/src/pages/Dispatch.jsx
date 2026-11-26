import { useEffect, useState } from 'react'
import { usePoll } from '../hooks/usePoll.js'
import { listOrders, listRiders, assignRider, receiveCash } from '../api/orders.js'
import { STATUS, ridersFor, openJobs, bestRider, cashHeld, money } from '../lib/fleet.js'
import { VEHICLES, toZig } from '../lib/pricing.js'
import { useToast } from '../components/Toast.jsx'

const isNew = (o) => !o.rider
const FILTERS = [['all', 'All'], ['new', 'New'], ['active', 'Active'], ['done', 'Delivered']]

function StatusPill({ o }) {
  return isNew(o) ? <span className="pill new">New</span> : <span className="pill">{STATUS[o.status]}</span>
}

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(id)
  }, [])
  const close = new Date(now)
  close.setHours(17, 30, 0, 0)
  const mins = Math.round((close - now) / 60000)
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  return (
    <span className="clock">
      {time}
      {mins > 0 ? ` · cash close in ${Math.floor(mins / 60)}h ${mins % 60}m` : ' · cash close open'}
    </span>
  )
}

export default function Dispatch() {
  const ordersQ = usePoll(listOrders, 6000)
  const ridersQ = usePoll(listRiders, 60000)
  const { show, toast } = useToast()
  const [filter, setFilter] = useState('all')
  const [selCode, setSelCode] = useState(null)

  const orders = ordersQ.data || []
  const riders = ridersQ.data || []
  const sel = orders.find((o) => o.code === selCode)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelCode(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const fees = orders.filter((o) => o.status === 3).reduce((s, o) => s + Number(o.fee), 0)
  const newCount = orders.filter(isNew).length
  const active = orders.filter((o) => o.rider && o.status > 0 && o.status < 3).length
  const held = riders.reduce((s, r) => s + cashHeld(orders, r.id), 0)
  const collected = orders.reduce((s, o) => s + Number(o.got || 0), 0)
  const received = orders.filter((o) => o.banked).reduce((s, o) => s + Number(o.got || 0), 0)

  const counts = {
    all: orders.length,
    new: newCount,
    active: orders.filter((o) => !isNew(o) && o.status < 3).length,
    done: orders.filter((o) => o.status === 3).length,
  }
  const rows = orders.filter((o) =>
    filter === 'all' ||
    (filter === 'new' && isNew(o)) ||
    (filter === 'active' && !isNew(o) && o.status < 3) ||
    (filter === 'done' && o.status === 3))

  async function run(task, message) {
    try {
      await task()
      await ordersQ.refresh()
      if (message) show(message)
    } catch (ex) {
      show(ex.message)
    }
  }

  const assign = (o, riderId, name) =>
    run(() => assignRider(o.code, riderId), riderId ? `${o.code} → ${name}` : `${o.code} unassigned`)

  function autoAssign(o) {
    const r = bestRider(orders, riders, o.vehicle)
    if (!r) return show('No rider available for that vehicle.')
    assign(o, r.id, r.name)
  }

  function onSelect(o, value) {
    const id = value ? Number(value) : null
    assign(o, id, riders.find((r) => r.id === id)?.name)
  }

  return (
    <section>
      <div className="topline">
        <h1>Today at a glance</h1>
        <div className="row tools"><Clock /></div>
      </div>

      {ordersQ.error && <p className="err" role="alert">{ordersQ.error}</p>}

      <div className="stats">
        <div className="stat"><b>{money(fees)}</b><span>Delivery fees earned</span></div>
        <div className="stat"><b>{newCount}</b><span>New orders to assign</span></div>
        <div className="stat"><b>{active}</b><span>Out for delivery</span></div>
        <div className="stat"><b>{money(held)}</b><span>COD held by riders</span></div>
      </div>

      <div className="cols">
        <div className="card">
          <div className="hd wrap">
            <h2>Incoming orders</h2>
            <div className="chips" role="group" aria-label="Filter orders">
              {FILTERS.map(([key, label]) => (
                <button key={key} className="chip" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                  {label} {counts[key]}
                </button>
              ))}
            </div>
          </div>

          <div className="tw">
            <table>
              <thead>
                <tr><th>Code</th><th>Route</th><th>Vehicle · fee</th><th>Status</th><th>Rider</th></tr>
              </thead>
              <tbody>
                {ordersQ.loading && <tr><td colSpan="5" className="empty">Loading orders…</td></tr>}
                {!ordersQ.loading && rows.length === 0 && (
                  <tr><td colSpan="5" className="empty">No orders in this view.</td></tr>
                )}
                {rows.map((o) => (
                  <tr key={o.code} tabIndex={0} onClick={() => setSelCode(o.code)}
                    onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && setSelCode(o.code)}>
                    <td><span className="c">{o.code}</span><span className="sub">{o.time}</span></td>
                    <td>{o.pickup}<span className="sub">→ {o.dropoff}</span></td>
                    <td>
                      {VEHICLES[o.vehicle].label}
                      <span className="sub">
                        {money(o.fee)}{Number(o.cod) > 0 && <> · <b>COD {money(o.cod)}</b></>}
                      </span>
                    </td>
                    <td><StatusPill o={o} /></td>
                    <td onClick={(e) => e.stopPropagation()}>
                      {o.status === 3 ? (
                        o.rider_name
                      ) : (
                        <div className="assign">
                          <select value={o.rider || ''} aria-label={`Assign ${o.code}`}
                            onChange={(e) => onSelect(o, e.target.value)}>
                            <option value="">Pick rider</option>
                            {ridersFor(riders, o.vehicle).map((r) => (
                              <option key={r.id} value={r.id}>{r.name} ({openJobs(orders, r.id)})</option>
                            ))}
                          </select>
                          {isNew(o) && <button className="btn sm" onClick={() => autoAssign(o)}>Auto</button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="card">
          <h2>Fleet</h2>
          <div>
            {riders.map((r) => {
              const load = openJobs(orders, r.id)
              const live = orders.filter((o) => o.rider === r.id && o.status > 0 && o.status < 3).length
              return (
                <div className="rid" key={r.id}>
                  <span>
                    <span className={'dot' + (live ? ' on' : load ? ' as' : '')} />
                    <b>{r.label}</b> <span className="sub inline">· {r.driver}</span>
                  </span>
                  <span className="sub right">{live ? 'On a delivery' : load ? `${load} assigned` : 'Available'}</span>
                </div>
              )
            })}
          </div>

          <div className="sec"><h2>Cash close · 5:30 PM</h2></div>
          <div className="tot"><span>Fees earned</span><b>{money(fees)}</b></div>
          <div className="tot"><span>COD collected</span><b>{money(collected)}</b></div>
          <div className="tot"><span>Received from riders</span><b>{money(received)}</b></div>
          <div className="tot"><span>Still with riders</span><b className="lime">{money(collected - received)}</b></div>
          {riders.filter((r) => cashHeld(orders, r.id) > 0).map((r) => (
            <div className="rid" key={r.id}>
              <span>{r.label} <b>{money(cashHeld(orders, r.id))}</b></span>
              <button className="btn sm"
                onClick={() => run(() => receiveCash(r.id), `Cash received from ${r.name}`)}>
                Received
              </button>
            </div>
          ))}
        </aside>
      </div>

      <div className={'veil' + (sel ? ' on' : '')} onClick={() => setSelCode(null)} />
      <aside className={'drawer' + (sel ? ' on' : '')} role="dialog" aria-modal="true" aria-label="Order details">
        {sel && (
          <>
            <button className="x" onClick={() => setSelCode(null)} aria-label="Close">×</button>
            <span className="c big">{sel.code}</span> <StatusPill o={sel} />

            <div className="steps">
              {STATUS.map((name, i) => (
                <div key={name} className={i === 0 || (!isNew(sel) && i <= sel.status) ? 'd' : ''}>{name}</div>
              ))}
            </div>

            <div className="kv"><i>Pickup</i>{sel.pickup}</div>
            <div className="kv"><i>Drop-off</i>{sel.dropoff}</div>
            <div className="kv"><i>Receiver</i><a href={`tel:${sel.phone.replace(/\s/g, '')}`}>{sel.phone}</a></div>
            <div className="kv"><i>Vehicle and fee</i>{VEHICLES[sel.vehicle].label} · {money(sel.fee)} / ZiG {toZig(sel.fee)}</div>
            <div className="kv">
              <i>Cash on delivery</i>
              {Number(sel.cod) > 0
                ? `${money(sel.cod)}${sel.got !== null ? ` · collected ${money(sel.got)}` : ' · not yet collected'}`
                : sel.got !== null && Number(sel.got) > 0 ? `Prepaid · rider collected ${money(sel.got)}` : 'Prepaid'}
            </div>
            <div className="kv"><i>Rider</i>{sel.rider_name || 'Not assigned'}</div>

            {sel.status === 3 && (
              <div className="kv">
                <i>Proof of delivery</i>
                {sel.photo ? <img className="pod" alt="Delivery photo" src={sel.photo} /> : 'No photo attached.'}
              </div>
            )}

            <div className="row" style={{ marginTop: 16 }}>
              {isNew(sel) && <button className="btn" onClick={() => autoAssign(sel)}>Auto-assign best rider</button>}
              <a className="btn ghost" target="_blank" rel="noopener noreferrer"
                href={`https://wa.me/${sel.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`FlexGoo parcel ${sel.code}: ${STATUS[sel.status]}`)}`}>
                WhatsApp receiver
              </a>
            </div>
          </>
        )}
      </aside>
      {toast}
    </section>
  )
}