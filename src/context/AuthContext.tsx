import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { toAuthError } from '../lib/authErrors'
import { metadataName } from '../lib/profile'
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase'
import type { Profile, SignUpResult } from '../types'

type AuthContextValue = {
  configured: boolean
  loading: boolean
  session: Session | null
  user: User | null
  profile: Profile | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: { fullName: string; email: string; password: string }) => Promise<SignUpResult>
  signOut: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<void>
  resendConfirmation: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  updateProfile: (fullName: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const profileColumns = 'id, full_name, email, created_at, updated_at'

async function fetchProfile(user: User): Promise<Profile | null> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('profiles')
    .select(profileColumns)
    .eq('id', user.id)
    .maybeSingle()

  if (error) return null
  if (data) return data

  const { data: inserted, error: insertError } = await client
    .from('profiles')
    .insert({
      id: user.id,
      full_name: metadataName(user) || null,
      email: user.email ?? null,
    })
    .select(profileColumns)
    .maybeSingle()

  if (insertError) return null
  return inserted
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  const refreshProfile = useCallback(async (user: User) => {
    const next = await fetchProfile(user)
    setProfile(next)
  }, [])

  useEffect(() => {
    const client = supabase
    if (!client) return

    let settled = false
    const settle = (next: Session | null) => {
      setSession(next)
      if (!settled) {
        settled = true
        setLoading(false)
      }
      if (next?.user) void refreshProfile(next.user)
      else setProfile(null)
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, next) => {
      settle(next)
    })

    const hasAuthParams =
      window.location.search.includes('code=') || window.location.hash.includes('access_token')

    if (!hasAuthParams) {
      void client.auth.getSession().then(({ data }) => settle(data.session))
    }

    const timeout = window.setTimeout(() => {
      void client.auth.getSession().then(({ data }) => settle(data.session))
    }, 8000)

    return () => {
      window.clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [refreshProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    const client = requireSupabase()
    const { error } = await client.auth.signInWithPassword({ email, password })
    if (error) throw toAuthError(error)
  }, [])

  const signUp = useCallback(async (input: { fullName: string; email: string; password: string }) => {
    const client = requireSupabase()
    const { data, error } = await client.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: { full_name: input.fullName },
      },
    })
    if (error) throw toAuthError(error)
    return { needsEmailConfirmation: !data.session }
  }, [])

  const signOut = useCallback(async () => {
    const client = requireSupabase()
    const { error } = await client.auth.signOut()
    if (error) throw toAuthError(error)
    setProfile(null)
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    const client = requireSupabase()
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw toAuthError(error)
  }, [])

  const resendConfirmation = useCallback(async (email: string) => {
    const client = requireSupabase()
    const { error } = await client.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) throw toAuthError(error)
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    const client = requireSupabase()
    const { error } = await client.auth.updateUser({ password })
    if (error) throw toAuthError(error)
  }, [])

  const updateProfile = useCallback(async (fullName: string) => {
    const client = requireSupabase()
    const user = (await client.auth.getUser()).data.user
    if (!user) throw new Error('Sign in again to update your account.')

    const { error: authError } = await client.auth.updateUser({ data: { full_name: fullName } })
    if (authError) throw toAuthError(authError)

    const { data, error } = await client
      .from('profiles')
      .update({ full_name: fullName })
      .eq('id', user.id)
      .select(profileColumns)
      .maybeSingle()

    if (!error && data) setProfile(data)
    else {
      setProfile((current) =>
        current ? { ...current, full_name: fullName } : current,
      )
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      profile,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      resendConfirmation,
      updatePassword,
      updateProfile,
    }),
    [
      loading,
      session,
      profile,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      resendConfirmation,
      updatePassword,
      updateProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
