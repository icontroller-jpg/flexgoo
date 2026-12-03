import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { services } from '../api/services.js'

const MOBILE_QUERY = '(max-width: 850px)'
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

const STORAGE_KEY = 'flexgoo.sidebarOpen'
const savedOpen = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'false'
  } catch {
    return true
  }
}

const icons = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9" /><path d="M9 21v-7h6v7" /></>,
  track: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></>,
  parcel: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8" /><path d="M12 13v9" /></>,
  rider: <><circle cx="12" cy="5" r="2" /><path d="m8 21 2-7-3-3 3-4h4l3 4-3 3 2 7" /></>,
  dispatch: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></>,
  business: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3" /><path d="M3 12h18" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.8 1.4-1.8 3" /><path d="M12 17h.01" /></>,
  logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
  panel: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>,
  login: <><path d="m10 17 5-5-5-5" /><path d="M15 12H3" /><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></>,
  food: <><path d="M3 12h18a9 9 0 0 1-18 0Z" /><path d="M9 4v4" /><path d="M15 4v4" /></>,
  medicine: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8" /><path d="M8 12h8" /></>,
  retail: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></>,
  send: <><path d="m21 3-7 18-3-8-8-3 18-7Z" /><path d="m11 13 10-10" /></>,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
}

function Icon({ name, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name] || icons.help}
    </svg>
  )
}

const titles = [
  ...services.map(service => [`/services/${service.slug}`, service.name]),
  ['/admin', 'Dispatch'],
  ['/track', 'Track delivery'],
  ['/parcels', 'My parcels'],
  ['/rider', 'My jobs'],
  ['/welcome', 'Sign in'],
]

function MenuLink({ to, icon, children, end = false, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={children}
      className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
    >
      <Icon name={icon} />
      <span>{children}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile() && savedOpen())

  // Reset the sidebar when the window crosses the mobile breakpoint
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const sync = event => setSidebarOpen(!event.matches && savedOpen())
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const closeSidebar = () => setSidebarOpen(false)
  const toggleSidebar = () => {
    const next = !sidebarOpen
    setSidebarOpen(next)
    if (isMobile()) return
    try {
      localStorage.setItem(STORAGE_KEY, String(next))
    } catch {
      // storage unavailable: the choice lasts for this visit only
    }
  }

  // Escape closes the mobile drawer
  useEffect(() => {
    const onKey = event => {
      if (event.key === 'Escape' && isMobile()) setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // After navigating, close only on mobile, where the sidebar covers the page
  const closeOnMobile = () => {
    if (isMobile()) closeSidebar()
  }

  const requireLogin = () => {
    closeOnMobile()
    navigate('/welcome')
  }

  const handleLogout = () => {
    closeOnMobile()
    logout()
    navigate('/welcome')
  }

  const isAdmin = pathname.startsWith('/admin')
  const title = titles.find(([path]) => pathname.startsWith(path))?.[1] ?? 'Home'

  return (
    <div className={`flexgoo-app ${sidebarOpen ? 'sidebar-is-open' : 'sidebar-is-closed'}`}>
      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside className="flexgoo-sidebar">
        <div className="sidebar-brand-row">
          <NavLink to="/" className="sidebar-brand" onClick={closeOnMobile}>
            Flex<span>Goo</span>
          </NavLink>
          <button
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-expanded={sidebarOpen}
            title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <Icon name="panel" />
          </button>
        </div>

        <div className="sidebar-scroll">
          <nav className="sidebar-section" aria-label="Main">
            <MenuLink to="/" icon="home" end onClick={closeOnMobile}>Home</MenuLink>
            <MenuLink to="/track" icon="track" onClick={closeOnMobile}>Track delivery</MenuLink>

            {user?.role === 'customer' && (
              <MenuLink to="/parcels" icon="parcel" onClick={closeOnMobile}>My parcels</MenuLink>
            )}
            {user?.role === 'rider' && (
              <MenuLink to="/rider" icon="rider" onClick={closeOnMobile}>My jobs</MenuLink>
            )}
            {(user?.role === 'admin' || user?.role === 'dispatch') && (
              <MenuLink to="/admin" icon="dispatch" onClick={closeOnMobile}>Dispatch</MenuLink>
            )}

            <button className="side-link" onClick={requireLogin} title="For business">
              <Icon name="business" />
              <span>For business</span>
            </button>
          </nav>

          <nav className="sidebar-section" aria-label="Services">
            <p className="sidebar-heading">Services</p>
            {services.map(service => (
              <MenuLink
                key={service.slug}
                to={`/services/${service.slug}`}
                icon={service.icon}
                onClick={closeOnMobile}
              >
                {service.name}
              </MenuLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-footer">
          <a className="side-link" href="mailto:support@flexgoo.com" title="Help & support">
            <Icon name="help" />
            <span>Help & support</span>
          </a>

          {user ? (
            <div className="sidebar-account">
              <div className="account-avatar">{(user.name || 'U').charAt(0).toUpperCase()}</div>
              <div className="account-info">
                <strong>{user.name || 'Account'}</strong>
                <span>{user.role || 'customer'}</span>
              </div>
              <button
                className="account-logout"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <Icon name="logout" size={16} />
              </button>
            </div>
          ) : (
            <button className="sidebar-login-button" onClick={requireLogin} title="Sign in or register">
              <Icon name="login" size={16} />
              <span>Sign in or register</span>
            </button>
          )}
        </div>
      </aside>

      <div className="flexgoo-main">
        <header className="main-topbar">
          <button className="menu-button" onClick={toggleSidebar} aria-label="Open sidebar">
            <Icon name="menu" size={20} />
          </button>
          <strong className="page-title">{title}</strong>
        </header>

        <main className={`page flexgoo-content ${isAdmin ? 'wide' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}