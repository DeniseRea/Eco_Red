import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { useId } from 'react'

const CONTROL =
  'w-full min-h-12 rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-muted focus:border-brand-600 focus:outline-2 focus:outline-brand-600'

interface FieldProps {
  label: string
  hint?: string
  error?: string | null
}

function Wrap({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-muted">{hint}</p>}
      {error && <p className="text-sm font-bold text-danger-700">{error}</p>}
    </div>
  )
}

export function TextInput({ label, hint, error, ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input id={id} className={CONTROL} {...rest} />
    </Wrap>
  )
}

export function TextArea({ label, hint, error, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <textarea id={id} rows={3} className={CONTROL} {...rest} />
    </Wrap>
  )
}

export function Select({
  label,
  hint,
  error,
  children,
  ...rest
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select id={id} className={CONTROL} {...rest}>
        {children}
      </select>
    </Wrap>
  )
}

export function Checkbox({ label, ...rest }: { label: ReactNode } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId()
  return (
    <label htmlFor={id} className="flex min-h-12 cursor-pointer items-start gap-3 py-2">
      <input id={id} type="checkbox" className="mt-1 size-5 accent-brand-700" {...rest} />
      <span>{label}</span>
    </label>
  )
}
