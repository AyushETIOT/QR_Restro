import { RefreshCw, UtensilsCrossed } from 'lucide-react'
import { config } from '../config'
import { buildTheme } from '../utils/theme'

const neutralTheme = buildTheme('', '')

/** Full-page message in neutral platform colours, used whenever there is no menu to show. */
export default function MessagePage({ icon: Icon = UtensilsCrossed, title, message, hint, actionLabel, onAction, busy }) {
  return (
    <main style={neutralTheme} className="flex min-h-dvh flex-col bg-page px-6 py-8 text-ink">
      <div className="m-auto w-full max-w-md py-10 text-center">
        <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-primary text-on-primary shadow-card">
          <Icon className="size-9" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <h1 className="mt-8 font-display text-3xl leading-tight text-balance">{title}</h1>
        <p className="mt-3 text-muted text-pretty">{message}</p>
        {hint && <p className="mt-6 rounded-2xl bg-soft px-4 py-3 text-sm text-on-soft text-pretty">{hint}</p>}
        {onAction && (
          <button
            type="button"
            onClick={onAction}
            disabled={busy}
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-on-primary transition active:scale-[.98] disabled:opacity-60"
          >
            <RefreshCw className={`size-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
            {actionLabel}
          </button>
        )}
      </div>
      <p className="text-center text-sm text-muted">{config.platformName}</p>
    </main>
  )
}
