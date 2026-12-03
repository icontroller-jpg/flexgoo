import { useState } from 'react'

// Shows public/logos/<slug>.png, or the first letter if that file is missing
export default function ShopLogo({ shop }) {
  const [missing, setMissing] = useState(false)

  return (
    <span className="shop-logo" aria-hidden="true">
      {missing ? (
        shop.name.charAt(0)
      ) : (
        <img src={`/logos/${shop.slug}.png`} alt="" onError={() => setMissing(true)} />
      )}
    </span>
  )
}