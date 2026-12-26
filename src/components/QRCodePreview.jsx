import { Download, ExternalLink, Printer } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { createQrPng, createQrSvg, downloadBlob, svgToDataUrl } from '../services/qrService'
import { Button, buttonClass, CopyButton, Notice, StatusBadge } from './ui'

function PrintPanel({ name, src, large }) {
  return (
    <div style={{ textAlign: 'center', padding: '8mm 15mm' }}>
      <p style={{ fontSize: large ? '34pt' : '22pt', lineHeight: 1.15, fontWeight: 700, overflowWrap: 'anywhere' }}>{name}</p>
      <img src={src} alt="" style={{ width: large ? '135mm' : '78mm', display: 'block', margin: large ? '8mm auto' : '2mm auto' }} />
      <p style={{ fontSize: large ? '26pt' : '17pt', fontWeight: 600 }}>Scan to view menu</p>
      {large && <p style={{ fontSize: '12pt', marginTop: '4mm' }}>Open your phone camera and point it at the code</p>}
    </div>
  )
}

function PrintSheets({ layout, name, src }) {
  const center = { display: 'flex', alignItems: 'center', justifyContent: 'center' }
  // 296 mm instead of 297 mm, so rounding never adds an empty second page.
  return createPortal(
    <div className="print-sheets" aria-hidden="true">
      {layout === 'poster' ? (
        <div style={{ ...center, width: '210mm', height: '296mm' }}>
          <PrintPanel name={name} src={src} large />
        </div>
      ) : (
        <div style={{ width: '210mm', height: '296mm' }}>
          <div style={{ ...center, height: '148mm', transform: 'rotate(180deg)' }}>
            <PrintPanel name={name} src={src} />
          </div>
          <div style={{ ...center, height: '148mm', borderTop: '0.3mm dashed #999' }}>
            <PrintPanel name={name} src={src} />
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}

/** Preview, downloads and printing for one QR code. `locked` explains why it must not be handed out yet. */
export default function QRCodePreview({ url, name, fileName, status, errorCorrection = 'H', locked = '' }) {
  const [withLabel, setWithLabel] = useState(true)
  const [printLayout, setPrintLayout] = useState('poster')
  const [failed, setFailed] = useState(false)

  const label = useMemo(() => createQrSvg(url, { title: name, errorCorrection }), [url, name, errorCorrection])
  const plain = useMemo(() => createQrSvg(url, { errorCorrection }), [url, errorCorrection])
  const qr = withLabel ? label : plain
  const plainSrc = svgToDataUrl(plain.svg)

  useEffect(() => {
    document.body.classList.toggle('has-print-sheets', !locked)
    return () => document.body.classList.remove('has-print-sheets')
  }, [locked])

  const downloadPng = async () => {
    try {
      setFailed(false)
      downloadBlob(await createQrPng(qr), `${fileName}-qr.png`)
    } catch {
      setFailed(true)
    }
  }
  const downloadSvg = () => downloadBlob(new Blob([qr.svg], { type: 'image/svg+xml' }), `${fileName}-qr.svg`)
  const print = async (layout) => {
    flushSync(() => setPrintLayout(layout))
    await Promise.all([...document.querySelectorAll('.print-sheets img')].map((img) => img.decode().catch(() => {})))
    window.print()
  }

  return (
    <section aria-label="QR code" className="rounded-2xl border border-slate-200 bg-white p-5">
      <StatusBadge status={status} />
      <div className="relative mt-4 grid place-items-center rounded-xl bg-slate-100 p-5">
        <img
          src={svgToDataUrl(qr.svg)}
          alt={`QR code for ${name}`}
          data-testid="qr-image"
          className="max-h-96 w-full max-w-72 object-contain shadow-sm"
        />
      </div>

      <label className="mt-3 flex min-h-11 items-center gap-3 text-sm font-medium text-slate-800">
        <input type="checkbox" checked={withLabel} onChange={(e) => setWithLabel(e.target.checked)} className="size-4 accent-emerald-800" />
        Include restaurant name and “Scan to view menu”
      </label>

      <p className="mt-1 text-sm text-slate-600">This QR code opens</p>
      <p data-testid="qr-url" className="mt-1 max-h-24 overflow-auto font-semibold break-all text-slate-900">{url}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <CopyButton text={url} label="Copy URL" />
        <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
          <ExternalLink className="size-4" aria-hidden="true" />
          Test link
        </a>
      </div>

      <div className="mt-5 border-t border-slate-200 pt-5">
        {locked ? (
          <Notice tone="warning">{locked}</Notice>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="primary" onClick={downloadPng}>
              <Download className="size-4" aria-hidden="true" />
              PNG
            </Button>
            <Button variant="primary" onClick={downloadSvg}>
              <Download className="size-4" aria-hidden="true" />
              SVG
            </Button>
            <Button onClick={() => print('poster')}>
              <Printer className="size-4" aria-hidden="true" />
              Print A4
            </Button>
            <Button onClick={() => print('standee')}>
              <Printer className="size-4" aria-hidden="true" />
              Table standee
            </Button>
          </div>
        )}
        {failed && <p className="mt-3 text-sm text-red-700">The PNG could not be created. Download the SVG instead.</p>}
      </div>
      {!locked && <PrintSheets layout={printLayout} name={name} src={plainSrc} />}
    </section>
  )
}
