import { config } from '../config'
import { ERROR, SheetError } from '../utils/sheetError'
import { normalizeRestaurants } from '../utils/normalizeRestaurant'
import { normalizeSettings } from '../utils/normalizeSettings'
import { isValidSlug, normalizeSlug } from '../utils/slugify'
import {
  fetchCsv,
  fetchRestaurantMenu,
  fetchRestaurantSettings,
  parseCsv,
} from './googleSheetsService'

const MASTER_HEADERS = ['restaurant_name', 'slug', 'menu_sheet_url', 'settings_sheet_url', 'active']

// Only the registry (which restaurant owns which links) is shared. Menu data never is.
let registry = null
let pending = null

async function loadRegistry() {
  if (!config.masterSheetUrl) {
    throw new SheetError(ERROR.MASTER_NOT_CONFIGURED, 'VITE_MASTER_SHEET_URL is not set.')
  }
  try {
    const text = await fetchCsv(config.masterSheetUrl, { sheetName: 'Master sheet' })
    const result = normalizeRestaurants(parseCsv(text, MASTER_HEADERS, 'Master sheet'))
    registry = { ...result, fetchedAt: Date.now() }
    return registry
  } catch (error) {
    if (error.code === ERROR.OFFLINE) throw error
    throw new SheetError(ERROR.MASTER_UNAVAILABLE, error.message)
  }
}

/** Returns { restaurants, issues, fetchedAt }. Simultaneous callers share one request. */
export async function fetchMasterRestaurants({ force = false } = {}) {
  if (!force && registry && Date.now() - registry.fetchedAt < config.registryMaxAge) return registry
  pending ??= loadRegistry().finally(() => {
    pending = null
  })
  return pending
}

export function clearRegistryCache() {
  registry = null
  pending = null
}

/** Returns the one active restaurant with exactly this slug, or throws. */
export async function getRestaurantBySlug(slug, options) {
  const wanted = normalizeSlug(slug)
  if (!isValidSlug(wanted)) throw new SheetError(ERROR.INVALID_SLUG, 'This menu address is not valid.')

  const { restaurants } = await fetchMasterRestaurants(options)
  const matches = restaurants.filter((restaurant) => restaurant.slug === wanted)
  if (!matches.length) throw new SheetError(ERROR.NOT_FOUND, 'No restaurant uses this menu address.')
  // Showing either row could show the wrong restaurant, so show neither.
  if (matches.length > 1) throw new SheetError(ERROR.DUPLICATE_SLUG, 'This menu address is registered twice.')
  if (!matches[0].active) throw new SheetError(ERROR.INACTIVE, 'This menu is switched off.')
  return matches[0]
}

/**
 * Loads one restaurant's menu and settings in parallel. The menu is required. If only Settings
 * fails, the caller's earlier settings for this same restaurant are kept, or plain defaults used.
 */
async function loadSheets(restaurant, { signal, previousSettings }) {
  if (restaurant.menuUrl && restaurant.menuUrl === restaurant.settingsUrl) {
    throw new SheetError(ERROR.INVALID_SHEET_URL, 'The menu and settings links are the same.')
  }
  let settingsError = null
  const [menuItems, settings] = await Promise.all([
    fetchRestaurantMenu(restaurant.menuUrl, { signal }),
    fetchRestaurantSettings(restaurant.settingsUrl, { signal, fallbackName: restaurant.name }).catch(
      (error) => {
        settingsError = error
        return previousSettings || normalizeSettings([], restaurant.name)
      },
    ),
  ])
  return { restaurant, menuItems, settings, settingsError }
}

export async function fetchRestaurantData(slug, { force, signal, previousSettings } = {}) {
  const restaurant = await getRestaurantBySlug(slug, { force })
  signal?.throwIfAborted()
  return loadSheets(restaurant, { signal, previousSettings })
}

/** Loads a menu straight from two sheet links, for /quick-menu and draft previews. */
export function fetchDirectSheets(menuUrl, settingsUrl, { signal, previousSettings } = {}) {
  const restaurant = { id: '', name: 'Menu', slug: '', menuUrl, settingsUrl, active: true }
  return loadSheets(restaurant, { signal, previousSettings })
}
