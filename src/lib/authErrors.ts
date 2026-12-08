export function toAuthError(error: unknown): Error {
  const message =
    error instanceof Error ? error.message : 'Something went wrong. Try again.'
  const lower = message.toLowerCase()

  if (lower.includes('invalid login credentials')) {
    return new Error('That email and password do not match.')
  }
  if (lower.includes('email not confirmed')) {
    return new Error('Confirm your email before signing in. Check your inbox for the link.')
  }
  if (lower.includes('user already registered')) {
    return new Error('An account with this email already exists. Sign in instead.')
  }
  if (lower.includes('password')) {
    return new Error(message)
  }
  if (lower.includes('rate limit') || lower.includes('too many') || lower.includes('security purposes')) {
    return new Error('Too many attempts. Wait a moment and try again.')
  }
  if (lower.includes('unable to validate email') || lower.includes('invalid email')) {
    return new Error('Enter a valid email address.')
  }
  if (lower.includes('signup is disabled') || lower.includes('signups not allowed')) {
    return new Error('New accounts are disabled in this Supabase project.')
  }

  return new Error(message)
}
