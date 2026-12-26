import { CircleCheck, CircleX } from 'lucide-react'
import { validateSheetUrl } from '../utils/validateSheetUrl'
import { TextField } from './ui'

const PLACEHOLDER = 'https://docs.google.com/spreadsheets/d/e/…/pub?gid=…&output=csv'

export function SheetLinkFields({ menuUrl, settingsUrl, onChange }) {
  const errorFor = (value) => (value.trim() ? validateSheetUrl(value).reason : '')
  return (
    <>
      <TextField
        label="Menu published CSV URL"
        placeholder={PLACEHOLDER}
        value={menuUrl}
        error={errorFor(menuUrl)}
        onChange={(event) => onChange({ menuUrl: event.target.value })}
      />
      <TextField
        label="Settings published CSV URL"
        placeholder={PLACEHOLDER}
        value={settingsUrl}
        error={errorFor(settingsUrl)}
        onChange={(event) => onChange({ settingsUrl: event.target.value })}
      />
    </>
  )
}

export function ValidationReport({ report }) {
  if (!report) return null
  return (
    <ul role="status" className="space-y-3 rounded-lg border border-slate-200 p-4 text-sm">
      {[
        ['Menu', report.menu],
        ['Settings', report.settings],
      ].map(([title, result]) => {
        const Icon = result.ok ? CircleCheck : CircleX
        return (
          <li key={title} className="flex gap-3">
            <Icon className={`size-5 shrink-0 ${result.ok ? 'text-emerald-700' : 'text-red-700'}`} aria-hidden="true" />
            <div className="min-w-0 break-words text-slate-800">
              <span className="font-semibold">
                {title}: {result.ok ? 'OK' : 'problem found'}.
              </span>{' '}
              {result.message}
              {result.warnings.map((warning) => (
                <p key={warning} className="mt-1 text-amber-900">
                  Check: {warning}
                </p>
              ))}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
