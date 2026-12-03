
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import ShopLogo from '../components/ShopLogo.jsx'
import { services } from '../api/services.js'

const money = cents => `$${(cents / 100).toFixed(2)}`

function Shop({ service, shop }) {
  const storageKey = `flexgoo.cart.${shop.slug}`

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey)) || {}
    } catch {
      return {}
    }
  })

  const change = (id, step) => {
    const next = {
      ...cart,
      [id]: Math.max(0, (cart[id] || 0) + step),
    }

    if (!next[id]) delete next[id]

    setCart(next)

    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Cart remains available in React state.
    }
  }

  const categories = [
    ...new Set(shop.products.map(product => product.category || '')),
  ]

  const lines = shop.products.filter(product => cart[product.id])

  const total = lines.reduce(
    (sum, product) => sum + product.price * cart[product.id],
    0
  )

  return (
    <div className="shop">
      <Link className="back" to={`/services/${service.slug}`}>
        ← {service.name}
      </Link>

      <div className="shop-head">
        <ShopLogo shop={shop} />
        <div>
          <h1>{shop.name}</h1>
          <span className="muted">{shop.type}</span>
        </div>
      </div>

      {shop.products.length === 0 ? (
        <p className="card empty">
          Items from this business are not available yet.
        </p>
      ) : (
        <div className="shop-body">
          <div>
            {categories.map(category => (
              <section className="menu-section" key={category}>
                {category && <h2>{category}</h2>}

                <ul className="products">
                  {shop.products
                    .filter(
                      product => (product.category || '') === category
                    )
                    .map(product => (
                      <li className="card" key={product.id}>
                        <b>{product.name}</b>

                        <span className="muted">
                          {money(product.price)}
                        </span>

                        {cart[product.id] ? (
                          <div className="stepper">
                            <button
                              className="btn ghost sm"
                              onClick={() => change(product.id, -1)}
                              aria-label={`Remove one ${product.name}`}
                            >
                              −
                            </button>

                            <span>{cart[product.id]}</span>

                            <button
                              className="btn ghost sm"
                              onClick={() => change(product.id, 1)}
                              aria-label={`Add one ${product.name}`}
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn ghost sm"
                            onClick={() => change(product.id, 1)}
                          >
                            Add
                          </button>
                        )}
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="card cart">
            <h2>Your order</h2>

            {lines.length === 0 && (
              <p className="muted">No items yet.</p>
            )}

            {lines.map(product => (
              <div className="tot" key={product.id}>
                <span>
                  {cart[product.id]} × {product.name}
                </span>

                <span>
                  {money(product.price * cart[product.id])}
                </span>
              </div>
            ))}

            <div className="tot cart-total">
              <b>Subtotal</b>
              <b>{money(total)}</b>
            </div>

            <button className="btn big" disabled>
              Checkout coming soon
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}

export default function ShopPage() {
  const { slug, shopSlug } = useParams()

  const service = services.find(item => item.slug === slug)

  const shop = service?.businesses?.find(
    item => item.slug === shopSlug
  )

  if (!shop) {
    return (
      <Navigate
        to={service ? `/services/${slug}` : '/'}
        replace
      />
    )
  }

  return (
    <Shop
      key={shop.slug}
      service={service}
      shop={shop}
    />
  )
}
