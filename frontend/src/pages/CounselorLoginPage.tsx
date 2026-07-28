import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import PageTransition from '@/components/PageTransition'
import { signInCounselor } from '@/lib/auth'

interface LocationState {
  from?: string
}

export default function CounselorLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const state = location.state as LocationState | null
  const redirectTo = state?.from || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await signInCounselor(email.trim(), password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError((err as Error).message || 'Unable to sign in')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-background pt-24 pb-16 px-6">
        <div className="max-w-md mx-auto glass rounded-3xl p-8">
          <h1 className="font-sora text-3xl font-semibold text-text-primary mb-2">Counselor Login</h1>
          <p className="text-text-secondary text-sm mb-8">
            Sign in with your Supabase Auth counselor account to access analytics.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="counselor-email" className="block text-sm text-text-secondary mb-2">
                Email
              </label>
              <input
                id="counselor-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full bg-surface border border-white/10 rounded-xl p-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="counselor@college.edu"
              />
            </div>

            <div>
              <label htmlFor="counselor-password" className="block text-sm text-text-secondary mb-2">
                Password
              </label>
              <input
                id="counselor-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full bg-surface border border-white/10 rounded-xl p-3 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                placeholder="Enter your password"
              />
            </div>

            {error && <p className="text-danger text-sm">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-full btn-gradient text-white font-semibold disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </PageTransition>
  )
}
