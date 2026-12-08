import { Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { normalizeEmail, validateEmail } from '../lib/validation'

export function ForgotPasswordPage() {
  const { requestPasswordReset, configured } = useAuth()
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [formError, setFormError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validateEmail(email)) {
      setFieldError('Enter a valid email address.')
      setFormError('')
      return
    }
    setFieldError('')
    setFormError('')
    setLoading(true)
    try {
      await requestPasswordReset(normalizeEmail(email))
      setSent(true)
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : 'Unable to send the reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We will email a link that brings you back here to choose a new password."
      footer={
        <Link to="/login" className="font-semibold text-accent transition hover:text-ink">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="space-y-4">
          <FormAlert
            tone="success"
            message={`If an account exists for ${normalizeEmail(email)}, a reset link is on its way.`}
          />
          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-sm font-semibold text-accent transition hover:text-ink"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {!configured ? (
            <FormAlert tone="error" message="Add your Supabase keys to .env.local before sending reset email." />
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
            error={fieldError}
          />
          <SubmitButton loading={loading}>{loading ? 'Sending link' : 'Send reset link'}</SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}
