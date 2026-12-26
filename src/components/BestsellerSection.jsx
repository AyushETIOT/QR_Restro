import DishPhoto from './DishPhoto'
import FoodTypeMark from './FoodTypeMark'
import ItemPrice from './ItemPrice'

export default function BestsellerSection({ items, currency, showPhotos, onOpen }) {
  const bestsellers = items.filter((item) => item.isBestseller && item.available)
  if (!bestsellers.length) return null
  return (
    <section aria-labelledby="bestsellers" className="pt-7">
      <h2 id="bestsellers" className="font-display text-2xl sm:text-3xl">
        Bestsellers
      </h2>
      <ul className="no-scrollbar -mx-4 mt-4 flex snap-x scroll-px-4 gap-3.5 overflow-x-auto px-4 pb-6 sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 lg:mx-0 lg:scroll-px-1 lg:px-1">
        {bestsellers.map((item) => (
          <li
            key={item.id}
            className={`relative flex shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[1.75rem] shadow-card transition duration-300 active:scale-[.97] ${
              showPhotos ? 'h-72 w-56 bg-stone-900 text-white sm:h-80 sm:w-64' : 'w-60 bg-surface'
            }`}
          >
            {showPhotos && (
              <div className="absolute inset-0">
                <DishPhoto item={item} iconClass="size-14 mb-24" />
                <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/55 via-35% to-transparent to-70%" />
              </div>
            )}
            {item.offer && (
              <span
                className={`max-w-[calc(100%-1.5rem)] truncate rounded-full bg-primary px-3 py-1 text-xs font-bold text-on-primary ${
                  showPhotos ? 'absolute top-3 left-3' : 'mt-4 ml-4 self-start'
                }`}
              >
                {item.offer}
              </span>
            )}
            <div className={`relative p-4 ${showPhotos ? '[&_s]:text-white/80 [&_p]:text-white' : ''}`}>
              <FoodTypeMark type={item.foodType} />
              <h3 className="mt-2 line-clamp-2 text-lg leading-snug font-bold break-words">
                {item.name}
              </h3>
              <div className="mt-1">
                <ItemPrice item={item} currency={currency} />
              </div>
            </div>
            <button
              type="button"
              aria-label={`Show ${item.name}`}
              onClick={() => onOpen(item)}
              className="absolute inset-0 rounded-[1.75rem] -outline-offset-4"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
