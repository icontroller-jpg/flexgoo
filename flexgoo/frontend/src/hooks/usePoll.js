import { useCallback, useEffect, useRef, useState } from 'react'

// Loads data now, then refreshes every few seconds and when the tab regains focus.
export function usePoll(fn, ms = 8000) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const fnRef = useRef(fn)

  useEffect(() => {
    fnRef.current = fn
  })

  const refresh = useCallback(async () => {
    try {
      setData(await fnRef.current())
      setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, ms)
    const onVisible = () => document.visibilityState === 'visible' && refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh, ms])

  return { data, error, loading, refresh }
}
