import { describe, expect, it } from 'vitest'
import { parseCsv } from '../src/services/googleSheetsService'
import { formatPrice } from '../src/utils/formatPrice'
import { filterMenu, groupByCategory, normalizeMenu } from '../src/utils/normalizeMenu'
import { normalizeSettings } from '../src/utils/normalizeSettings'
import { buildRegistrationRow, nextRestaurantId } from '../src/utils/registrationRow'
import { isValidSlug, slugify } from '../src/utils/slugify'
import { buildTheme, contrast, parseHex } from '../src/utils/theme'
import { validateSheetUrl } from '../src/utils/validateSheetUrl'
import { parseBoolean, parsePrice, safeImageUrl, safeUrl } from '../src/utils/values'
import { sheetUrl } from './helpers'

describe('cell values', () => {
  it.each([['TRUE', true], ['yes', true], [' 1 ', true], ['False', false], ['NO', false], ['0', false]])(
    'reads %s as %s', (text, expected) => {
      expect(parseBoolean(text, !expected)).toBe(expected)
    })
  it('uses the fallback for blank or unknown booleans', () => {
    expect(parseBoolean('', true)).toBe(true)
    expect(parseBoolean('maybe', false)).toBe(false)
  })
  it.each([
    ['249', 249], ['₹1,299.50', 1299.5], ['Rs. 249', 249], ['1,49,900', 149900], ['12,50', 12.5],
    ['1.299,50', 1299.5], ['249/-', 249], ['0', 0], ['', null], ['#N/A', null], ['-5', null],
  ])('reads price %s as %s', (text, expected) => {
    expect(parsePrice(text)).toBe(expected)
  })
  it('rejects unsafe URLs', () => {
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', '/a.png', 'https://a:b@c.com', '', 'x']) {
      expect(safeUrl(bad)).toBe('')
    }
    expect(safeUrl(' https://a.com/x.png ')).toBe('https://a.com/x.png')
  })
  it('turns Google Drive links into image links', () => {
    expect(safeImageUrl('https://drive.google.com/file/d/AbC_1-2/view?usp=sharing')).toBe(
      'https://drive.google.com/thumbnail?id=AbC_1-2&sz=w1200')
  })
  it('formats prices', () => {
    expect(formatPrice(149900, '₹')).toBe('₹1,49,900')
    expect(formatPrice(12.5, '$')).toBe('$12.50')
    expect(formatPrice(20, 'AED')).toBe('AED 20')
    expect(formatPrice(null, '₹')).toBe('')
  })
})

describe('menu rows', () => {
  const rows = parseCsv(
    [
      '\uFEFF ID , Category,Item Name,description,price,original-price,food_type,available,sort_order,image_url',
      '7,Starter,Second,,100,80,veg,,2,',
      ',,,,,,,,,',
      '7,starter ,First,,100,150,Non-Veg,FALSE,1,javascript:alert(1)',
      '8,Main,,no name,10,,VEG,TRUE,0,',
      ',Main,Last,"a, ""quoted"" text",abc,,fish,TRUE,,',
    ].join('\r\n'), ['item_name', 'price'], 'Menu')
  const items = normalizeMenu(rows)

  it('skips empty and nameless rows, and sorts by sort_order', () => {
    expect(items.map((i) => i.name)).toEqual(['First', 'Second', 'Last'])
  })
  it('keeps React keys unique when ids repeat or are missing', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(3)
  })
  it('merges category spellings and keeps the readable name', () => {
    expect(groupByCategory(items).map((g) => [g.name, g.items.length])).toEqual([['Starter', 2], ['Main', 1]])
  })
  it('maps the other columns', () => {
    const [first, second, last] = items
    expect(first).toMatchObject({ foodType: 'NON_VEG', available: false, originalPrice: 150, imageUrl: '' })
    expect(second).toMatchObject({ foodType: 'VEG', available: true, originalPrice: null })
    expect(last).toMatchObject({ foodType: null, price: null, description: 'a, "quoted" text' })
  })
  it('filters by name, category, description and food type', () => {
    expect(filterMenu(items, { query: 'QUOTED main' }).map((i) => i.name)).toEqual(['Last'])
    expect(filterMenu(items, { foodType: 'VEG' }).map((i) => i.name)).toEqual(['Second'])
  })
  it('rejects web pages and wrong columns', () => {
    expect(() => parseCsv('<!DOCTYPE html><html>', ['item_name'], 'Menu')).toThrow(/web page/)
    expect(() => parseCsv('key,value\na,b', ['item_name', 'price'], 'Menu')).toThrow(/item_name, price/)
  })
})

describe('settings', () => {
  it('fills in safe defaults', () => {
    const settings = normalizeSettings([{ key: 'Primary Color', value: 'red;background:url(x)' }], 'Fallback')
    expect(settings).toMatchObject({
      restaurantName: 'Fallback', primaryColor: '', currencySymbol: '₹', showSearch: true, showUnavailableItems: true,
    })
    expect(normalizeSettings([], 'X').currencySymbol).toBe('')
  })
  it('builds only valid contact links', () => {
    const settings = normalizeSettings([
      { key: 'phone', value: '+91XXXXXXXXXX' },
      { key: 'whatsapp', value: '+91 98000 00000' },
      { key: 'instagram_url', value: '@cafe.a' },
    ])
    expect(settings).toMatchObject({
      phone: '+91XXXXXXXXXX', phoneHref: '',
      whatsappHref: 'https://wa.me/919800000000', instagramUrl: 'https://www.instagram.com/cafe.a/',
    })
  })
  it.each([['#B45309', '#FEF3C7'], ['#D4AF37', '#12100C'], ['#FFFF00', '#FFFFFF'], ['#000', '#000'], ['#777777', '#808080'], ['', '']])(
    'keeps text readable for %s on %s', (primary, secondary) => {
      const theme = buildTheme(primary, secondary)
      const c = (name) => parseHex(theme[`--menu-${name}`])
      for (const [fg, bg] of [['text', 'page'], ['text', 'surface'], ['muted', 'page'], ['muted', 'surface'],
        ['accent', 'page'], ['accent', 'surface'], ['on-soft', 'soft'], ['on-primary', 'primary']]) {
        expect(contrast(c(fg), c(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(fg === 'on-primary' ? 3.9 : 4.4)
      }
    })
})

describe('slugs, links and rows', () => {
  it('creates slugs', () => {
    expect(slugify('The Royal Kitchen')).toBe('the-royal-kitchen')
    expect(slugify("Café  Joe's & Co.")).toBe('cafe-joes-and-co')
    expect(isValidSlug('cafe-a')).toBe(true)
    for (const bad of ['', 'cafe a', '-a', 'a--b', '../x', 'A']) expect(isValidSlug(bad)).toBe(false)
  })
  it('accepts only published CSV links', () => {
    const good = sheetUrl('good')
    expect(validateSheetUrl(good)).toMatchObject({ valid: true, warning: '' })
    expect(validateSheetUrl(good.replace('gid=0&', '')).warning).toMatch(/first tab/)
    for (const bad of [
      '', 'javascript:alert(1)', good.replace('https', 'http'), good.replace('docs.google.com', 'docs.google.com.evil.io'),
      good.replace('output=csv', 'output=html'), good.replace('/pub?', '/pubhtml?'), 'https://evil.io/demo/a.csv',
      'https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0',
    ]) expect(validateSheetUrl(bad).valid, bad).toBe(false)
  })
  it('creates a row that pastes into six cells', () => {
    const row = buildRegistrationRow({ id: 4, name: '=Evil,\tCafe', slug: 'evil', menuUrl: 'm', settingsUrl: 's' })
    expect(row.tsv.split('\t')).toEqual(['4', "'=Evil, Cafe", 'evil', 'm', 's', 'TRUE'])
    expect(row.csv).toContain('"\'=Evil, Cafe"')
    expect(nextRestaurantId([{ id: '3' }, { id: 'x' }, { id: '' }])).toBe(4)
  })
})
