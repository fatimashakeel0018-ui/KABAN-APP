import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FullscreenState } from '../components/ui/FullscreenState'

export function AuthCallbackPage() {
  const { loading, session } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const urlError = params.get('error_description') || params.get('error')
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    if (!loading && session) navigate('/board', { replace: true })
  }, [loading, session, navigate])

  useEffect(() => {
    if (urlError || session) return
    const timer = window.setTimeout(() => setTimedOut(true), 6000)
    return () => window.clearTimeout(timer)
  }, [urlError, session])

  if (urlError) {
    return (
      <FullscreenState spinning={false} title="Confirmation did not finish" message={urlError.replace(/\+/g, ' ')}>
        <Link to="/login" className="text-sm font-semibold text-accent hover:text-ink">
          Back to sign in
        </Link>
      </FullscreenState>
    )
  }

  return (
    <FullscreenState
      spinning={!(timedOut && !session)}
      title={timedOut && !session ? 'Still waiting on the link' : 'Confirming your email'}
      message={
        timedOut && !session
          ? 'The link may have expired. Request a new confirmation email from the sign-in page.'
          : 'You will land on your board in a moment.'
      }
    >
      {timedOut && !session ? (
        <Link to="/login" className="text-sm font-semibold text-accent hover:text-ink">
          Back to sign in
        </Link>
      ) : null}
    </FullscreenState>
  )
}
