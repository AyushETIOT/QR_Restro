import { RefreshCw } from 'lucide-react'
import { config } from '../config'

export function formatUpdated(timestamp) {
  const date = new Date(timestamp)
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(date)
  if (date.toDateString() === new Date().toDateString()) return time
  return `${new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(date)}, ${time}`
}

export default function Footer({ settings, lastUpdated, refreshing, onRefresh }) {
  return (
    <footer className="mt-14 border-t border-line bg-surface px-4 pt-10 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
      <p className="font-display text-xl break-words">{settings.restaurantName}</p>
      {settings.footerText && <p className="mt-2 text-muted text-pretty">{settings.footerText}</p>}
      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition active:scale-[.98] disabled:opacity-60"
      >
        <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
        {refreshing ? 'Refreshing…' : 'Refresh menu'}
      </button>
      {lastUpdated && <p className="mt-3 text-sm text-muted">Last updated {formatUpdated(lastUpdated)}</p>}
      <p className="mt-8 text-sm text-muted">
        Powered by <span className="font-semibold text-ink">{config.platformName}</span>
      </p>
    </footer>
  )
}
