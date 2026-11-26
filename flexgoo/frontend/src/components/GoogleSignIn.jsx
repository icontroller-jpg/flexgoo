import { useEffect, useRef } from 'react'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

// Shows the Google button and the One Tap prompt together.
export default function GoogleSignIn({ onCredential }) {
  const box = useRef(null)
  const callback = useRef(onCredential)

  useEffect(() => {
    callback.current = onCredential
  })

  useEffect(() => {
    if (!CLIENT_ID) return undefined
    let timer
    const start = () => {
      const g = window.google?.accounts?.id
      if (!g) return false
      g.initialize({
        client_id: CLIENT_ID,
        callback: (res) => callback.current(res.credential),
        cancel_on_tap_outside: false,
      })
      g.renderButton(box.current, {
        theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 320,
      })
      g.prompt() // One Tap
      return true
    }
    if (!start()) {
      timer = setInterval(() => start() && clearInterval(timer), 200)
    }
    return () => {
      clearInterval(timer)
      window.google?.accounts?.id?.cancel()
    }
  }, [])

  if (!CLIENT_ID) {
    return (
      <p className="err">
        Google sign-in isn’t set up: add VITE_GOOGLE_CLIENT_ID to .env and restart the frontend.
      </p>
    )
  }
  return <div ref={box} className="gbtn" />
}