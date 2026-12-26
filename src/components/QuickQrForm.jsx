import { ListChecks, QrCode } from 'lucide-react'
import { useState } from 'react'
import { buildQuickMenuUrl } from '../services/qrService'
import { validateSheets } from '../services/sheetValidationService'
import { slugify } from '../utils/slugify'
import { validateSheetUrl } from '../utils/validateSheetUrl'
import { SheetLinkFields, ValidationReport } from './SheetLinkFields'
import { Button, Notice, TextField } from './ui'

/** A QR code that contains the sheet links themselves, without a master sheet entry. */
export default function QuickQrForm({ onPreview }) {
  const [form, setForm] = useState({ name: '', menuUrl: '', settingsUrl: '' })
  const [report, setReport] = useState(null)
  const [checking, setChecking] = useState(false)

  const change = (patch) => {
    setForm((previous) => ({ ...previous, ...patch }))
    setReport(null)
    onPreview(null)
  }
  const menu = validateSheetUrl(form.menuUrl)
  const settings = validateSheetUrl(form.settingsUrl)
  const linksOk = menu.valid && settings.valid && menu.url !== settings.url
  const name = form.name.trim()

  const validate = async () => {
    setChecking(true)
    setReport(await validateSheets({ ...form, expectedName: name }))
    setChecking(false)
  }

  return (
    <div className="space-y-5">
      <Notice tone="warning">
        <p className="font-semibold">Use a registered restaurant for paying customers. A direct-sheet QR has limits:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Changing either sheet link means printing a new QR code.</li>
          <li>The address is long, so the code is denser and harder to scan when small.</li>
          <li>You cannot switch the menu off from the master sheet.</li>
        </ul>
      </Notice>
      <TextField
        label="Restaurant name"
        hint="Printed on the QR label."
        value={form.name}
        onChange={(event) => change({ name: event.target.value })}
      />
      <SheetLinkFields menuUrl={form.menuUrl} settingsUrl={form.settingsUrl} onChange={change} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={validate} disabled={!linksOk || checking}>
          <ListChecks className="size-4" aria-hidden="true" />
          {checking ? 'Checking…' : 'Validate Sheet Links'}
        </Button>
        <Button
          variant="primary"
          disabled={!linksOk || !name}
          onClick={() =>
            onPreview({
              url: buildQuickMenuUrl(menu.url, settings.url),
              name,
              fileName: `${slugify(name) || 'menu'}-direct`,
              status: 'direct',
              errorCorrection: 'M',
            })
          }
        >
          <QrCode className="size-4" aria-hidden="true" />
          Generate direct-sheet QR
        </Button>
      </div>
      <ValidationReport report={report} />
    </div>
  )
}
