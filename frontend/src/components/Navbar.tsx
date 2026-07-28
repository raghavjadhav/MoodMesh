import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { signOutCounselor, useCounselorAuth } from '@/lib/auth'

interface NavbarProps {
  sessionToken: string
}

export default function Navbar({ sessionToken }: Readonly<NavbarProps>) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { isAuthenticated, user } = useCounselorAuth()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/checkin', label: 'Check-in' },
    { path: '/privacy', label: 'Privacy' },
    ...(isAuthenticated
      ? [
          { path: '/dashboard', label: 'Dashboard' },
          { path: '/alerts', label: 'Alerts' },
          { path: '/insight', label: 'Insight' },
          { path: '/responses', label: 'Responses' },
          { path: '/privacy-guard', label: 'Privacy Guard' },
        ]
      : [{ path: '/counselor-login', label: 'Counselor Login' }]),
  ]

  const handleLogout = async () => {
    await signOutCounselor()
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="relative max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="font-sora text-xl font-bold text-text-primary">
            MoodMesh
          </span>
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse-dot" />
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`relative font-inter text-sm transition-colors duration-200 ${
                location.pathname === link.path
                  ? 'text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {link.label}
              {location.pathname === link.path && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"
                />
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden sm:block font-mono text-xs text-secondary px-3 py-1 rounded-full glass">
            {sessionToken}
          </span>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex px-3 py-1 text-xs rounded-full border border-white/15 text-text-secondary hover:text-text-primary hover:bg-white/10 transition-colors"
            >
              Logout {user?.email ? `(${user.email})` : ''}
            </button>
          )}

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-text-primary transition hover:bg-white/10 md:hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            <span className="sr-only">Toggle navigation menu</span>
            <span
              className={`block h-[2px] w-5 bg-current transition-transform duration-200 ${
                menuOpen ? 'translate-y-[6px] rotate-45' : ''
              }`}
            />
            <span
              className={`block h-[2px] w-5 bg-current transition-opacity duration-200 mt-1.5 ${
                menuOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`block h-[2px] w-5 bg-current transition-transform duration-200 mt-1.5 ${
                menuOpen ? '-translate-y-[6px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`absolute inset-x-0 top-full z-40 overflow-hidden border-t border-white/10 bg-background/95 backdrop-blur-xl md:hidden ${
            menuOpen ? 'block' : 'hidden'
          }`}
        >
          <div className="flex flex-col gap-4 px-6 py-5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-inter text-sm transition-colors duration-200 ${
                  location.pathname === link.path
                    ? 'text-text-primary'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="font-inter text-left text-sm text-text-secondary hover:text-text-primary"
              >
                Logout
              </button>
            )}
            <span className="font-mono text-xs text-secondary px-3 py-2 rounded-full glass inline-block">
              {sessionToken}
            </span>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}
