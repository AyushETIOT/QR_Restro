import { SearchX, UtensilsCrossed, WifiOff } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useActiveCategory } from '../hooks/useActiveCategory'
import { usePageMeta } from '../hooks/usePageMeta'
import { filterMenu, groupByCategory } from '../utils/normalizeMenu'
import { buildTheme } from '../utils/theme'
import BestsellerSection from './BestsellerSection'
import { CategorySidebar, CategoryStrip } from './CategoryNavigation'
import DishSheet from './DishSheet'
import EmptyState from './EmptyState'
import ErrorState from './ErrorState'
import FoodTypeFilter from './FoodTypeFilter'
import Footer, { formatUpdated } from './Footer'
import LoadingSkeleton from './LoadingSkeleton'
import MenuSection from './MenuSection'
import OfferBanner from './OfferBanner'
import RestaurantHeader from './RestaurantHeader'
import RestaurantInfoModal from './RestaurantInfoModal'
import SearchBar from './SearchBar'

/** Draws whatever useMenuData returned: loading, an error, or the restaurant's menu. */
export default function MenuExperience({ menu, notice }) {
  if (menu.settings) return <Menu {...menu} notice={notice} />
  if (menu.loading) return <LoadingSkeleton />
  return <ErrorState error={menu.error} onRetry={menu.refresh} busy={menu.refreshing} />
}

function Menu({ menuItems, settings, refreshing, error, lastUpdated, refresh, notice }) {
  const [query, setQuery] = useState('')
  const [foodType, setFoodType] = useState('ALL')
  const [infoOpen, setInfoOpen] = useState(false)
  const [openItemId, setOpenItemId] = useState(null)
  const searchRef = useRef(null)
  const contentRef = useRef(null)
  const [activeCategory, selectCategory] = useActiveCategory(contentRef)

  const theme = useMemo(
    () => buildTheme(settings.primaryColor, settings.secondaryColor),
    [settings.primaryColor, settings.secondaryColor],
  )
  usePageMeta(settings.restaurantName, theme['--menu-primary'])

  const items = useMemo(
    () => (settings.showUnavailableItems ? menuItems : menuItems.filter((item) => item.available)),
    [menuItems, settings.showUnavailableItems],
  )
  // A refresh can remove the search box or a food type; a hidden filter must not keep filtering.
  const activeQuery = settings.showSearch ? query.trim() : ''
  const activeType = items.some((item) => item.foodType === foodType) ? foodType : 'ALL'
  const visibleItems = useMemo(
    () => filterMenu(items, { query: activeQuery, foodType: activeType }),
    [items, activeQuery, activeType],
  )
  const groups = useMemo(() => groupByCategory(visibleItems), [visibleItems])
  const currency = settings.currencySymbol
  const openItem = items.find((item) => item.id === openItemId)
  const cardProps = {
    currency,
    // A menu without a single photo looks better as a clean text menu than with rows of placeholders.
    showPhotos: useMemo(() => items.some((item) => item.imageUrl), [items]),
    onOpen: (item) => setOpenItemId(item.id),
  }
  const categoryProps = { groups, active: activeCategory, onSelect: selectCategory }

  const goToSearch = () => {
    // Focus first: phones only open the keyboard directly from a tap.
    searchRef.current?.focus({ preventScroll: true })
    searchRef.current?.scrollIntoView({ block: 'center' })
  }

  return (
    <div style={theme} className="flex min-h-dvh flex-col bg-page text-ink">
      {notice}
      {error && (
        <p role="status" className="flex items-center justify-center gap-2 bg-stone-900 px-4 py-2.5 text-center text-sm text-white">
          <WifiOff className="size-4 shrink-0" aria-hidden="true" />
          Couldn’t refresh. Showing the menu from {formatUpdated(lastUpdated)}.
        </p>
      )}
      <RestaurantHeader settings={settings} onShowInfo={() => setInfoOpen(true)} />

      {items.length === 0 ? (
        <main className="flex-1">
          <EmptyState
            icon={UtensilsCrossed}
            title="The menu is being prepared"
            message="Dishes will appear here soon. Please ask the staff what’s cooking today."
          />
        </main>
      ) : (
        <main className="flex-1">
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-5 sm:px-6">
            <OfferBanner text={settings.offerBanner} />
            <div className="space-y-3 md:flex md:items-center md:gap-4 md:space-y-0">
              {settings.showSearch && (
                <div className="min-w-0 flex-1">
                  <SearchBar value={query} onChange={setQuery} inputRef={searchRef} />
                </div>
              )}
              <FoodTypeFilter items={items} value={activeType} onChange={setFoodType} />
            </div>
          </div>
          {groups.length > 0 && <CategoryStrip {...categoryProps} onSearch={settings.showSearch ? goToSearch : null} />}
          <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${groups.length ? 'lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10' : ''}`}>
            {groups.length > 0 && (
              <div className="hidden pt-8 lg:block">
                <CategorySidebar {...categoryProps} />
              </div>
            )}
            <div ref={contentRef} className="min-w-0 scroll-mt-14 lg:scroll-mt-0">
              {settings.showBestsellers && !activeQuery && <BestsellerSection items={visibleItems} {...cardProps} />}
              {groups.map((group) => (
                <MenuSection key={group.name} category={group.name} items={group.items} {...cardProps} />
              ))}
              {groups.length === 0 && (
                <EmptyState
                  icon={SearchX}
                  title="No dishes match"
                  message="Try a different word or food type."
                  actionLabel="Show full menu"
                  onAction={() => {
                    setQuery('')
                    setFoodType('ALL')
                  }}
                />
              )}
            </div>
          </div>
        </main>
      )}

      <Footer settings={settings} lastUpdated={lastUpdated} refreshing={refreshing} onRefresh={refresh} />
      {infoOpen && <RestaurantInfoModal settings={settings} onClose={() => setInfoOpen(false)} />}
      {openItem && <DishSheet item={openItem} currency={currency} onClose={() => setOpenItemId(null)} />}
    </div>
  )
}
