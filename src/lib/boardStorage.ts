import type { BoardData, TaskCard } from '../types'

const storageKey = (userId: string) => `kaban.board.${userId}`

function card(title: string, details: string): TaskCard {
  return { id: crypto.randomUUID(), title, details }
}

export function createSeedBoard(): BoardData {
  return {
    todo: [
      card('Sketch the launch board', 'Name the columns and the first milestone.'),
      card('Invite the team', 'Share access once their accounts are ready.'),
    ],
    doing: [card('Review the sign-in flow', 'Check recovery, confirmation, and session restore.')],
    done: [card('Set the visual system', 'Navy canvas, lavender accents, quiet type.')],
  }
}

function isCard(value: unknown): value is TaskCard {
  if (!value || typeof value !== 'object') return false
  const cardValue = value as TaskCard
  return (
    typeof cardValue.id === 'string' &&
    typeof cardValue.title === 'string' &&
    typeof cardValue.details === 'string'
  )
}

function isColumn(value: unknown): value is TaskCard[] {
  return Array.isArray(value) && value.every(isCard)
}

export function loadBoard(userId: string): BoardData {
  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return createSeedBoard()
    const parsed = JSON.parse(raw) as Partial<BoardData>
    if (!isColumn(parsed.todo) || !isColumn(parsed.doing) || !isColumn(parsed.done)) {
      return createSeedBoard()
    }
    return { todo: parsed.todo, doing: parsed.doing, done: parsed.done }
  } catch {
    return createSeedBoard()
  }
}

export function saveBoard(userId: string, board: BoardData): void {
  localStorage.setItem(storageKey(userId), JSON.stringify(board))
}
