import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FullscreenState } from '../ui/FullscreenState'

export function GuestRoute() {
  const { loading, session, configured } = useAuth()
  const location = useLocation()

  if (configured && loading) {
    return <FullscreenState title="Restoring your session" message="Checking the secure sign-in on this device." />
  }

  if (session) {
    const from = (location.state as { from?: string } | null)?.from
    const destination = from && from.startsWith('/') ? from : '/board'
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}

export function ProtectedRoute() {
  const { loading, session, configured } = useAuth()
  const location = useLocation()

  if (!configured) {
    return (
      <FullscreenState
        spinning={false}
        title="Connect Supabase"
        message="Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, restart the dev server, and run supabase/migrations/001_profiles.sql in the SQL editor."
      />
    )
  }

  if (loading) {
    return <FullscreenState title="Restoring your session" message="Opening your board." />
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
