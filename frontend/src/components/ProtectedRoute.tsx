import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useCounselorAuth } from '@/lib/auth'

interface ProtectedRouteProps {
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation()
  const { isLoading, isAuthenticated } = useCounselorAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-text-secondary">
        Checking counselor access...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/counselor-login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
