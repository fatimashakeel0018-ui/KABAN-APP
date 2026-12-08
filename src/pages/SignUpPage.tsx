import { Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { PasswordChecklist } from '../components/auth/PasswordChecklist'
import { PasswordField } from '../components/auth/PasswordField'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { isStrongPassword, normalizeEmail, validateEmail, validateFullName } from '../lib/validation'

export function SignUpPage() {
  const { signUp, configured } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    const nameError = validateFullName(fullName)
    if (nameError) nextErrors.fullName = nameError
    if (!validateEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (!isStrongPassword(password)) nextErrors.password = 'Choose a stronger password.'
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      const result = await signUp({
        fullName: fullName.trim(),
        email: normalizeEmail(email),
        password,
      })
      if (result.needsEmailConfirmation) {
        navigate('/check-email', { replace: true, state: { email: normalizeEmail(email) } })
      } else {
        navigate('/board', { replace: true })
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create the account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="A name, an email, and a password. Confirmation is sent when your project requires it."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-accent transition hover:text-ink">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {!configured ? (
          <FormAlert
            tone="error"
            message="Add your Supabase URL and anon key to .env.local before creating an account."
          />
        ) : null}
        {formError ? <FormAlert tone="error" message={formError} /> : null}
        <TextField
          id="fullName"
          label="Full name"
          icon={UserRound}
          value={fullName}
          onChange={setFullName}
          placeholder="Amina Cole"
          autoComplete="name"
          error={errors.fullName}
        />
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
          autoComplete="new-password"
          placeholder="Create a password"
          error={errors.password}
        />
        <PasswordChecklist password={password} />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirmPassword}
        />
        <SubmitButton loading={loading}>{loading ? 'Creating account' : 'Create account'}</SubmitButton>
      </form>
    </AuthShell>
  )
}
