
import { useState } from 'react'

export default function ShopLogo({ shop }) {
  const [missing, setMissing] = useState(false)

  const name = shop?.name || 'Shop'
  const slug = shop?.slug

  return (
    <span className="shop-logo" aria-hidden="true">
      {!slug || missing ? (
        name.charAt(0).toUpperCase()
      ) : (
        <img
          src={`/logos/${slug}.png`}
          alt=""
          loading="lazy"
          onError={() => setMissing(true)}
        />
      )}
    </span>
  )
}
