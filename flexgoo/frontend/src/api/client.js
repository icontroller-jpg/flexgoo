
const ROOT = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

const BASE = ROOT.endsWith('/api') ? ROOT : `${ROOT}/api`;

const ACCESS = 'flexgoo_access';
const REFRESH = 'flexgoo_refresh';
const USER = 'flexgoo_user';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const session = {
  get user() {
    try {
      return JSON.parse(localStorage.getItem(USER));
    } catch {
      return null;
    }
  },

  set(data) {
    localStorage.setItem(ACCESS, data.access);
    localStorage.setItem(REFRESH, data.refresh);
    localStorage.setItem(USER, JSON.stringify(data.user));
  },

  setUser(user) {
    localStorage.setItem(USER, JSON.stringify(user));
  },

  clear() {
    [ACCESS, REFRESH, USER].forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};

// Convert Django error responses into readable messages.
function message(data, status) {
  if (!data) return `Request failed (${status})`;
  if (typeof data === 'string') return data;
  if (data.detail) return String(data.detail);

  const first = Object.values(data)[0];

  return Array.isArray(first)
    ? String(first[0])
    : String(first);
}

// Prevent multiple simultaneous token refresh requests.
let refreshing = null;

function refreshToken() {
  const refresh = localStorage.getItem(REFRESH);

  if (!refresh) return Promise.resolve(false);

  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh }),
    })
      .then(async (response) => {
        if (!response.ok) return false;

        const data = await response.json();

        localStorage.setItem(ACCESS, data.access);

        if (data.refresh) {
          localStorage.setItem(REFRESH, data.refresh);
        }

        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshing = null;
      });
  }

  return refreshing;
}

async function request(
  path,
  {
    method = 'GET',
    body,
    auth = true,
    retry = true,
  } = {}
) {
  // Ensure API paths start with exactly one slash.
  const normalizedPath = `/${String(path).replace(/^\/+/, '')}`;

  const headers = {};
  const isForm = body instanceof FormData;

  if (body && !isForm) {
    headers['Content-Type'] = 'application/json';
  }

  const token = localStorage.getItem(ACCESS);

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${BASE}${normalizedPath}`, {
      method,
      headers,
      body: body
        ? (isForm ? body : JSON.stringify(body))
        : undefined,
    });
  } catch {
    throw new ApiError(
      'Can’t reach the server. Check your connection.',
      0
    );
  }

  // Refresh expired access tokens and retry once.
  if (response.status === 401 && auth) {
    if (retry && await refreshToken()) {
      return request(path, {
        method,
        body,
        auth,
        retry: false,
      });
    }

    session.clear();
    window.dispatchEvent(new Event('flexgoo:logout'));
  }

  const data = response.status === 204
    ? null
    : await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      message(data, response.status),
      response.status
    );
  }

  return data;
}

export const api = {
  get: (path, opts) => request(path, opts),

  post: (path, body, opts) =>
    request(path, {
      ...opts,
      method: 'POST',
      body,
    }),

  patch: (path, body, opts) =>
    request(path, {
      ...opts,
      method: 'PATCH',
      body,
    }),
};
