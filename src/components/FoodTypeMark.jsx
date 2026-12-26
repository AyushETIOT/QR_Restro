const TYPES = {
  VEG: { label: 'Veg', color: '#15803d' },
  NON_VEG: { label: 'Non-veg', color: '#b42318' },
  EGG: { label: 'Contains egg', color: '#b7791f' },
}

export const foodTypeLabel = (type) => TYPES[type]?.label ?? ''

/** The familiar square-and-dot food mark. The shape also differs, not only the colour. */
export default function FoodTypeMark({ type, decorative = false }) {
  const mark = TYPES[type]
  if (!mark) return null
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': mark.label }
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" {...a11y}>
      <rect x="1" y="1" width="14" height="14" rx="2.5" fill="#fff" stroke={mark.color} strokeWidth="1.6" />
      {type === 'NON_VEG' ? (
        <path d="M8 4.2 12 11.4H4z" fill={mark.color} />
      ) : type === 'EGG' ? (
        <ellipse cx="8" cy="8.2" rx="2.9" ry="3.8" fill={mark.color} />
      ) : (
        <circle cx="8" cy="8" r="3.5" fill={mark.color} />
      )}
    </svg>
  )
}
