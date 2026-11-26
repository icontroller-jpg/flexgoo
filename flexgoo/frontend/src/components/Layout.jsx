import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Layout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const wide = pathname.startsWith('/admin') ? ' wide' : ''

  return (
    <>
      <header className="app-header">
        <div className={'bar' + wide}>
          <div className="logo">
            FlexGoo<small>Parcels · Harare &amp; Bulawayo</small>
          </div>
          <nav>
            {user?.role !== 'rider' && <NavLink to="/" end>Book</NavLink>}
            <NavLink to="/track">Track</NavLink>
            {!user && <NavLink to="/welcome">Sign in</NavLink>}
            {user?.role === 'customer' && <NavLink to="/parcels">My parcels</NavLink>}
            {user?.role === 'rider' && <NavLink to="/rider">My jobs</NavLink>}
            {user?.role === 'dispatch' && <NavLink to="/admin">Dispatch</NavLink>}
            {user && (
              <>
                <span className="who">{user.name}</span>
                <button className="signout" onClick={logout}>Sign out</button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className={'page' + wide}>
        <Outlet />
      </main>
    </>
  )
}