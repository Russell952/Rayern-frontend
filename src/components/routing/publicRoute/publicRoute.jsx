import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from '../../../context/authContext.jsx'
import BarLoader from '../../barLoader/barLoader.jsx'

export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <BarLoader />
        Loading Rayern...
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}