export type PasswordRules = {
  length: boolean
  lower: boolean
  upper: boolean
  number: boolean
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function passwordRules(password: string): PasswordRules {
  return {
    length: password.length >= 8,
    lower: /[a-z]/.test(password),
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
  }
}

export function isStrongPassword(password: string): boolean {
  const rules = passwordRules(password)
  return rules.length && rules.lower && rules.upper && rules.number
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function validateFullName(name: string): string | null {
  const trimmed = name.trim()
  if (!trimmed) return 'Enter your name.'
  if (trimmed.length > 80) return 'Use 80 characters or fewer.'
  return null
}
