import { Kanban } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Logo({ to = '/login', compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 text-ink">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-indigo shadow-glow">
        <Kanban className="h-5 w-5" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="font-display text-xl font-semibold tracking-tight">Kaban</span>
      )}
    </Link>
  )
}
