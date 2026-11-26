import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Book from './Book.jsx'

// First visit: ask once. After that, go straight to the right place.
export default function Home() {
  const { user, intent } = useAuth()
  if (user?.role === 'rider') return <Navigate to="/rider" replace />
  if (!user && !intent) return <Navigate to="/welcome" replace />
  return <Book />
}