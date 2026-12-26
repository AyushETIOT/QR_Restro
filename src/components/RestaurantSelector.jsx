import { ChevronsUpDown } from 'lucide-react'
import { useId, useRef, useState } from 'react'

/** Searchable restaurant dropdown with keyboard support. */
export default function RestaurantSelector({ restaurants, selected, onSelect, disabled }) {
  const id = useId()
  const listRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)

  const term = query.trim().toLowerCase()
  const matches = restaurants.filter((r) => `${r.name} ${r.slug}`.toLowerCase().includes(term))

  const show = () => {
    setQuery('')
    setHighlight(0)
    setOpen(true)
  }
  const choose = (restaurant) => {
    onSelect(restaurant)
    setOpen(false)
  }
  const move = (step) => {
    const next = Math.min(matches.length - 1, Math.max(0, highlight + step))
    setHighlight(next)
    listRef.current?.children[next]?.scrollIntoView({ block: 'nearest' })
  }
  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (open) move(event.key === 'ArrowDown' ? 1 : -1)
      else show()
    } else if (event.key === 'Enter' && open && matches[highlight]) {
      event.preventDefault()
      choose(matches[highlight])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-800">
        Restaurant
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && matches[highlight] ? `${id}-${highlight}` : undefined}
          autoComplete="off"
          disabled={disabled}
          value={open ? query : (selected?.name ?? '')}
          placeholder={open && selected ? selected.name : 'Search by name or slug'}
          onFocus={show}
          onClick={() => !open && show()}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setQuery(event.target.value)
            setHighlight(0)
            setOpen(true)
          }}
          className="h-11 w-full rounded-lg border border-slate-300 bg-white pr-10 pl-3 text-slate-900 outline-none placeholder:text-slate-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/30 disabled:bg-slate-100"
        />
        <ChevronsUpDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
      </div>
      {open && (
        <ul
          id={`${id}-list`}
          ref={listRef}
          role="listbox"
          // Keep focus in the input, so choosing an option is not cancelled by blur.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl"
        >
          {matches.map((restaurant, index) => (
            <li
              key={`${restaurant.slug}-${restaurant.rowNumber}`}
              id={`${id}-${index}`}
              role="option"
              aria-selected={restaurant === selected}
              onMouseMove={() => setHighlight(index)}
              onClick={() => choose(restaurant)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2.5 ${index === highlight ? 'bg-emerald-50' : ''}`}
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold text-slate-900">{restaurant.name}</span>
                <span className="block truncate text-sm text-slate-600">{restaurant.slug}</span>
              </span>
              {(restaurant.duplicate || !restaurant.active) && (
                <span className="shrink-0 text-sm font-medium text-slate-600">
                  {restaurant.duplicate ? 'Duplicate' : 'Inactive'}
                </span>
              )}
            </li>
          ))}
          {!matches.length && <li className="px-3 py-3 text-sm text-slate-600">No restaurant matches.</li>}
        </ul>
      )}
    </div>
  )
}
