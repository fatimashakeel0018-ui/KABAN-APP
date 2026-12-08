import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState, type DragEvent, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { loadBoard, saveBoard } from '../../lib/boardStorage'
import type { BoardData, ColumnId, TaskCard } from '../../types'

const columns: { id: ColumnId; label: string; hint: string; dot: string }[] = [
  { id: 'todo', label: 'To do', hint: 'Not started', dot: 'bg-accent' },
  { id: 'doing', label: 'In progress', hint: 'Active now', dot: 'bg-accent-indigo' },
  { id: 'done', label: 'Done', hint: 'Completed', dot: 'bg-success' },
]

function moveCard(
  board: BoardData,
  from: ColumnId,
  to: ColumnId,
  cardId: string,
  beforeId?: string,
): BoardData {
  const moving = board[from].find((card) => card.id === cardId)
  if (!moving) return board
  if (from === to && beforeId === cardId) return board

  const next: BoardData = {
    todo: board.todo.filter((card) => card.id !== cardId),
    doing: board.doing.filter((card) => card.id !== cardId),
    done: board.done.filter((card) => card.id !== cardId),
  }
  const target = [...next[to]]
  const index = beforeId ? target.findIndex((card) => card.id === beforeId) : -1
  if (index >= 0) target.splice(index, 0, moving)
  else target.push(moving)
  next[to] = target
  return next
}

export function KanbanBoard() {
  const { user } = useAuth()
  const [board, setBoard] = useState<BoardData | null>(null)
  const [drafts, setDrafts] = useState<Record<ColumnId, string>>({ todo: '', doing: '', done: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDetails, setEditDetails] = useState('')
  const [overColumn, setOverColumn] = useState<ColumnId | null>(null)

  useEffect(() => {
    if (!user) return
    setBoard(loadBoard(user.id))
  }, [user])

  useEffect(() => {
    if (!user || !board) return
    saveBoard(user.id, board)
  }, [user, board])

  if (!board) {
    return <p className="px-4 py-10 text-sm text-muted">Loading your board…</p>
  }

  function updateCard(cardId: string, patch: Partial<TaskCard>) {
    setBoard((current) => {
      if (!current) return current
      const next = { ...current }
      ;(Object.keys(next) as ColumnId[]).forEach((columnId) => {
        next[columnId] = next[columnId].map((card) => (card.id === cardId ? { ...card, ...patch } : card))
      })
      return next
    })
  }

  function addCard(columnId: ColumnId) {
    const title = drafts[columnId].trim()
    if (!title) return
    const card: TaskCard = { id: crypto.randomUUID(), title: title.slice(0, 140), details: '' }
    setBoard((current) => (current ? { ...current, [columnId]: [card, ...current[columnId]] } : current))
    setDrafts((current) => ({ ...current, [columnId]: '' }))
  }

  function removeCard(columnId: ColumnId, cardId: string) {
    setBoard((current) =>
      current ? { ...current, [columnId]: current[columnId].filter((card) => card.id !== cardId) } : current,
    )
  }

  function onDrop(event: DragEvent<HTMLElement>, to: ColumnId, beforeId?: string) {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    setOverColumn(null)
    if (!raw) return
    const [from, cardId] = raw.split(':') as [ColumnId, string]
    if (!cardId || !columns.some((column) => column.id === from)) return
    setBoard((current) => (current ? moveCard(current, from, to, cardId, beforeId) : current))
  }

  function startEdit(card: TaskCard) {
    setEditingId(card.id)
    setEditTitle(card.title)
    setEditDetails(card.details)
  }

  function saveEdit(event: FormEvent) {
    event.preventDefault()
    if (!editingId) return
    const title = editTitle.trim()
    if (!title) return
    updateCard(editingId, { title: title.slice(0, 140), details: editDetails.trim().slice(0, 500) })
    setEditingId(null)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Board</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Today’s work
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Drag a card between columns, or move it from the menu. Changes stay in this browser.
          </p>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-6">
        {columns.map((column) => (
          <section
            key={column.id}
            className={`w-[min(100%,20.5rem)] shrink-0 rounded-2xl border bg-navy-900/90 p-3 shadow-card transition ${
              overColumn === column.id ? 'border-accent' : 'border-line'
            }`}
            onDragOver={(event) => {
              event.preventDefault()
              setOverColumn(column.id)
            }}
            onDragLeave={() => setOverColumn((current) => (current === column.id ? null : current))}
            onDrop={(event) => onDrop(event, column.id)}
          >
            <header className="flex items-center justify-between px-1 py-2">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${column.dot}`} aria-hidden="true" />
                <h2 className="text-sm font-semibold text-ink">{column.label}</h2>
              </div>
              <span className="rounded-full bg-navy-800 px-2 py-0.5 text-xs text-muted">
                {board[column.id].length}
              </span>
            </header>
            <p className="px-1 pb-3 text-xs text-muted">{column.hint}</p>

            <form
              className="mb-3 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                addCard(column.id)
              }}
            >
              <label className="sr-only" htmlFor={`add-${column.id}`}>
                Add a task to {column.label}
              </label>
              <input
                id={`add-${column.id}`}
                value={drafts[column.id]}
                onChange={(event) => setDrafts((current) => ({ ...current, [column.id]: event.target.value }))}
                placeholder="Add a task"
                maxLength={140}
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-navy-800 px-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-accent focus:ring-4 focus:ring-accent/20"
              />
              <button
                type="submit"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-r from-accent-violet to-accent-indigo text-white transition hover:brightness-110"
                aria-label={`Add task to ${column.label}`}
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <ul className="space-y-2">
              {board[column.id].map((card) => (
                <li
                  key={card.id}
                  draggable={editingId !== card.id}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', `${column.id}:${card.id}`)
                    event.dataTransfer.effectAllowed = 'move'
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.stopPropagation()
                    onDrop(event, column.id, card.id)
                  }}
                  className="rounded-xl border border-line bg-navy-800 p-3 transition hover:border-accent/50"
                >
                  {editingId === card.id ? (
                    <form className="space-y-2" onSubmit={saveEdit}>
                      <input
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        className="h-10 w-full rounded-lg border border-line bg-navy-950 px-3 text-sm text-ink outline-none focus:border-accent"
                        aria-label="Task title"
                        maxLength={140}
                        autoFocus
                      />
                      <textarea
                        value={editDetails}
                        onChange={(event) => setEditDetails(event.target.value)}
                        className="min-h-20 w-full rounded-lg border border-line bg-navy-950 px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                        aria-label="Task note"
                        maxLength={500}
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="h-9 flex-1 rounded-lg bg-gradient-to-r from-accent-violet to-accent-indigo text-xs font-semibold"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="h-9 flex-1 rounded-lg border border-line text-xs font-semibold text-muted"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-5 text-ink">{card.title}</h3>
                        <div className="flex shrink-0 gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(card)}
                            className="rounded-md p-1 text-muted transition hover:text-ink"
                            aria-label={`Edit ${card.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCard(column.id, card.id)}
                            className="rounded-md p-1 text-muted transition hover:text-danger"
                            aria-label={`Delete ${card.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      {card.details ? (
                        <p className="mt-2 text-xs leading-5 text-muted">{card.details}</p>
                      ) : null}
                      <label className="mt-3 block text-[11px] text-muted" htmlFor={`move-${card.id}`}>
                        Move
                        <select
                          id={`move-${card.id}`}
                          value={column.id}
                          onChange={(event) => {
                            const to = event.target.value as ColumnId
                            setBoard((current) => (current ? moveCard(current, column.id, to, card.id) : current))
                          }}
                          className="mt-1 h-8 w-full rounded-lg border border-line bg-navy-950 px-2 text-xs text-ink outline-none"
                        >
                          {columns.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
