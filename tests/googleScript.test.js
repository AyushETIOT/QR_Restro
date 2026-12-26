import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { parseCsv } from '../src/services/googleSheetsService'
import { normalizeMenu } from '../src/utils/normalizeMenu'
import { normalizeRestaurants } from '../src/utils/normalizeRestaurant'
import { normalizeSettings } from '../src/utils/normalizeSettings'
import { getSheetEditUrl, validateSheetUrl } from '../src/utils/validateSheetUrl'

// A small stand-in for Google's services, enough to run Code.gs and read back what it wrote.
function loadScript({ sharingAllowed = true } = {}) {
  const books = new Map()
  const props = {}
  const chain = (target) => new Proxy(target, {
    get: (t, key, self) => (key in t ? t[key] : () => self),
  })
  const makeSheet = (book, gid) => {
    const cells = []
    const sheet = {
      cells,
      name: 'Sheet1',
      setName(name) { sheet.name = name; return proxy },
      getName: () => sheet.name,
      getSheetId: () => gid,
      getParent: () => book,
      getMaxRows: () => 1000,
      getLastRow: () => cells.length,
      getDataRange: () => sheet.getRange(1, 1, Math.max(1, cells.length), 6),
      getRange: (row, col, rows, cols) => chain({
        getValues: () => Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => cells[row - 1 + r]?.[col - 1 + c] ?? '')),
        setValues(values) {
          values.forEach((line, r) => line.forEach((value, c) => {
            ;(cells[row - 1 + r] ??= [])[col - 1 + c] = typeof value === 'string' ? value.replace(/^'/, '') : value
          }))
          return chain(this)
        },
      }),
    }
    const proxy = chain(sheet)
    return proxy
  }
  const create = (name) => {
    const id = `sheet-id-${'x'.repeat(20)}-${books.size + 1}`
    const sheets = []
    const book = {
      name, sheets, trashed: false, shared: false,
      getId: () => id,
      getUrl: () => `https://docs.google.com/spreadsheets/d/${id}/edit`,
      getSheets: () => sheets,
      getSheetByName: (n) => sheets.find((s) => s.getName() === n) || null,
      insertSheet: (n) => { sheets.push(makeSheet(book, sheets.length * 111).setName(n)); return sheets.at(-1) },
    }
    sheets.push(makeSheet(book, 0))
    books.set(id, book)
    return book
  }
  const google = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => (props[k] = v) }) },
    SpreadsheetApp: {
      create, flush() {}, openById: (id) => books.get(id), getActiveSpreadsheet: () => null,
      newDataValidation: () => chain({}),
    },
    DriveApp: {
      Access: {}, Permission: {},
      getFileById: (id) => ({
        setSharing() { if (!sharingAllowed && books.size > 1) throw new Error('denied'); books.get(id).shared = true },
        setTrashed: (v) => (books.get(id).trashed = v),
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ setMimeType: () => text }) },
    Utilities: { getUuid: () => crypto.randomUUID() },
    Logger: { log() {} },
  }
  const code = readFileSync('google-script/Code.gs', 'utf8')
  const script = new Function(...Object.keys(google), `${code}; return { setup, doPost }`)(...Object.values(google))
  const post = (body) => JSON.parse(script.doPost({ postData: { contents: JSON.stringify(body) } }))
  return { script, post, props, books }
}

const toRows = (sheet, headers) =>
  parseCsv(sheet.cells.map((row) => row.map((v) => `"${v === true ? 'TRUE' : v}"`).join(',')).join('\n'), headers, 'T')

describe('google-script/Code.gs', () => {
  let google
  const add = (name, slug, passcode = google.props.PASSCODE) => google.post({ name, slug, passcode })
  beforeEach(() => {
    google = loadScript()
    google.script.setup()
  })

  it('creates a separate, app-readable sheet for every customer', () => {
    const first = add('Cafe A', 'cafe-a')
    const second = add('=Biryani House', 'biryani-house')
    expect(first.ok && second.ok).toBe(true)
    const [master, cafe, biryani] = [...google.books.values()]
    const { restaurants, issues } = normalizeRestaurants(toRows(master.sheets[0], ['slug']))
    expect(issues).toEqual([])
    expect(restaurants.map((r) => [r.id, r.name, r.slug, r.active])).toEqual([
      ['1', 'Cafe A', 'cafe-a', true], ['2', '=Biryani House', 'biryani-house', true],
    ])
    expect(new Set(restaurants.flatMap((r) => [r.menuUrl, r.settingsUrl])).size).toBe(4)
    expect(getSheetEditUrl(restaurants[0].menuUrl)).toBe(first.sheetUrl)
    for (const [book, name] of [[cafe, 'Cafe A'], [biryani, '=Biryani House']]) {
      expect(book.shared).toBe(true)
      expect(normalizeMenu(toRows(book.getSheetByName('Menu'), ['item_name', 'price']))).toEqual([])
      expect(normalizeSettings(toRows(book.getSheetByName('Settings'), ['key', 'value']))).toMatchObject({
        restaurantName: name, currencySymbol: '₹', showSearch: true,
      })
    }
  })
  it('refuses a wrong passcode, a used address and bad input without creating a sheet', () => {
    add('Cafe A', 'cafe-a')
    expect(add('X', 'x', 'wrong').code).toBe('PASSCODE')
    expect(add('X', 'x', '').code).toBe('PASSCODE')
    expect(add('Cafe A', 'cafe-a').code).toBe('TAKEN')
    expect(add('', 'x').ok).toBe(false)
    expect(add('X', '../x').ok).toBe(false)
    expect(google.books.size).toBe(2)
  })
  it('removes the sheet and registers nothing when sharing is blocked', () => {
    google = loadScript({ sharingAllowed: false })
    google.script.setup()
    expect(add('Cafe A', 'cafe-a').message).toMatch(/did not allow/)
    const [master, cafe] = [...google.books.values()]
    expect(cafe.trashed).toBe(true)
    expect(master.sheets[0].cells).toHaveLength(1)
  })
})

it('accepts shared CSV links only with a tab number', () => {
  const link = `https://docs.google.com/spreadsheets/d/${'a'.repeat(44)}/export?format=csv`
  expect(validateSheetUrl(`${link}&gid=12`).valid).toBe(true)
  expect(validateSheetUrl(link).valid).toBe(false)
  expect(validateSheetUrl(link.replace('csv', 'xlsx') + '&gid=1').valid).toBe(false)
})
