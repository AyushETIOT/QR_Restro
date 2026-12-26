import { Award } from 'lucide-react'
import DishPhoto from './DishPhoto'
import FoodTypeMark from './FoodTypeMark'
import ItemPrice from './ItemPrice'

/** The whole card opens the dish. Without any photos in the menu, the photo column is left out. */
export default function MenuItemCard({ item, currency, showPhotos, onOpen }) {
  const soldOut = !item.available
  return (
    <article className="group relative flex h-full gap-4 rounded-[1.75rem] bg-surface p-3.5 pl-5 shadow-card transition duration-300 active:scale-[.985] hover:-translate-y-0.5 hover:shadow-lift">
      <div className={`min-w-0 flex-1 py-1.5 ${soldOut ? 'opacity-70' : ''}`}>
        <div className="flex min-h-5 flex-wrap items-center gap-x-2.5 gap-y-1">
          <FoodTypeMark type={item.foodType} />
          {item.isBestseller && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-accent">
              <Award className="size-3.5" aria-hidden="true" />
              Bestseller
            </span>
          )}
        </div>
        <h3 className="mt-1.5 text-lg leading-snug font-bold break-words">
          <button type="button" onClick={() => onOpen(item)} className="text-left after:absolute after:inset-0 after:rounded-[1.75rem]">
            {item.name}
          </button>
        </h3>
        <div className="mt-1">
          <ItemPrice item={item} currency={currency} />
        </div>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed break-words text-muted">{item.description}</p>
        )}
        {item.offer && !soldOut && (
          <p className="mt-2.5 inline-block rounded-lg bg-soft px-2.5 py-1 text-xs font-bold break-words text-on-soft">{item.offer}</p>
        )}
        {soldOut && !showPhotos && <p className="mt-2.5 text-sm font-bold">Sold out</p>}
      </div>
      {showPhotos && (
        <div className="relative size-30 shrink-0 overflow-hidden rounded-3xl bg-soft sm:size-34">
          <DishPhoto
            item={item}
            loading="lazy"
            className={soldOut ? 'grayscale' : 'transition-[opacity,scale] duration-500 group-hover:scale-105'}
          />
          {soldOut && (
            <span className="absolute inset-x-0 bottom-0 bg-stone-900 py-1.5 text-center text-xs font-bold text-white">Sold out</span>
          )}
        </div>
      )}
    </article>
  )
}
