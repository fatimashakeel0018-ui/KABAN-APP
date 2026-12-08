import { AppHeader } from '../components/layout/AppHeader'
import { KanbanBoard } from '../components/kanban/KanbanBoard'

export function BoardPage() {
  return (
    <div className="min-h-screen bg-navy-950">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-accent-violet/15 blur-3xl" />
        <div className="absolute right-0 top-24 h-80 w-80 rounded-full bg-accent-indigo/10 blur-3xl" />
      </div>
      <div className="relative">
        <AppHeader />
        <main>
          <KanbanBoard />
        </main>
      </div>
    </div>
  )
}
