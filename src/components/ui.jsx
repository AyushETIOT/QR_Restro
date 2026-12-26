import { Check, Copy } from 'lucide-react'
import { useEffect, useId, useState } from 'react'

const VARIANTS = {
  primary: 'bg-emerald-800 text-white hover:bg-emerald-900',
  secondary: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
}

export const buttonClass = (variant = 'secondary') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]}`

export function Button({ variant, className = '', ...props }) {
  return <button type="button" className={`${buttonClass(variant)} ${className}`} {...props} />
}

export function CopyButton({ text, label, ...props }) {
  const [result, setResult] = useState('')
  useEffect(() => {
    if (!result) return undefined
    const timer = setTimeout(() => setResult(''), 2000)
    return () => clearTimeout(timer)
  }, [result])
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult('Copied')
    } catch {
      setResult('Copy failed')
    }
  }
  const Icon = result === 'Copied' ? Check : Copy
  return (
    <Button onClick={copy} {...props}>
      <Icon className="size-4" aria-hidden="true" />
      <span aria-live="polite">{result || label}</span>
    </Button>
  )
}

export function TextField({ label, hint, error, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-hint` : undefined}
        className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-700/30 ${
          error ? 'border-red-600' : 'border-slate-300 focus:border-emerald-700'
        }`}
        {...props}
      />
      {(error || hint) && (
        <p id={`${id}-hint`} className={`mt-1.5 text-sm ${error ? 'text-red-700' : 'text-slate-600'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

const NOTICE = {
  info: 'border-slate-200 bg-slate-50 text-slate-700',
  warning: 'border-amber-300 bg-amber-50 text-amber-950',
  error: 'border-red-300 bg-red-50 text-red-900',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-950',
}

export function Notice({ tone = 'info', children, ...props }) {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm break-words ${NOTICE[tone]}`} {...props}>
      {children}
    </div>
  )
}

const STATUS = {
  draft: ['Draft — Not registered', 'bg-amber-100 text-amber-950'],
  registered: ['Registered — Found in master sheet', 'bg-emerald-100 text-emerald-950'],
  inactive: ['Inactive — Disabled in master sheet', 'bg-slate-200 text-slate-800'],
  duplicate: ['Blocked — Duplicate slug in master sheet', 'bg-red-100 text-red-900'],
  direct: ['Direct-sheet QR — Not registered', 'bg-amber-100 text-amber-950'],
}

export function restaurantStatus(restaurant) {
  if (!restaurant) return 'draft'
  if (restaurant.duplicate) return 'duplicate'
  return restaurant.active ? 'registered' : 'inactive'
}

export function StatusBadge({ status }) {
  const [label, tone] = STATUS[status]
  return <span className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold ${tone}`}>{label}</span>
}
