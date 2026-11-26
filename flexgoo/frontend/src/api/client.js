const ROOT = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
const BASE = ROOT.endsWith('/api') ? ROOT : `${ROOT}/api`
const ACCESS = 'flexgoo_access'
const REFRESH = 'flexgoo_refresh'
const USER = 'flexgoo_user'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export const session = {
  get user() {
    try { return JSON.parse(localStorage.getItem(USER)) } catch { return null }
  },
  set(data) {
    localStorage.setItem(ACCESS, data.access)
    localStorage.setItem(REFRESH, data.refresh)
    localStorage.setItem(USER, JSON.stringify(data.user))
  },
  setUser(user) {
    localStorage.setItem(USER, JSON.stringify(user))
  },
  clear() {
    ;[ACCESS, REFRESH, USER].forEach((k) => localStorage.removeItem(k))
  },
}

// Turns Django's error shapes into one readable sentence
function message(data, status) {
  if (!data) return `Request failed (${status})`
  if (typeof data === 'string') return data
  if (data.detail) return String(data.detail)
  const first = Object.values(data)[0]
  return Array.isArray(first) ? String(first[0]) : String(first)
}

let refreshing = null
function refreshToken() {
  const refresh = localStorage.getItem(REFRESH)
  if (!refresh) return Promise.resolve(false)
  if (!refreshing) {
    refreshing = fetch(`${BASE}/api/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
      .then(async (r) => {
        if (!r.ok) return false
        const d = await r.json()
        localStorage.setItem(ACCESS, d.access)
        if (d.refresh) localStorage.setItem(REFRESH, d.refresh)
        return true
      })
      .catch(() => false)
      .finally(() => { refreshing = null })
  }
  return refreshing
}

async function request(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = {}
  const isForm = body instanceof FormData
  if (body && !isForm) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem(ACCESS)
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError('Can’t reach the server. Check your connection.', 0)
  }

  if (res.status === 401 && auth) {
    if (retry && (await refreshToken())) {
      return request(path, { method, body, auth, retry: false })
    }
    session.clear()
    window.dispatchEvent(new Event('flexgoo:logout'))
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(message(data, res.status), res.status)
  return data
}

export const api = {
  get: (path, opts) => request(path, opts),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
}