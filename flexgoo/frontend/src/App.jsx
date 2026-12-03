import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RiderGate from './components/RiderGate.jsx'
import Home from './pages/Home.jsx'
import Welcome from './pages/Welcome.jsx'
import Track from './pages/Track.jsx'
import MyParcels from './pages/MyParcels.jsx'
import Rider from './pages/Rider.jsx'
import Admin from './pages/Admin.jsx'
import ServicePage from './pages/ServicePage.jsx'
import ShopPage from './pages/ShopPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="welcome" element={<Welcome />} />
        <Route path="services/:slug" element={<ServicePage />} />
        <Route path="services/:slug/:shopSlug" element={<ShopPage />} />
        <Route path="track" element={<Track />} />
        <Route path="track/:code" element={<Track />} />
        <Route path="parcels" element={<ProtectedRoute role="customer"><MyParcels /></ProtectedRoute>} />
        <Route path="rider" element={<ProtectedRoute role="rider"><RiderGate><Rider /></RiderGate></ProtectedRoute>} />
        <Route path="admin" element={<ProtectedRoute role="admin"><Admin /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}