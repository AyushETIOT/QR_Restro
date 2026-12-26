import { Award } from 'lucide-react'
import DishPhoto from './DishPhoto'
import FoodTypeMark, { foodTypeLabel } from './FoodTypeMark'
import ItemPrice from './ItemPrice'
import Sheet from './Sheet'

export default function DishSheet({ item, currency, onClose }) {
  return (
    <Sheet labelledBy="dish-title" onClose={onClose}>
      {item.imageUrl && (
        <div className="relative aspect-[4/3] overflow-hidden bg-soft">
          <DishPhoto item={item} alt={item.name} iconClass="size-14" className={item.available ? '' : 'grayscale'} />
        </div>
      )}
      <div className={`px-6 ${item.imageUrl ? 'pt-5' : 'pt-7'}`}>
        <div className="flex min-h-5 flex-wrap items-center gap-x-4 gap-y-1 pr-12 text-sm text-muted">
          {item.foodType && (
            <span className="flex items-center gap-2">
              <FoodTypeMark type={item.foodType} decorative />
              {foodTypeLabel(item.foodType)}
            </span>
          )}
          {item.isBestseller && (
            <span className="flex items-center gap-1 font-bold text-accent">
              <Award className="size-4" aria-hidden="true" />
              Bestseller
            </span>
          )}
        </div>
        <h2 id="dish-title" className="mt-3 font-display text-3xl leading-tight text-balance break-words">
          {item.name}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <ItemPrice item={item} currency={currency} large />
          {item.available
            ? item.offer && (
                <span className="rounded-lg bg-primary px-2.5 py-1 text-sm font-bold break-words text-on-primary">{item.offer}</span>
              )
            : <span className="rounded-lg bg-stone-900 px-2.5 py-1 text-sm font-bold text-white">Sold out</span>}
        </div>
        {item.description && <p className="mt-4 text-lg leading-relaxed break-words text-muted">{item.description}</p>}
      </div>
    </Sheet>
  )
}
