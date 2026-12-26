import Papa from 'papaparse'
import { config } from '../config'
import { ERROR, SheetError } from '../utils/sheetError'
import { normalizeHeader } from '../utils/values'
import { normalizeMenu } from '../utils/normalizeMenu'
import { normalizeSettings } from '../utils/normalizeSettings'
import { validateSheetUrl } from '../utils/validateSheetUrl'

/** Parses CSV text into row objects. `__row` is the row number as seen in Google Sheets. */
export function parseCsv(text, requiredHeaders, sheetName) {
  const invalid = (detail) => new SheetError(ERROR.INVALID_CSV, `${sheetName}: ${detail}`)
  if (/^\s*<(!doctype|html)/i.test(text)) {
    throw invalid('Google returned a web page instead of CSV. Check that the tab is published as CSV.')
  }
  const { data } = Papa.parse(text.replace(/^\uFEFF/, ''), { skipEmptyLines: false })
  const headers = (data[0] || []).map(normalizeHeader)
  const missing = requiredHeaders.filter((header) => !headers.includes(header))
  if (missing.length) throw invalid(`missing column${missing.length > 1 ? 's' : ''} ${missing.join(', ')}.`)

  const rows = []
  data.slice(1).forEach((cells, index) => {
    if (cells.every((cell) => !cell.trim())) return
    const row = { __row: index + 2 }
    headers.forEach((header, i) => {
      if (header && !(header in row)) row[header] = cells[i] ?? ''
    })
    rows.push(row)
  })
  return rows
}

/** Tries once more after a dropped connection, for example when a phone changes from Wi-Fi to mobile data. */
async function fetchWithRetry(url, options) {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (options.signal.aborted || navigator.onLine === false) throw error
    await new Promise((resolve) => setTimeout(resolve, 500))
    return fetch(url, options)
  }
}

/** Downloads a published CSV. `signal` cancels it, for example when the guest leaves the page. */
export async function fetchCsv(sheetUrl, { signal, sheetName = 'Sheet' } = {}) {
  const check = validateSheetUrl(sheetUrl)
  if (!check.valid) throw new SheetError(ERROR.INVALID_SHEET_URL, `${sheetName}: ${check.reason}`)

  const timeout = new AbortController()
  const timer = setTimeout(() => timeout.abort(), config.requestTimeout)
  const cancel = () => timeout.abort()
  signal?.addEventListener('abort', cancel)
  try {
    signal?.throwIfAborted()
    const response = await fetchWithRetry(check.url, {
      signal: timeout.signal,
      cache: 'no-store', // Skip the browser cache; Google's own cache still applies.
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.text()
  } catch (error) {
    if (signal?.aborted) throw error
    if (navigator.onLine === false) throw new SheetError(ERROR.OFFLINE, 'You are offline.')
    // Google does not send CORS headers with errors, so an unpublished sheet looks like a network failure.
    throw new SheetError(
      ERROR.SHEET_UNAVAILABLE,
      `${sheetName}: could not be loaded. Check the connection and that the sheet is still shared or published.`,
    )
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }
}

export async function fetchRestaurantMenu(menuUrl, options) {
  const text = await fetchCsv(menuUrl, { ...options, sheetName: 'Menu sheet' })
  return normalizeMenu(parseCsv(text, ['item_name', 'price'], 'Menu sheet'))
}

export async function fetchRestaurantSettings(settingsUrl, { fallbackName, ...options } = {}) {
  const text = await fetchCsv(settingsUrl, { ...options, sheetName: 'Settings sheet' })
  return normalizeSettings(parseCsv(text, ['key', 'value'], 'Settings sheet'), fallbackName)
}
