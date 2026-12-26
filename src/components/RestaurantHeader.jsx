import { Clock, Info } from 'lucide-react'
import { formatHours } from '../utils/normalizeSettings'
import { getContactLinks, linkTarget } from './contactLinks'
import SafeImage from './SafeImage'

function Logo({ settings }) {
  const initial = [...settings.restaurantName.trim()][0]?.toUpperCase()
  return (
    <div className="size-20 shrink-0 overflow-hidden rounded-3xl bg-primary shadow-card ring-4 ring-surface sm:size-28">
      <SafeImage
        src={settings.logoUrl}
        className="size-full bg-white object-cover"
        fallback={
          <span aria-hidden="true" className="grid size-full place-items-center font-display text-4xl text-on-primary sm:text-5xl">
            {initial}
          </span>
        }
      />
    </div>
  )
}

export default function RestaurantHeader({ settings, onShowInfo }) {
  const hours = formatHours(settings)
  const links = getContactLinks(settings).filter((link) => link.href)
  const pill =
    'flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-soft px-4 text-sm font-semibold text-on-soft transition active:scale-95'
  return (
    <header>
      <div
        className={`menu-hero relative overflow-hidden bg-primary ${
          settings.bannerUrl ? 'h-56 sm:h-72 lg:h-96' : 'h-36 sm:h-44 lg:h-52'
        }`}
      >
        <SafeImage src={settings.bannerUrl} fetchPriority="high" className="menu-hero-photo size-full object-cover" />
      </div>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="menu-rise relative -mt-16 rounded-[2rem] bg-surface p-5 shadow-card sm:-mt-20 sm:p-7">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="-mt-12 sm:-mt-16">
              <Logo settings={settings} />
            </div>
            <div className="ml-auto flex items-center gap-3">
              {hours && (
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Clock className="size-4 shrink-0" aria-hidden="true" />
                  {hours}
                </p>
              )}
              <button
                type="button"
                onClick={onShowInfo}
                aria-label="Restaurant information"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-soft text-on-soft transition active:scale-90"
              >
                <Info className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="mt-3 lg:flex lg:items-end lg:justify-between lg:gap-8">
            <div className="min-w-0">
              <h1 className="font-display text-3xl leading-tight text-balance break-words sm:text-5xl">{settings.restaurantName}</h1>
              {settings.tagline && <p className="mt-1.5 text-muted text-pretty sm:text-lg">{settings.tagline}</p>}
            </div>
            {links.length > 0 && (
              <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0 lg:mt-0 lg:shrink-0">
                {links.map(({ icon: Icon, action, href }) => (
                  <a key={action} href={href} {...linkTarget(href)} className={pill}>
                    <Icon className="size-4" aria-hidden="true" />
                    {action}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
