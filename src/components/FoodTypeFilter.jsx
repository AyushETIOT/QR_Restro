import FoodTypeMark from './FoodTypeMark'

const OPTIONS = [
  { value: 'ALL', label: 'All' },
  { value: 'VEG', label: 'Veg' },
  { value: 'NON_VEG', label: 'Non-Veg' },
  { value: 'EGG', label: 'Egg' },
]

/** Offers only the food types this menu contains, and hides when there is nothing to choose. */
export default function FoodTypeFilter({ items, value, onChange }) {
  const present = new Set(items.map((item) => item.foodType))
  const options = OPTIONS.filter((option) => option.value === 'ALL' || present.has(option.value))
  if (options.length < 3) return null
  return (
    <div className="no-scrollbar -mx-4 flex shrink-0 gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 md:mx-0 md:px-0" role="group" aria-label="Food type">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition active:scale-95 ${
            value === option.value ? 'border-accent bg-soft text-on-soft' : 'border-line bg-surface text-ink'
          }`}
        >
          <FoodTypeMark type={option.value} decorative />
          {option.label}
        </button>
      ))}
    </div>
  )
}
