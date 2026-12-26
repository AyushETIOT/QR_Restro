import Papa from 'papaparse'

export const MASTER_COLUMNS = ['id', 'restaurant_name', 'slug', 'menu_sheet_url', 'settings_sheet_url', 'active']

export function nextRestaurantId(restaurants) {
  return Math.max(0, ...restaurants.map((r) => Number(r.id)).filter(Number.isSafeInteger)) + 1
}

/** One master sheet row. Tab-separated text pastes into separate cells in Google Sheets. */
export function buildRegistrationRow({ id, name, slug, menuUrl, settingsUrl }) {
  const oneLine = name.replace(/\s+/g, ' ').trim()
  // A leading = + - @ would make Google Sheets treat the name as a formula.
  const safeName = /^[=+\-@]/.test(oneLine) ? `'${oneLine}` : oneLine
  const cells = [String(id), safeName, slug, menuUrl, settingsUrl, 'TRUE']
  return { cells, tsv: cells.join('\t'), csv: Papa.unparse([cells]) }
}
