import { config } from '../config'
import { usePageMeta } from '../hooks/usePageMeta'

const POINTS = [
  ['One code, for good', 'Print it once. Change dishes and prices as often as you like without printing it again.'],
  ['Run it from a spreadsheet', 'Edit a price or mark a dish sold out in Google Sheets. Open menus pick it up within minutes.'],
  ['Looks like your restaurant', 'Your logo, your photos and your colours, on every guest’s phone. No app to install.'],
]

export default function LandingPage() {
  usePageMeta(`${config.platformName} · QR menus for restaurants`, '#14342b')
  return (
    <div className="flex min-h-dvh flex-col bg-[#14342b] text-white">
      <header className="mx-auto w-full max-w-6xl px-6 py-6 text-lg font-bold">{config.platformName}</header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6">
        <div className="max-w-3xl py-12 md:py-20">
          <div>
            <h1 className="font-display text-4xl leading-[1.1] text-balance sm:text-6xl">
              Your menu, always up to date, on every table
            </h1>
            <p className="mt-6 max-w-lg text-lg text-emerald-50/85 text-pretty">
              Guests scan a QR code and see what you’re serving right now, with photos, prices and today’s offers.
            </p>
            <p className="mt-8 max-w-lg border-l-4 border-[#f7c948] pl-4 text-emerald-50/85">
              Dining out? Point your phone camera at the QR code on your table to open that restaurant’s menu.
            </p>
          </div>
        </div>
        <ul className="grid gap-8 border-t border-white/20 py-12 md:grid-cols-3">
          {POINTS.map(([title, text]) => (
            <li key={title}>
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="mt-2 text-emerald-50/80 text-pretty">{text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
