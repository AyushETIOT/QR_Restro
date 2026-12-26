import { Clock } from 'lucide-react'
import { formatHours } from '../utils/normalizeSettings'
import { getContactLinks, linkTarget } from './contactLinks'
import Sheet from './Sheet'

export default function RestaurantInfoModal({ settings, onClose }) {
  const hours = formatHours(settings)
  const details = [...(hours ? [{ icon: Clock, label: 'Hours', text: hours }] : []), ...getContactLinks(settings)]
  return (
    <Sheet labelledBy="info-title" onClose={onClose}>
      <div className="px-6 pt-7">
        <h2 id="info-title" className="pr-12 font-display text-3xl leading-tight break-words">
          {settings.restaurantName}
        </h2>
        {settings.tagline && <p className="mt-2 text-muted">{settings.tagline}</p>}
        <ul className="mt-4 divide-y divide-line">
          {details.map(({ icon: Icon, label, text, href }) => {
            const Row = href ? 'a' : 'div'
            return (
              <li key={label}>
                <Row {...(href ? { href, ...linkTarget(href) } : {})} className="flex items-center gap-4 py-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-soft text-on-soft">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-muted">{label}</span>
                    <span className={`block font-semibold break-words ${href ? 'underline underline-offset-4' : ''}`}>{text}</span>
                  </span>
                </Row>
              </li>
            )
          })}
        </ul>
        {!details.length && <p className="text-muted">Please ask the staff for contact details.</p>}
      </div>
    </Sheet>
  )
}
