import { LogOut, UserRound } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { useAuth } from '../../context/AuthContext'
import { displayEmail, displayName, initials } from '../../lib/profile'
import { validateFullName } from '../../lib/validation'

export function AppHeader() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const navigate = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(displayName(user, profile))
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const nameLabel = displayName(user, profile)
  const email = displayEmail(user, profile)

  useEffect(() => {
    setName(nameLabel)
  }, [nameLabel])

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', onPointerDown)
    return () => window.removeEventListener('mousedown', onPointerDown)
  }, [])

  async function onSave(event: FormEvent) {
    event.preventDefault()
    const nameError = validateFullName(name)
    if (nameError) {
      setError(nameError)
      setMessage('')
      return
    }
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await updateProfile(name.trim())
      setMessage('Name saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save your name.')
    } finally {
      setSaving(false)
    }
  }

  async function onSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : 'Unable to sign out.')
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-navy-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo to="/board" />
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            className="flex items-center gap-3 rounded-full border border-line bg-navy-900 py-1 pl-1 pr-3 text-left transition hover:border-accent/60"
            aria-expanded={open}
            aria-haspopup="dialog"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent-violet to-accent-indigo text-xs font-semibold">
              {initials(nameLabel)}
            </span>
            <span className="hidden sm:block">
              <span className="block text-sm font-semibold leading-4 text-ink">{nameLabel}</span>
              <span className="block max-w-40 truncate text-xs text-muted">{email}</span>
            </span>
          </button>
          {open ? (
            <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-line bg-navy-900 p-4 shadow-card">
              <p className="text-sm font-semibold text-ink">{email}</p>
              <p className="mt-1 text-xs leading-5 text-muted">
                Your board is stored in this browser. Task tables are not connected yet.
              </p>
              <form className="mt-4 space-y-3" onSubmit={onSave}>
                <label className="block text-xs font-medium text-muted" htmlFor="account-name">
                  Display name
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-line bg-navy-800 px-3">
                  <UserRound className="h-4 w-4 text-muted" aria-hidden="true" />
                  <input
                    id="account-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-11 w-full bg-transparent text-sm text-ink outline-none"
                    maxLength={80}
                  />
                </div>
                {error ? <p className="text-xs text-danger">{error}</p> : null}
                {message ? <p className="text-xs text-success">{message}</p> : null}
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 w-full rounded-xl bg-gradient-to-r from-accent-violet to-accent-indigo text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? 'Saving' : 'Save name'}
                </button>
              </form>
              <button
                type="button"
                onClick={() => void onSignOut()}
                disabled={signingOut}
                className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-ink transition hover:border-danger/60 hover:text-danger disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {signingOut ? 'Signing out' : 'Sign out'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
