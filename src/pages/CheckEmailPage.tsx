import { Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { normalizeEmail, validateEmail } from '../lib/validation'

export function CheckEmailPage() {
  const location = useLocation()
  const initialEmail =
    typeof (location.state as { email?: string } | null)?.email === 'string'
      ? (location.state as { email: string }).email
      : ''
  const { resendConfirmation, configured } = useAuth()
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validateEmail(email)) {
      setError('Enter a valid email address.')
      setSent(false)
      return
    }
    setError('')
    setSent(false)
    setLoading(true)
    try {
      await resendConfirmation(normalizeEmail(email))
      setSent(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to resend the email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Check your inbox"
      subtitle={
        initialEmail
          ? `We sent a confirmation link to ${initialEmail}. Open it on this device to finish creating your account.`
          : 'Open the confirmation link to finish creating your account.'
      }
      footer={
        <Link to="/login" className="font-semibold text-accent transition hover:text-ink">
          Back to sign in
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {!configured ? (
          <FormAlert tone="error" message="Add your Supabase keys to .env.local before resending email." />
        ) : null}
        {sent ? <FormAlert tone="success" message="A new confirmation email is on its way." /> : null}
        {error ? <FormAlert tone="error" message={error} /> : null}
        <TextField
          id="email"
          label="Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@studio.com"
          autoComplete="email"
        />
        <SubmitButton loading={loading}>{loading ? 'Sending' : 'Resend confirmation'}</SubmitButton>
      </form>
    </AuthShell>
  )
}
