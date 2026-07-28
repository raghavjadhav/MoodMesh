import { useState, useEffect } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import CustomCursor from '@/components/CustomCursor'
import Navbar from '@/components/Navbar'
import LoadingPage from '@/pages/LoadingPage'
import LandingPage from '@/pages/LandingPage'
import CheckinPage from '@/pages/CheckinPage'
import SuccessPage from '@/pages/SuccessPage'
import PrivacyPage from '@/pages/PrivacyPage'
import DashboardPage from '@/pages/DashboardPage'
import AlertsPage from '@/pages/AlertsPage'
import InsightPage from '@/pages/InsightPage'
import PrivacyGuardPage from '@/pages/PrivacyGuardPage'
import ResponsesPage from '@/pages/ResponsesPage'
import CounselorLoginPage from '@/pages/CounselorLoginPage'
import ProtectedRoute from '@/components/ProtectedRoute'
import PwaInstallPrompt from '@/components/PwaInstallPrompt'
import { generateSessionToken } from '@/lib/utils'

function App() {
  const location = useLocation()
  const [sessionToken] = useState(generateSessionToken())
  const isBrowser = globalThis.window !== undefined
  const isTouchMobile = () =>
    isBrowser && (globalThis.window.innerWidth < 768 || 'ontouchstart' in globalThis.window)

  const [isMobile, setIsMobile] = useState(() => isTouchMobile())
  const [showLoading, setShowLoading] = useState(() => {
    if (typeof window !== 'undefined') {
      return !sessionStorage.getItem('hasVisited')
    }
    return true
  })

  useEffect(() => {
    // Keep mobile detection only for cursor behavior.
    const checkMobile = () => {
      const mobile = isTouchMobile()
      setIsMobile(mobile)
    }

    if (!isBrowser) {
      return
    }

    checkMobile()
    globalThis.window.addEventListener('resize', checkMobile)
    return () => globalThis.window.removeEventListener('resize', checkMobile)
  }, [isBrowser])

  useEffect(() => {
    if (typeof window !== 'undefined' && !sessionStorage.getItem('hasVisited')) {
      sessionStorage.setItem('hasVisited', 'true')
    }
    
    if (location.pathname !== '/loading') {
      setShowLoading(false)
    }
  }, [location.pathname])

  const isLoadingPage = location.pathname === '/loading'

  return (
    <div className="min-h-screen bg-background">
      {/* Custom cursor - only on desktop */}
      {!isMobile && <CustomCursor />}

      {/* Navbar - hidden on loading page */}
      {!isLoadingPage && !showLoading && (
        <Navbar sessionToken={sessionToken} />
      )}

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/loading"
            element={<LoadingPage />}
          />
          <Route
            path="/"
            element={
              showLoading ? (
                <Navigate to="/loading" replace />
              ) : (
                <LandingPage />
              )
            }
          />
          <Route path="/checkin" element={<CheckinPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/counselor-login" element={<CounselorLoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alerts"
            element={
              <ProtectedRoute>
                <AlertsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insight"
            element={
              <ProtectedRoute>
                <InsightPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/privacy-guard"
            element={
              <ProtectedRoute>
                <PrivacyGuardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/responses"
            element={
              <ProtectedRoute>
                <ResponsesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/response"
            element={<Navigate to="/responses" replace />}
          />
          <Route
            path="/single-responses"
            element={<Navigate to="/responses" replace />}
          />
        </Routes>
      </AnimatePresence>

      <PwaInstallPrompt />
    </div>
  )
}

export default App
