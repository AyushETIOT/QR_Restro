import { Search, X } from 'lucide-react'

export default function SearchBar({ value, onChange, inputRef }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-accent" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        placeholder="What are you craving?"
        aria-label="Search the menu"
        className="h-14 w-full rounded-full border border-line bg-surface pr-14 pl-13 text-base text-ink shadow-card transition outline-none placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
          className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
