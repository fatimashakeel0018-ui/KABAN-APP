import { Check, Circle } from 'lucide-react'
import { passwordRules } from '../../lib/validation'

const labels = [
  ['length', 'At least 8 characters'],
  ['upper', 'One uppercase letter'],
  ['lower', 'One lowercase letter'],
  ['number', 'One number'],
] as const

export function PasswordChecklist({ password }: { password: string }) {
  const rules = passwordRules(password)

  return (
    <ul className="grid grid-cols-2 gap-2" aria-label="Password requirements">
      {labels.map(([key, label]) => {
        const met = rules[key]
        return (
          <li key={key} className={`flex items-center gap-2 text-xs ${met ? 'text-success' : 'text-muted'}`}>
            {met ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5" aria-hidden="true" />}
            {label}
          </li>
        )
      })}
    </ul>
  )
}
