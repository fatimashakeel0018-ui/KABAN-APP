import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function TextField({
  id,
  label,
  type = 'text',
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  trailing,
}: {
  id: string
  label: string
  type?: string
  icon: LucideIcon
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  error?: string
  trailing?: ReactNode
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-sm font-medium text-ink">{label}</span>
      <div
        className={`flex items-center gap-3 rounded-xl border bg-navy-800 px-3.5 transition duration-200 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20 ${
          error ? 'border-danger' : 'border-line hover:border-accent/50'
        }`}
      >
        <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={type === 'email' ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </label>
  )
}
