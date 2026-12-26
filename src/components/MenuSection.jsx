import MenuItemCard from './MenuItemCard'

export default function MenuSection({ category, items, ...cardProps }) {
  return (
    <section data-category={category} aria-label={category} className="scroll-mt-14 pt-9 lg:scroll-mt-0">
      <h2 className="flex items-center gap-4 font-display text-2xl sm:text-3xl">
        <span className="min-w-0 break-words">{category}</span>
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
        <span className="font-sans text-sm text-muted">
          {items.length} {items.length === 1 ? 'dish' : 'dishes'}
        </span>
      </h2>
      <ul className="mt-5 grid gap-3.5 md:grid-cols-2 md:gap-5">
        {items.map((item) => (
          <li key={item.id} className="menu-reveal min-w-0">
            <MenuItemCard item={item} {...cardProps} />
          </li>
        ))}
      </ul>
    </section>
  )
}
