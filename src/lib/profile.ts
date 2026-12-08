import type { User } from '@supabase/supabase-js'
import type { Profile } from '../types'

export function metadataName(user: User | null): string {
  const value = user?.user_metadata?.full_name
  return typeof value === 'string' ? value.trim() : ''
}

export function displayName(user: User | null, profile: Profile | null): string {
  return (
    profile?.full_name?.trim() ||
    metadataName(user) ||
    user?.email?.split('@')[0] ||
    'Account'
  )
}

export function displayEmail(user: User | null, profile: Profile | null): string {
  return user?.email || profile?.email || ''
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  const letters = parts.map((part) => part[0]?.toUpperCase() ?? '').join('')
  return letters || 'K'
}
