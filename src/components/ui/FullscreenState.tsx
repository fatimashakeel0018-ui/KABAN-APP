import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo'

export function FullscreenState({
  title,
  message,
  children,
  spinning = true,
}: {
  title: string
  message?: string
  children?: ReactNode
  spinning?: boolean
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy-950 px-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-accent-violet/20 blur-3xl" />
      </div>
      <div className="relative w-full max-w-md rounded-3xl border border-line bg-navy-900/90 p-8 text-center shadow-card">
        <div className="mb-6 flex justify-center">
          <Logo to="/login" />
        </div>
        {spinning ? (
          <LoaderCircle className="mx-auto h-6 w-6 animate-spin text-accent" aria-hidden="true" />
        ) : null}
        <h1 className={`${spinning ? 'mt-4' : ''} font-display text-2xl font-semibold text-ink`}>{title}</h1>
        {message ? <p className="mt-2 text-sm leading-6 text-muted">{message}</p> : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </div>
  )
}
