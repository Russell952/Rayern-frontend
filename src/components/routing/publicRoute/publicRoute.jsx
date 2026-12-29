import { Navigate, Outlet } from 'react-router-dom'

import { useAuth } from '../../../context/authContext.jsx'
import BarLoader from '../../barLoader/barLoader.jsx'

export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="route-loading">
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
