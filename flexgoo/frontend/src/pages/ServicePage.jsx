import { Link, Navigate, useParams } from 'react-router-dom'
import ShopLogo from '../components/ShopLogo.jsx'
import { services } from '../api/services.js'

export default function ServicePage() {
  const { slug } = useParams()
  const service = services.find(item => item.slug === slug)

  if (!service) return <Navigate to="/" replace />

  return (
    <div className="service">
      <h1>{service.name}</h1>
      <p className="lead">{service.summary}</p>

      <div className="row">
        <Link className="btn" to="/">Book a delivery</Link>
        <Link className="btn ghost" to="/track">Track delivery</Link>
      </div>

      {service.businesses && (
        <>
          <h2>Order from</h2>
          <ul className="businesses">
            {service.businesses.map(business => (
              <li key={business.name}>
                <Link className="card" to={`/services/${service.slug}/${business.slug}`}>
                  <ShopLogo shop={business} />
                  <b>{business.name}</b>
                  <span className="muted">{business.type}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>What you can send</h2>
      <ul className="service-items">
        {service.items.map(item => <li key={item}>{item}</li>)}
      </ul>

      <h2>How it works</h2>
      <ol className="service-steps">
        {service.steps.map(([title, text], index) => (
          <li className="card" key={title}>
            <span className="muted">Step {index + 1}</span>
            <b>{title}</b>
            <p className="muted">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}