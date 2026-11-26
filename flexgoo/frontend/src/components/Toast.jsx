import { useCallback, useRef, useState } from 'react'

export function useToast() {
  const [msg, setMsg] = useState('')
  const timer = useRef(null)

  const show = useCallback((text) => {
    setMsg(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(''), 2200)
  }, [])

  const toast = (
    <div className={'toast' + (msg ? ' on' : '')} role="status">
      {msg}
    </div>
  )

  return { show, toast }
}
