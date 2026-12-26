import { cleanText, parseBoolean } from './values'
import { isValidSlug, normalizeSlug } from './slugify'
import { validateSheetUrl } from './validateSheetUrl'

/**
 * Turns master sheet rows into restaurants plus a list of problems for the platform owner.
 * Rows with an unusable slug are reported and left out. Rows that share a slug are kept but
 * flagged as duplicates, because it is impossible to tell which one the QR code belongs to.
 */
export function normalizeRestaurants(rows) {
  const restaurants = []
  const issues = []
  const report = (level, message) => issues.push({ level, message })

  for (const row of rows) {
    const name = cleanText(row.restaurant_name)
    const slug = normalizeSlug(row.slug)
    const label = `Row ${row.__row}${name ? ` (${name})` : ''}`
    if (!slug) {
      report('error', `${label}: the slug is missing.`)
      continue
    }
    if (!isValidSlug(slug)) {
      report('error', `${label}: slug "${slug}" is invalid. Use lowercase letters, numbers and hyphens.`)
      continue
    }

    const menu = validateSheetUrl(row.menu_sheet_url)
    const settings = validateSheetUrl(row.settings_sheet_url)
    if (!menu.valid) report('error', `${label}: menu link. ${menu.reason}`)
    if (!settings.valid) report('error', `${label}: settings link. ${settings.reason}`)
    if (menu.valid && menu.url === settings.url) {
      report('error', `${label}: the menu and settings links are the same.`)
    }

    restaurants.push({
      id: cleanText(row.id),
      name: name || slug,
      slug,
      menuUrl: menu.url,
      settingsUrl: settings.url,
      // Anything other than a clear "yes" keeps the menu offline.
      active: parseBoolean(row.active, false),
      duplicate: false,
      rowNumber: row.__row,
    })
  }

  const bySlug = Map.groupBy
    ? Map.groupBy(restaurants, (r) => r.slug)
    : restaurants.reduce((map, r) => map.set(r.slug, [...(map.get(r.slug) || []), r]), new Map())
  for (const [slug, group] of bySlug) {
    if (group.length < 2) continue
    group.forEach((r) => (r.duplicate = true))
    report(
      'error',
      `Duplicate slug "${slug}" on rows ${group.map((r) => r.rowNumber).join(', ')}. ` +
        'This menu stays blocked until only one row uses the slug.',
    )
  }

  const owners = new Map()
  for (const restaurant of restaurants) {
    for (const url of new Set([restaurant.menuUrl, restaurant.settingsUrl])) {
      if (!url) continue
      const owner = owners.get(url)
      if (owner && owner.slug !== restaurant.slug) {
        report('warning', `"${restaurant.slug}" and "${owner.slug}" use the same sheet link, so they show the same data.`)
      } else {
        owners.set(url, restaurant)
      }
    }
  }

  return { restaurants, issues }
}
