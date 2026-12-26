import { Download, ExternalLink, ListChecks, QrCode, Rows3 } from 'lucide-react'
import { useState } from 'react'
import { buildMenuUrl, buildQuickMenuUrl } from '../services/qrService'
import { validateSheets } from '../services/sheetValidationService'
import { buildRegistrationRow, MASTER_COLUMNS, nextRestaurantId } from '../utils/registrationRow'
import { isValidSlug, normalizeSlug, slugify } from '../utils/slugify'
import { validateSheetUrl } from '../utils/validateSheetUrl'
import { SheetLinkFields, ValidationReport } from './SheetLinkFields'
import { Button, buttonClass, CopyButton, Notice, restaurantStatus, StatusBadge, TextField } from './ui'

const EMPTY = { name: '', slug: '', slugEdited: false, menuUrl: '', settingsUrl: '' }

/** Helps to register a new restaurant. It never saves anything: the owner pastes the row. */
export default function RegistrationRowGenerator({ registry, onPreview }) {
  const [draft, setDraft] = useState(EMPTY)
  const [report, setReport] = useState(null)
  const [checking, setChecking] = useState(false)
  const [row, setRow] = useState(null)

  const change = (patch) => {
    setDraft((previous) => ({ ...previous, ...patch }))
    // Results and rows made from older input must not be copied by mistake.
    setReport(null)
    setRow(null)
    onPreview(null)
  }

  const name = draft.name.trim()
  const slug = normalizeSlug(draft.slug)
  const slugOk = isValidSlug(slug)
  const menu = validateSheetUrl(draft.menuUrl)
  const settings = validateSheetUrl(draft.settingsUrl)
  const linksOk = menu.valid && settings.valid && menu.url !== settings.url
  const registered = slugOk ? registry.restaurants.find((r) => r.slug === slug) : null
  const sameSheet = linksOk
    ? registry.restaurants.find((r) => r.slug !== slug && [r.menuUrl, r.settingsUrl].some((u) => u === menu.url || u === settings.url))
    : null
  // Without the registry, a taken slug or id would go unnoticed.
  const registryKnown = registry.fetchedAt !== null
  const rowReady = name && slugOk && linksOk && registryKnown && !registered

  const validate = async () => {
    setChecking(true)
    const input = { menuUrl: draft.menuUrl, settingsUrl: draft.settingsUrl, expectedName: name }
    const result = await validateSheets(input)
    setChecking(false)
    // Ignore the answer if the form changed in the meantime.
    setDraft((current) => {
      if (current.menuUrl === input.menuUrl && current.settingsUrl === input.settingsUrl) setReport(result)
      return current
    })
  }

  return (
    <div className="space-y-5">
      <Notice>
        <p className="font-semibold">Start with a new Google Sheet for this restaurant</p>
        <p className="mt-1">
          Download the template, open it with Google Sheets, fill it in, then publish the Menu and Settings tabs as CSV.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="/templates/Restaurant_Digital_Menu_Template.xlsx" download className={buttonClass()}>
            <Download className="size-4" aria-hidden="true" />
            Restaurant template
          </a>
          <a href="/templates/Digital_Menu_Master_Template.xlsx" download className={buttonClass()}>
            <Download className="size-4" aria-hidden="true" />
            Master template
          </a>
        </div>
      </Notice>
      <TextField
        label="Restaurant name"
        placeholder="The Royal Kitchen"
        value={draft.name}
        onChange={(event) =>
          change({
            name: event.target.value,
            ...(draft.slugEdited ? {} : { slug: slugify(event.target.value) }),
          })
        }
      />
      <TextField
        label="Restaurant slug"
        placeholder="the-royal-kitchen"
        value={draft.slug}
        hint="Permanent. It is printed inside the QR code, so never change it later."
        error={draft.slug && !slugOk ? 'Use lowercase letters, numbers and single hyphens.' : ''}
        onChange={(event) => change({ slug: event.target.value, slugEdited: event.target.value !== '' })}
      />
      {slugOk && registryKnown && (
        <div className="space-y-2">
          <StatusBadge status={restaurantStatus(registered)} />
          {registered && (
            <Notice tone="warning">
              This slug already belongs to {registered.name} (row {registered.rowNumber}). Choose another slug for a new
              restaurant, or use the Registered tab to get this one’s QR code.
            </Notice>
          )}
        </div>
      )}
      <SheetLinkFields menuUrl={draft.menuUrl} settingsUrl={draft.settingsUrl} onChange={change} />
      {menu.valid && menu.url === settings.url && (
        <Notice tone="error">Both links are the same. Publish the Menu tab and the Settings tab separately.</Notice>
      )}
      {sameSheet && (
        <Notice tone="error">
          A link is already used by {sameSheet.name}. Give every restaurant its own Google Sheet, or guests will see
          the wrong menu.
        </Notice>
      )}

      <div className="flex flex-wrap gap-2">
        <Button onClick={validate} disabled={!linksOk || checking}>
          <ListChecks className="size-4" aria-hidden="true" />
          {checking ? 'Checking…' : 'Validate Sheet Links'}
        </Button>
        <Button
          variant="primary"
          disabled={!rowReady}
          onClick={() =>
            setRow(
              buildRegistrationRow({
                id: nextRestaurantId(registry.restaurants),
                name,
                slug,
                menuUrl: menu.url,
                settingsUrl: settings.url,
              }),
            )
          }
        >
          <Rows3 className="size-4" aria-hidden="true" />
          Generate Master Sheet Row
        </Button>
        <Button
          disabled={!name || !slugOk || Boolean(registered)}
          onClick={() => onPreview({ url: buildMenuUrl(slug), name, fileName: slug, status: 'draft' })}
        >
          <QrCode className="size-4" aria-hidden="true" />
          Generate QR Preview
        </Button>
        {linksOk && (
          <a
            href={buildQuickMenuUrl(menu.url, settings.url, { preview: true, baseUrl: window.location.origin })}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass()}
          >
            <ExternalLink className="size-4" aria-hidden="true" />
            Open draft menu
          </a>
        )}
      </div>

      <ValidationReport report={report} />

      {row && (
        <div className="space-y-3 rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-900">Master sheet row</h3>
          <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
            {MASTER_COLUMNS.map((column, index) => (
              <div key={column} className="contents">
                <dt className="text-slate-600">{column}</dt>
                <dd className="mb-1 break-all text-slate-900 sm:mb-0">{row.cells[index]}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-2">
            <CopyButton variant="primary" text={row.tsv} label="Copy Master Sheet Row" />
            <CopyButton text={row.csv} label="Copy as CSV" />
          </div>
          <Notice tone="warning">
            <strong>Nothing has been saved.</strong> Click the first empty cell in column A of Digital_Menu_Master →
            Restaurants and paste. Google can take about 5 minutes to publish the change. Then click Refresh
            and take the final QR code from the Registered tab.
          </Notice>
        </div>
      )}
    </div>
  )
}
