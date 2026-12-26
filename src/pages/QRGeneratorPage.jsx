import { ExternalLink, QrCode, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import AddCustomerForm from '../components/AddCustomerForm'
import { formatUpdated } from '../components/Footer'
import QRCodePreview from '../components/QRCodePreview'
import QuickQrForm from '../components/QuickQrForm'
import RegistrationRowGenerator from '../components/RegistrationRowGenerator'
import RestaurantSelector from '../components/RestaurantSelector'
import { Button, buttonClass, Notice, restaurantStatus, StatusBadge } from '../components/ui'
import { config } from '../config'
import { usePageMeta } from '../hooks/usePageMeta'
import { useRestaurantRegistry } from '../hooks/useRestaurantRegistry'
import { buildMenuUrl, getBaseUrlWarning } from '../services/qrService'
import { getSheetEditUrl } from '../utils/validateSheetUrl'

// With the Google script connected, two tabs are enough. The manual ways stay available below them.
const MANUAL_MODES = [
  { value: 'new', label: 'New restaurant' },
  { value: 'quick', label: 'Direct-sheet QR' },
]
const MODES = config.scriptUrl
  ? [
      { value: 'registered', label: 'My customers' },
      { value: 'add', label: 'Add customer' },
    ]
  : [{ value: 'registered', label: 'Registered' }, ...MANUAL_MODES]

function RegisteredMode({ registry, selected, onSelect }) {
  const editUrl = selected ? getSheetEditUrl(selected.menuUrl) : ''
  return (
    <div className="space-y-5">
      <RestaurantSelector
        restaurants={registry.restaurants}
        selected={selected}
        onSelect={(restaurant) => onSelect(restaurant.slug)}
        disabled={!registry.restaurants.length}
      />
      {selected && (
        <dl className="grid grid-cols-[6rem_1fr] gap-y-3 text-sm">
          <dt className="text-slate-600">Name</dt>
          <dd className="font-semibold break-words text-slate-900">{selected.name}</dd>
          <dt className="text-slate-600">Slug</dt>
          <dd className="font-semibold break-all text-slate-900">{selected.slug}</dd>
          <dt className="text-slate-600">Status</dt>
          <dd>
            <StatusBadge status={restaurantStatus(selected)} />
          </dd>
        </dl>
      )}
      {editUrl && (
        <a href={editUrl} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
          <ExternalLink className="size-4" aria-hidden="true" />
          Open Google Sheet
        </a>
      )}
      {selected && !selected.active && !selected.duplicate && (
        <Notice tone="warning">
          Guests see “menu unavailable” until you set active to TRUE in the master sheet. The QR code itself stays the same.
        </Notice>
      )}
      <Notice>
        The QR code holds only the restaurant’s permanent address. Prices, dishes and even the Google Sheet can change
        without printing a new one, as long as the slug and your domain stay the same.
      </Notice>
    </div>
  )
}

export default function QRGeneratorPage() {
  usePageMeta(`QR generator · ${config.platformName}`)
  const registry = useRestaurantRegistry()
  const [mode, setMode] = useState('registered')
  const [selectedSlug, setSelectedSlug] = useState('')
  const [draftPreview, setDraftPreview] = useState(null)
  const [created, setCreated] = useState(null)

  // Looked up on every render, so a registry refresh also updates the selected restaurant.
  const selected = registry.restaurants.find((r) => r.slug === selectedSlug) || null
  const urlWarning = getBaseUrlWarning()

  const createdSlug = mode === 'add' && created?.slug
  const shown = mode === 'registered' ? selected : registry.restaurants.find((r) => r.slug === createdSlug)

  let preview = draftPreview
  if (shown) {
    const status = restaurantStatus(shown)
    preview = {
      url: buildMenuUrl(shown.slug),
      name: shown.name,
      fileName: shown.slug,
      status,
      locked: status === 'duplicate' ? 'Two rows use this slug, so the menu is blocked. Fix the master sheet and refresh.' : '',
    }
  } else if (preview?.status === 'draft') {
    preview = {
      ...preview,
      locked: 'Preview only. Register the restaurant in the master sheet first, then download this QR code from the Registered tab.',
    }
  }

  const changeMode = (value) => {
    setMode(value)
    setDraftPreview(null)
    setCreated(null)
  }
  const onCreated = (customer) => {
    setCreated(customer)
    if (customer) {
      setSelectedSlug(customer.slug)
      registry.refresh()
    }
  }

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-lg bg-emerald-800 text-white">
              <QrCode className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg leading-tight font-bold">QR generator</h1>
              <p className="text-sm text-slate-600">{config.platformName}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-slate-600" role="status">
              {registry.fetchedAt
                ? `${registry.restaurants.length} in master sheet, read ${formatUpdated(registry.fetchedAt)}`
                : registry.loading
                  ? 'Reading master sheet…'
                  : 'Master sheet not loaded'}
            </p>
            <Button onClick={registry.refresh} disabled={registry.loading}>
              <RefreshCw className={`size-4 ${registry.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
        {urlWarning && <Notice tone="warning">{urlWarning}</Notice>}
        {registry.error && (
          <Notice tone="error" role="alert">
            <strong>The master sheet could not be read.</strong> {registry.error.message}
          </Notice>
        )}
        {registry.issues.length > 0 && (
          <Notice tone={registry.issues.some((issue) => issue.level === 'error') ? 'error' : 'warning'}>
            <p className="font-semibold">Fix these in the master sheet</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {registry.issues.map((issue) => (
                <li key={issue.message}>{issue.message}</li>
              ))}
            </ul>
          </Notice>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[1fr_24rem]">
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="mb-6 flex gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="QR code type">
              {MODES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => changeMode(value)}
                  className={`min-h-11 flex-1 rounded-lg px-2 text-sm font-semibold transition ${
                    mode === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {mode === 'registered' && <RegisteredMode registry={registry} selected={selected} onSelect={setSelectedSlug} />}
            {mode === 'add' && <AddCustomerForm registry={registry} created={created} onCreated={onCreated} />}
            {mode === 'new' && <RegistrationRowGenerator registry={registry} onPreview={setDraftPreview} />}
            {mode === 'quick' && <QuickQrForm onPreview={setDraftPreview} />}
            {config.scriptUrl && (
              <p className="mt-8 flex flex-wrap gap-x-5 border-t border-slate-200 pt-3 text-sm text-slate-600">
                <span className="py-2">Manual ways:</span>
                {MANUAL_MODES.map(({ value, label }) => (
                  <button key={value} type="button" onClick={() => changeMode(value)} className="py-2 font-semibold underline underline-offset-4">
                    {label}
                  </button>
                ))}
              </p>
            )}
          </section>

          {preview ? (
            <QRCodePreview key={preview.url} {...preview} />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-16 text-center text-slate-600">
              <QrCode className="mx-auto size-10" strokeWidth={1.4} aria-hidden="true" />
              <p className="mt-4">
                {mode === 'registered' ? 'Choose a restaurant to see its QR code.' : 'The QR code appears here.'}
              </p>
            </div>
          )}
        </div>
        <p className="text-sm text-slate-600">
          This page has no login. Anyone who knows the address can open it, but adding a customer needs your passcode.
        </p>
      </main>
    </div>
  )
}
