import { formatPrice } from '../utils/formatPrice'

export default function ItemPrice({ item, currency, large = false }) {
  if (item.price === null) return <p className="text-sm text-muted">Ask for price</p>
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className={`font-bold ${large ? 'text-2xl' : 'text-lg'}`}>{formatPrice(item.price, currency)}</span>
      {item.originalPrice !== null && (
        <s className={`text-muted ${large ? 'text-base' : 'text-sm'}`}>
          <span className="sr-only">Was </span>
          {formatPrice(item.originalPrice, currency)}
        </s>
      )}
    </p>
  )
}
