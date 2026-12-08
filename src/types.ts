export type Profile = {
  id: string
  full_name: string | null
  email: string | null
  created_at: string
  updated_at: string
}

export type ColumnId = 'todo' | 'doing' | 'done'

export type TaskCard = {
  id: string
  title: string
  details: string
}

export type BoardData = Record<ColumnId, TaskCard[]>

export type SignUpResult = {
  needsEmailConfirmation: boolean
}
