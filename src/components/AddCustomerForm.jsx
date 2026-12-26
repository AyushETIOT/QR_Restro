import { CircleCheck, ExternalLink, LoaderCircle, Plus } from 'lucide-react'
import { useState } from 'react'
import { createCustomer, readPasscode } from '../services/customerService'
import { isValidSlug, normalizeSlug, slugify } from '../utils/slugify'
import { Button, buttonClass, Notice, TextField } from './ui'

/** Name in, Google Sheet and QR code out. The owner's Apps Script does the work in Google. */
export default function AddCustomerForm({ registry, created, onCreated }) {
  const [name, setName] = useState('')
  const [customSlug, setCustomSlug] = useState(null)
  const [passcode, setPasscode] = useState(readPasscode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (created) {
    const visible = registry.restaurants.some((r) => r.slug === created.slug)
    return (
      <div className="space-y-5">
        <div className="flex gap-3">
          <CircleCheck className="size-6 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-lg font-bold break-words">{created.name} is added</h2>
            <p className="mt-1 text-slate-700">
              Open the sheet and add dishes in the Menu tab, then the logo, colours and contact details in the Settings
              tab. Guests who scan the QR code see your changes.
            </p>
          </div>
        </div>
        {!visible && !registry.loading && (
          <Notice tone="warning">
            <p>
              The app cannot see this restaurant yet. If VITE_MASTER_SHEET_URL is a “Publish to web” link, wait about 5
              minutes and click Refresh. To avoid the wait, use this link instead:
            </p>
            <p className="mt-2 font-semibold break-all">{created.masterUrl}</p>
          </Notice>
        )}
        <div className="flex flex-wrap gap-2">
          <a href={created.sheetUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>
            <ExternalLink className="size-4" aria-hidden="true" />
            Open Google Sheet
          </a>
          <Button
            onClick={() => {
              setName('')
              setCustomSlug(null)
              onCreated(null)
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add another customer
          </Button>
        </div>
      </div>
    )
  }

  const slug = normalizeSlug(customSlug ?? slugify(name))
  const slugOk = isValidSlug(slug)
  const taken = registry.restaurants.find((r) => r.slug === slug)
  const slugError = !slug
    ? name.trim() && 'Type an address in English letters, for example my-cafe.'
    : !slugOk
      ? 'Use lowercase letters, numbers and single hyphens.'
      : taken && `${taken.name} already uses this address. Choose another one.`

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      onCreated(await createCustomer({ name: name.trim(), slug, passcode: passcode.trim() }))
    } catch (problem) {
      setError(problem.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <TextField
        label="Restaurant name"
        placeholder="The Royal Kitchen"
        maxLength={100}
        value={name}
        disabled={busy}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        label="Menu address"
        placeholder="the-royal-kitchen"
        value={customSlug ?? slug}
        disabled={busy}
        hint={`Guests open /menu/${slug || '…'}. It is printed in the QR code, so it cannot change later.`}
        error={slugError || ''}
        onChange={(event) => setCustomSlug(event.target.value || null)}
      />
      <TextField
        label="Your passcode"
        type="password"
        value={passcode}
        disabled={busy}
        hint="From the setup step in Google. This browser remembers it."
        onChange={(event) => setPasscode(event.target.value)}
      />
      <Button type="submit" variant="primary" disabled={busy || !name.trim() || Boolean(slugError) || !passcode.trim()}>
        {busy ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Plus className="size-4" aria-hidden="true" />
        )}
        {busy ? 'Creating the Google Sheet…' : 'Create sheet and QR code'}
      </Button>
      {error && (
        <Notice tone="error" role="alert">
          {error}
        </Notice>
      )}
    </form>
  )
}
