import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const MOBILE_QUERY = '(max-width: 850px)'
const isMobile = () => window.matchMedia(MOBILE_QUERY).matches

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

const services = [
  'Food & groceries',
  'Medicine & pharmacy',
  'Retail & e-commerce',
  'Parcel delivery',
]

const titles = [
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
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile())

  // Reset the sidebar when the window crosses the mobile breakpoint
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY)
    const sync = event => setSidebarOpen(!event.matches)
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  const closeSidebar = () => setSidebarOpen(false)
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
          <button className="sidebar-close" onClick={closeSidebar} aria-label="Close sidebar">
            <Icon name="close" />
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

            <button className="side-link" onClick={requireLogin}>
              <Icon name="business" />
              <span>For business</span>
            </button>
          </nav>

          <div className="sidebar-section">
            <p className="sidebar-heading">Services</p>
            <ul className="sidebar-services">
              {services.map(service => <li key={service}>{service}</li>)}
            </ul>
          </div>
        </div>

        <div className="sidebar-footer">
          <a className="side-link" href="mailto:support@flexgoo.com">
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
            <button className="sidebar-login-button" onClick={requireLogin}>
              Sign in or register
            </button>
          )}
        </div>
      </aside>

      <div className="flexgoo-main">
        <header className="main-topbar">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(open => !open)}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={sidebarOpen}
          >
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