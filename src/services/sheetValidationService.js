import { validateSheetUrl } from '../utils/validateSheetUrl'
import { fetchRestaurantMenu, fetchRestaurantSettings } from './googleSheetsService'

const dishes = (n) => `${n} ${n === 1 ? 'dish' : 'dishes'}`

async function checkMenu(url) {
  const { valid, reason, warning } = validateSheetUrl(url)
  if (!valid) return { ok: false, message: reason, warnings: [] }
  try {
    const items = await fetchRestaurantMenu(url)
    const warnings = warning ? [warning] : []
    const count = (test) => items.filter(test).length
    const noPrice = count((item) => item.price === null)
    const noType = count((item) => !item.foodType)
    if (!items.length) warnings.push('The menu has no dishes yet.')
    if (noPrice) warnings.push(`${dishes(noPrice)} without a readable price.`)
    if (noType) warnings.push(`${dishes(noType)} without a valid food_type.`)
    const categories = new Set(items.map((item) => item.category)).size
    return {
      ok: true,
      message: `${dishes(items.length)} in ${categories} ${categories === 1 ? 'category' : 'categories'}.`,
      warnings,
    }
  } catch (error) {
    return { ok: false, message: error.message, warnings: [] }
  }
}

async function checkSettings(url, expectedName) {
  const { valid, reason, warning } = validateSheetUrl(url)
  if (!valid) return { ok: false, message: reason, warnings: [] }
  try {
    const settings = await fetchRestaurantSettings(url)
    const warnings = warning ? [warning] : []
    const name = settings.restaurantName
    if (!name) warnings.push('restaurant_name is missing.')
    else if (expectedName && name.toLowerCase() !== expectedName.trim().toLowerCase()) {
      warnings.push(`The sheet belongs to "${name}", but you entered "${expectedName.trim()}".`)
    }
    if (!settings.primaryColor) warnings.push('primary_color is missing or not a hex colour, so the default is used.')
    return { ok: true, message: name ? `Settings for ${name}.` : 'Settings found.', warnings }
  } catch (error) {
    return { ok: false, message: error.message, warnings: [] }
  }
}

/** Downloads both sheets and checks them the same way the live menu would. */
export async function validateSheets({ menuUrl, settingsUrl, expectedName = '' }) {
  const menuLink = validateSheetUrl(menuUrl)
  if (menuLink.valid && menuLink.url === validateSheetUrl(settingsUrl).url) {
    const same = { ok: false, message: 'Both links are the same. Publish each tab separately.', warnings: [] }
    return { ok: false, menu: same, settings: same }
  }
  const [menu, settings] = await Promise.all([checkMenu(menuUrl), checkSettings(settingsUrl, expectedName)])
  return { ok: menu.ok && settings.ok, menu, settings }
}
