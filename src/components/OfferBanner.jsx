import { BadgePercent } from 'lucide-react'

export default function OfferBanner({ text }) {
  if (!text) return null
  return (
    <p className="menu-hero relative flex items-center gap-4 overflow-hidden rounded-3xl bg-primary px-5 py-4 text-lg leading-snug font-bold text-on-primary">
      <BadgePercent className="relative size-8 shrink-0" strokeWidth={1.6} aria-hidden="true" />
      <span className="relative min-w-0 break-words text-pretty">{text}</span>
    </p>
  )
}
