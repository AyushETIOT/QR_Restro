import { cleanText, parseBoolean, parsePrice, safeImageUrl } from './values'

const FOOD_TYPES = {
  veg: 'VEG',
  vegetarian: 'VEG',
  nonveg: 'NON_VEG',
  nonvegetarian: 'NON_VEG',
  egg: 'EGG',
  eggetarian: 'EGG',
}

// An unknown value stays unknown: guessing "veg" could mislead a guest.
export function normalizeFoodType(value) {
  return FOOD_TYPES[cleanText(value).toLowerCase().replace(/[^a-z]/g, '')] ?? null
}

export function normalizeMenu(rows) {
  const usedIds = new Set()
  const categoryNames = new Map()
  const items = []

  for (const row of rows) {
    const name = cleanText(row.item_name)
    if (!name) continue

    const baseId = cleanText(row.id) || `row-${row.__row}`
    let id = baseId
    for (let n = 2; usedIds.has(id); n += 1) id = `${baseId}-${n}`
    usedIds.add(id)

    // "starter" and "Starter " are one category; the first spelling in the sheet wins.
    const rawCategory = cleanText(row.category).replace(/\s+/g, ' ') || 'More'
    const categoryKey = rawCategory.toLowerCase()
    if (!categoryNames.has(categoryKey)) categoryNames.set(categoryKey, rawCategory)

    const price = parsePrice(row.price)
    const originalPrice = parsePrice(row.original_price)
    const sortText = cleanText(row.sort_order)
    const sortOrder = sortText === '' ? NaN : Number(sortText)

    items.push({
      id,
      category: categoryNames.get(categoryKey),
      name,
      description: cleanText(row.description),
      price,
      originalPrice: price !== null && originalPrice > price ? originalPrice : null,
      imageUrl: safeImageUrl(row.image_url),
      foodType: normalizeFoodType(row.food_type),
      available: parseBoolean(row.available, true),
      offer: cleanText(row.offer),
      isBestseller: parseBoolean(row.is_bestseller, false),
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : Number.MAX_SAFE_INTEGER,
    })
  }

  // Array.sort is stable, so ties keep the order used in the sheet.
  return items.sort((a, b) => a.sortOrder - b.sortOrder)
}

/** Groups items by category, in the order the categories first appear. */
export function groupByCategory(items) {
  const groups = new Map()
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, [])
    groups.get(item.category).push(item)
  }
  return [...groups].map(([name, categoryItems]) => ({ name, items: categoryItems }))
}

export function filterMenu(items, { query = '', foodType = 'ALL' } = {}) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return items.filter((item) => {
    if (foodType !== 'ALL' && item.foodType !== foodType) return false
    const haystack = `${item.name} ${item.category} ${item.description}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
