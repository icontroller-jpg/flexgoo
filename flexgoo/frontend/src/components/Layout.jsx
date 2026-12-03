
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Icon({ name, size = 19 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  const icons = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9" /><path d="M9 21v-7h6v7" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    track: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="M12 3v6" /></>,
    parcel: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5" /><path d="M3 8v9l9 5 9-5V8" /><path d="M12 13v9" /></>,
    rider: <><circle cx="12" cy="5" r="2" /><path d="m8 21 2-7-3-3 3-4h4l3 4-3 3 2 7" /><path d="M7 14h10" /></>,
    dispatch: <><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="5" rx="1.5" /><rect x="13" y="10" width="8" height="11" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /></>,
    food: <><path d="M3 11h18" /><path d="M5 11a7 7 0 0 1 14 0" /><path d="M5 11v2a7 7 0 0 0 14 0v-2" /><path d="M8 18v2" /><path d="M16 18v2" /><path d="M12 3V2" /></>,
    medicine: <><path d="M10 3h4v5h5v4h-5v5h-4v-5H5V8h5V3Z" /><rect x="3" y="3" width="18" height="18" rx="3" /></>,
    retail: <><path d="M3 9h18l-2 12H5L3 9Z" /><path d="m5 9 2-6h10l2 6" /><path d="M9 13v3" /><path d="M15 13v3" /></>,
    business: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3" /><path d="M3 12h18" /><path d="M10 12v2h4v-2" /></>,
    bulk: <><path d="M3 7h18" /><path d="M5 7v13h14V7" /><path d="M8 7V4h8v3" /><path d="M8 12h8" /><path d="M8 16h5" /></>,
    orders: <><path d="M8 3h8l4 4v14H4V3h4Z" /><path d="M8 3v5h8V3" /><path d="M8 13h8" /><path d="M8 17h8" /></>,
    analytics: <><path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 6-7" /><path d="M16 6h4v4" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.8 1.4-1.8 3" /><path d="M12 17h.01" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
  }

  return <svg {...common}>{icons[name] || icons.help}</svg>
}

const categories = [
  { icon: 'food', name: 'Food & groceries', description: 'Restaurants, groceries and essentials' },
  { icon: 'medicine', name: 'Medicine & pharmacy', description: 'Pharmacies and health products' },
  { icon: 'retail', name: 'Retail & e-commerce', description: 'Retailers and online stores' },
  { icon: 'parcel', name: 'Parcel delivery', description: 'Send and receive packages' },
]

function MenuLink({ to, icon, children, end = false, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
    >
      <span className="side-icon"><Icon name={icon} /></span>
      <span>{children}</span>
    </NavLink>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const closeSidebar = () => setSidebarOpen(false)
  const toggleSidebar = () => setSidebarOpen(open => !open)

  const requireLogin = () => {
    closeSidebar()
    navigate('/welcome')
  }

  const handleLogout = () => {
    closeSidebar()
    logout()
    navigate('/welcome')
  }

  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className={`flexgoo-app ${sidebarOpen ? 'sidebar-is-open' : 'sidebar-is-closed'}`}>

      {sidebarOpen && (
        <button
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside className={`flexgoo-sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>

        <div className="sidebar-brand-row">
          <NavLink to="/" className="sidebar-brand" onClick={closeSidebar}>
            <span className="brand-symbol">F</span>
            <span className="brand-name">
              FlexGoo
              <small>Delivery made simple</small>
            </span>
          </NavLink>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="sidebar-scroll">

          <div className="sidebar-section">
            <p className="sidebar-heading">MENU</p>

            <MenuLink to="/" icon="home" end onClick={closeSidebar}>
              Home
            </MenuLink>

            <MenuLink to="/" icon="plus" onClick={closeSidebar}>
              Book a delivery
            </MenuLink>

            <MenuLink to="/track" icon="track" onClick={closeSidebar}>
              Track delivery
            </MenuLink>

            {user?.role === 'customer' && (
              <MenuLink to="/parcels" icon="parcel" onClick={closeSidebar}>
                My parcels
              </MenuLink>
            )}

            {user?.role === 'rider' && (
              <MenuLink to="/rider" icon="rider" onClick={closeSidebar}>
                My jobs
              </MenuLink>
            )}

            {(user?.role === 'admin' || user?.role === 'dispatch') && (
              <MenuLink to="/admin" icon="dispatch" onClick={closeSidebar}>
                Dispatch
              </MenuLink>
            )}
          </div>

          <div className="sidebar-section">
            <p className="sidebar-heading">OUR SERVICES</p>

            <div className="sidebar-category-list">
              {categories.map(category => (
                <div className="sidebar-category" key={category.name}>
                  <span className="category-icon">
                    <Icon name={category.icon} size={18} />
                  </span>
                  <span className="category-text">
                    <strong>{category.name}</strong>
                    <small>{category.description}</small>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-heading">BUSINESS</p>

            {[
              { icon: 'business', label: 'Business dashboard' },
              { icon: 'bulk', label: 'Bulk deliveries' },
              { icon: 'orders', label: 'Order management' },
              { icon: 'analytics', label: 'Business analytics' },
              { icon: 'plus', label: 'Become a partner' },
            ].map(item => (
              <button
                className="side-link side-action"
                key={item.label}
                onClick={requireLogin}
              >
                <span className="side-icon"><Icon name={item.icon} /></span>
                <span>{item.label}</span>
                <span className="login-indicator"><Icon name="arrow" size={14} /></span>
              </button>
            ))}
          </div>

          <div className="sidebar-section">
            <p className="sidebar-heading">SUPPORT</p>
            <a className="side-link" href="mailto:support@flexgoo.com">
              <span className="side-icon"><Icon name="help" /></span>
              <span>Help & support</span>
            </a>
          </div>
        </div>

        <div className="sidebar-footer">
          {user ? (
            <div className="sidebar-account">
              <div className="account-avatar">
                {(user.name || 'U').charAt(0).toUpperCase()}
              </div>

              <div className="account-info">
                <strong>{user.name || 'Account'}</strong>
                <small>{user.role || 'Customer'}</small>
              </div>

              <button
                className="account-logout"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <Icon name="logout" size={17} />
              </button>
            </div>
          ) : (
            <button className="sidebar-login-button" onClick={requireLogin}>
              Sign in / Register
              <Icon name="arrow" size={17} />
            </button>
          )}

          <p className="sidebar-copyright">
            © {new Date().getFullYear()} FlexGoo
          </p>
        </div>
      </aside>

      <div className="flexgoo-main">
        <header className="main-topbar">
          <div className="main-topbar-left">
            <button
              className="sidebar-toggle"
              onClick={toggleSidebar}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <Icon name="close" size={20} /> : '☰'}
            </button>

            <div className="breadcrumb">
              <span>FlexGoo</span>
              <span className="breadcrumb-divider">/</span>
              <strong>
                {isAdmin
                  ? 'Dispatch'
                  : location.pathname.startsWith('/track')
                    ? 'Track delivery'
                    : location.pathname.startsWith('/parcels')
                      ? 'My parcels'
                      : location.pathname.startsWith('/rider')
                        ? 'Rider'
                        : 'Home'}
              </strong>
            </div>
          </div>

          <div className="main-topbar-right">
            <span className="service-status">
              <span className="status-dot" />
              Services available
            </span>

            {!user ? (
              <button className="topbar-login" onClick={requireLogin}>
                Sign in
              </button>
            ) : (
              <div className="topbar-user">{user.name || 'Account'}</div>
            )}
          </div>
        </header>

        <main className={`page flexgoo-content ${isAdmin ? 'wide' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
