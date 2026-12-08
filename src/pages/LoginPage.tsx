import { Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { PasswordField } from '../components/auth/PasswordField'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { normalizeEmail, validateEmail } from '../lib/validation'

export function LoginPage() {
  const { signIn, configured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: { email?: string; password?: string } = {}
    if (!validateEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      await signIn(normalizeEmail(email), password)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from.startsWith('/') ? from : '/board', { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to open the board saved on this device."
      footer={
        <>
          New to Kaban?{' '}
          <Link to="/signup" className="font-semibold text-accent transition hover:text-ink">
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {!configured ? (
          <FormAlert
            tone="error"
            message="Add your Supabase URL and anon key to .env.local before signing in."
          />
        ) : null}
        {formError ? <FormAlert tone="error" message={formError} /> : null}
        <TextField
          id="email"
          label="Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@studio.com"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm font-medium text-accent transition hover:text-ink">
            Forgot password?
          </Link>
        </div>
        <SubmitButton loading={loading}>{loading ? 'Signing in' : 'Sign in'}</SubmitButton>
      </form>
    </AuthShell>
  )
}
