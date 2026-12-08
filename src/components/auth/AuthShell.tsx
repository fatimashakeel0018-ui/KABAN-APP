import type { ReactNode } from 'react'
import { ShieldCheck, Sparkles, Workflow } from 'lucide-react'
import { Logo } from '../brand/Logo'

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Private sign-in',
    copy: 'Email and password stay with Supabase Authentication.',
  },
  {
    icon: Workflow,
    title: 'A board that is ready',
    copy: 'Open your columns as soon as the session is restored.',
  },
  {
    icon: Sparkles,
    title: 'Quiet recovery',
    copy: 'Reset a password or confirm an email without leaving the app.',
  },
]

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-950">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-[-12%] h-96 w-96 rounded-full bg-accent-violet/25 blur-3xl" />
        <div className="absolute right-[-8%] top-1/4 h-[28rem] w-[28rem] rounded-full bg-accent-indigo/20 blur-3xl" />
        <div className="absolute bottom-[-18%] left-1/4 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
        <div className="bg-grid absolute inset-0" />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-12">
        <section className="hidden lg:block">
          <Logo />
          <h2 className="mt-10 max-w-md font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink">
            Work that stays in motion.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-muted">
            A focused board for the tasks in front of you. Sign in, and every column is waiting.
          </p>
          <ul className="mt-10 space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-4">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-navy-900 text-accent">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{item.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{item.copy}</span>
                </span>
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="mt-12 max-w-md rounded-2xl border border-white/10 bg-white/5 p-4 shadow-card backdrop-blur">
            <div className="grid grid-cols-3 gap-3">
              {[
                ['To do', '2'],
                ['In progress', '1'],
                ['Done', '1'],
              ].map(([label, count]) => (
                <div key={label} className="rounded-xl border border-line/80 bg-navy-950/70 p-3">
                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span>{label}</span>
                    <span>{count}</span>
                  </div>
                  <div className="mt-3 h-10 rounded-lg bg-navy-800" />
                  <div className="mt-2 h-6 rounded-lg bg-navy-800/70" />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <div className="rounded-3xl border border-line/90 bg-navy-900/85 p-6 shadow-card backdrop-blur-xl sm:p-8">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-6 border-t border-line/80 pt-6 text-sm text-muted">{footer}</div> : null}
          </div>
        </section>
      </div>
    </div>
  )
}
