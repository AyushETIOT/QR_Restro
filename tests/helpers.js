import { vi } from 'vitest'

export const sheetUrl = (name, gid = 0) =>
  `https://docs.google.com/spreadsheets/d/e/2PACX-${name.padEnd(30, '_')}/pub?gid=${gid}&single=true&output=csv`

export const MASTER_HEADER = 'id,restaurant_name,slug,menu_sheet_url,settings_sheet_url,active'
export const MENU_HEADER = 'id,category,item_name,description,price,original_price,image_url,food_type,available,offer,is_bestseller,sort_order'

export function masterCsv(...rows) {
  return [MASTER_HEADER, ...rows.map(([slug, active = 'TRUE', sheet = slug], i) =>
    [i + 1, `Name ${slug}`, slug, sheetUrl(sheet, 1), sheetUrl(sheet, 2), active].join(','))].join('\n')
}

export const menuCsv = (name, price) => `${MENU_HEADER}\n1,Main,${name},,${price},,,VEG,TRUE,,FALSE,1`
export const settingsCsv = (name, color) => `key,value\nrestaurant_name,${name}\nprimary_color,${color}`

/** Fake Google Sheets: `sheets` maps URL → CSV text, Error, or a promise of either. */
export function mockSheets(sheets) {
  const fetchMock = vi.fn(async (url, { signal } = {}) => {
    const body = await sheets[url]
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    if (body === undefined || body instanceof Error) throw new TypeError('Failed to fetch')
    return new Response(body)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
