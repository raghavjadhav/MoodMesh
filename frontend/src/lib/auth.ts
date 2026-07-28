import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { requireSupabaseClient } from '@/lib/supabase'

export async function signInCounselor(email: string, password: string) {
  const client = requireSupabaseClient()
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw error
  return data
}

export async function signOutCounselor() {
  const client = requireSupabaseClient()
  const { error } = await client.auth.signOut()
  if (error) throw error
}

export async function getCounselorSession() {
  const client = requireSupabaseClient()
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  return data.session
}

export async function getCounselorAccessToken() {
  const session = await getCounselorSession()
  return session?.access_token || null
}

export function useCounselorAuth() {
  const [isLoading, setIsLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    const client = requireSupabaseClient()

    let isMounted = true
    client.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session)
        setIsLoading(false)
      }
    })

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setIsLoading(false)
    })

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  return {
    isLoading,
    session,
    user: session?.user || null,
    isAuthenticated: Boolean(session?.access_token),
  }
}
