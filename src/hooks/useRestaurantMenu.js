import { useCallback } from 'react'
import { fetchRestaurantData } from '../services/restaurantRegistryService'
import { normalizeSlug } from '../utils/slugify'
import { useMenuData } from './useMenuData'

/** The menu registered under `slug` in the master sheet, kept up to date. */
export function useRestaurantMenu(slug) {
  const key = normalizeSlug(slug)
  const load = useCallback((options) => fetchRestaurantData(key, options), [key])
  return useMenuData(key, load)
}
