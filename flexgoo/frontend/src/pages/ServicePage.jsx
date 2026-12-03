
import { Link, Navigate, useParams } from 'react-router-dom'
import ShopLogo from '../components/ShopLogo.jsx'
import { services } from '../api/services.js'

export default function ServicePage() {
  const { slug } = useParams()
  const service = services.find(item => item.slug === slug)

  if (!service) return <Navigate to="/" replace />

  return (
    <section className="service">
      <div className="service-intro">
        <span className="sub">FLEXGOO SERVICES</span>
        <h1>{service.name}</h1>
        <p className="lead">{service.summary}</p>
      </div>

      {service.businesses?.length > 0 && (
        <section className="service-section">
          <div className="hd between">
            <h2>Available businesses</h2>
            <span className="pill">
              {service.businesses.length} businesses
            </span>
          </div>

          <p className="muted">
            Choose a business to explore its products and services.
          </p>

          <div className="businesses">
            {service.businesses.map(shop => (
              <Link
                to={`/services/${service.slug}/${shop.slug}`}
                className="card business-card"
                key={shop.slug}
              >
                <ShopLogo shop={shop} />

                <div className="business-info">
                  <strong>{shop.name}</strong>
                  <span className="sub">{shop.type}</span>
                </div>

                <span className="business-arrow">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {service.items?.length > 0 && (
        <section className="service-section">
          <h2>What you can send</h2>

          <div className="service-items">
            {service.items.map(item => (
              <span className="pill" key={item}>{item}</span>
            ))}
          </div>
        </section>
      )}

      {service.steps?.length > 0 && (
        <section className="service-section">
          <h2>How it works</h2>

          <div className="service-steps">
            {service.steps.map(([title, description], index) => (
              <div className="card" key={title}>
                <span className="pill">STEP {index + 1}</span>
                <h3>{title}</h3>
                <p className="muted">{description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {service.slug === 'parcel-delivery' && (
        <section className="card service-cta">
          <h2>Ready to send a parcel?</h2>
          <p className="muted">
            Book a pickup, select your delivery vehicle and track
            your parcel from collection to arrival.
          </p>
          <Link to="/" className="btn">
            Book a delivery →
          </Link>
        </section>
      )}
    </section>
  )
}
