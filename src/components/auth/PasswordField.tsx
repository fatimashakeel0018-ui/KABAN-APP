import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { TextField } from './TextField'

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  placeholder = 'Enter your password',
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  error?: string
  placeholder?: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      placeholder={placeholder}
      error={error}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="rounded-md p-1 text-muted transition hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  )
}
