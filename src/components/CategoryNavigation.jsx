import { Search } from 'lucide-react'
import { useEffect, useRef } from 'react'

export const ALL = '__all__'

/** Phones and tablets: a strip that sticks to the top while scrolling. */
export function CategoryStrip({ groups, active, onSelect, onSearch }) {
  const listRef = useRef(null)

  // Keep the active category visible by scrolling only this strip, never the page.
  useEffect(() => {
    const list = listRef.current
    const chip = list?.querySelector('[aria-current="true"]')
    if (!chip) return
    list.scrollTo?.({ left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' })
  }, [active])

  const chips = [{ value: ALL, label: 'All' }, ...groups.map(({ name }) => ({ value: name, label: name }))]
  return (
    <nav
      aria-label="Menu categories"
      className="sticky top-0 z-20 border-b border-line bg-page/90 pt-[env(safe-area-inset-top)] backdrop-blur-lg lg:hidden"
    >
      <div className="mx-auto flex max-w-6xl items-center pl-4 sm:pl-6">
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            aria-label="Go to search"
            className="mr-2 grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-card transition active:scale-90"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
        )}
        <div ref={listRef} className="no-scrollbar relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-2.5 pr-4">
          {chips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              aria-current={active === chip.value}
              onClick={() => onSelect(chip.value)}
              className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition duration-300 active:scale-95 ${
                active === chip.value ? 'bg-primary text-on-primary shadow-card' : 'text-muted'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}

/** Laptops: a list beside the dishes. */
export function CategorySidebar({ groups, active, onSelect }) {
  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  const rows = [
    { value: ALL, label: 'All dishes', count: total },
    ...groups.map(({ name, items }) => ({ value: name, label: name, count: items.length })),
  ]
  return (
    <nav aria-label="Menu categories" className="no-scrollbar sticky top-6 hidden max-h-[calc(100dvh-3rem)] overflow-y-auto lg:block">
      <ul className="space-y-1">
        {rows.map((row) => (
          <li key={row.value}>
            <button
              type="button"
              aria-current={active === row.value}
              onClick={() => onSelect(row.value)}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-4 text-left font-semibold transition duration-300 ${
                active === row.value ? 'bg-primary text-on-primary shadow-card' : 'text-muted hover:bg-soft hover:text-on-soft'
              }`}
            >
              <span className="min-w-0 break-words">{row.label}</span>
              <span className="text-sm tabular-nums">{row.count}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
