
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Book from './Book.jsx'

export default function Home() {
  const { user } = useAuth()

  if (user?.role === 'rider') {
    return <Navigate to="/rider" replace />
  }

  return <Book />
}
