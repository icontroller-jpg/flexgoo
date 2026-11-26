import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const HOME = { rider: '/rider', dispatch: '/admin', customer: '/' }

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/welcome" replace />
  if (user.role !== role) return <Navigate to={HOME[user.role] || '/'} replace />
  return children
}