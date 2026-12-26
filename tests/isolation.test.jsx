import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { config } from '../src/config'
import { useRestaurantMenu } from '../src/hooks/useRestaurantMenu'
import RestaurantMenuPage from '../src/pages/RestaurantMenuPage'
import { clearRegistryCache, fetchMasterRestaurants, fetchRestaurantData } from '../src/services/restaurantRegistryService'
import { masterCsv, menuCsv, mockSheets, settingsCsv, sheetUrl } from './helpers'

const MASTER = sheetUrl('master')
let sheets

beforeEach(() => {
  config.masterSheetUrl = MASTER
  clearRegistryCache()
  localStorage.clear()
  sheets = {
    [MASTER]: masterCsv(['cafe-a'], ['biryani-house'], ['royal-kitchen'], ['pizza-corner', 'FALSE']),
    [sheetUrl('cafe-a', 1)]: menuCsv('Latte', 160),
    [sheetUrl('cafe-a', 2)]: settingsCsv('Cafe A', '#00ff00'),
    [sheetUrl('biryani-house', 1)]: menuCsv('Biryani', 299),
    [sheetUrl('biryani-house', 2)]: settingsCsv('Biryani House', '#ff0000'),
    [sheetUrl('royal-kitchen', 1)]: menuCsv('Thali', 899),
    [sheetUrl('royal-kitchen', 2)]: settingsCsv('Royal Kitchen', '#000000'),
  }
})
afterEach(cleanup)

const open = (slug) => renderHook(({ slug: s }) => useRestaurantMenu(s), { initialProps: { slug } })
const loaded = (result) => waitFor(() => expect(result.current.loading).toBe(false))

describe('registry', () => {
  it.each([['cafe-a', 'Latte', 160, 'Cafe A'], ['biryani-house', 'Biryani', 299, 'Biryani House'], ['royal-kitchen', 'Thali', 899, 'Royal Kitchen']])(
    'loads only the sheets of %s', async (slug, dish, price, name) => {
      const fetchMock = mockSheets(sheets)
      const data = await fetchRestaurantData(` ${slug.toUpperCase()} `)
      expect(data.menuItems).toMatchObject([{ name: dish, price }])
      expect(data.settings.restaurantName).toBe(name)
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([MASTER, sheetUrl(slug, 1), sheetUrl(slug, 2)])
    })
  it.each([['pizza-corner', 'INACTIVE'], ['unknown', 'NOT_FOUND'], ['../cafe-a', 'INVALID_SLUG']])(
    'blocks %s with %s and fetches no restaurant sheet', async (slug, code) => {
      const fetchMock = mockSheets(sheets)
      await expect(fetchRestaurantData(slug)).rejects.toMatchObject({ code })
      expect(fetchMock.mock.calls.every(([url]) => url === MASTER)).toBe(true)
    })
  it('blocks and reports duplicate slugs', async () => {
    sheets[MASTER] = masterCsv(['cafe-a'], ['Cafe-A ', 'TRUE', 'biryani-house'])
    mockSheets(sheets)
    await expect(fetchRestaurantData('cafe-a')).rejects.toMatchObject({ code: 'DUPLICATE_SLUG' })
    expect((await fetchMasterRestaurants()).issues[0].message).toMatch(/Duplicate slug "cafe-a" on rows 2, 3/)
  })
  it('never fetches a link that is not a published sheet', async () => {
    sheets[MASTER] = masterCsv(['cafe-a']).replaceAll('docs.google.com', 'evil.example')
    const fetchMock = mockSheets(sheets)
    await expect(fetchRestaurantData('cafe-a')).rejects.toMatchObject({ code: 'INVALID_SHEET_URL' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
  it('finds a restaurant added to the master sheet later', async () => {
    mockSheets(sheets)
    await expect(fetchRestaurantData('new-place')).rejects.toMatchObject({ code: 'NOT_FOUND' })
    sheets[MASTER] = masterCsv(['new-place', 'TRUE', 'cafe-a'])
    expect((await fetchRestaurantData('new-place', { force: true })).menuItems[0].name).toBe('Latte')
  })
  it('retries once after a dropped connection', async () => {
    const fetchMock = mockSheets(sheets)
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    expect((await fetchRestaurantData('cafe-a')).menuItems[0].name).toBe('Latte')
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })
  it('still shows the menu when only Settings fails', async () => {
    sheets[sheetUrl('cafe-a', 2)] = new Error('down')
    mockSheets(sheets)
    const data = await fetchRestaurantData('cafe-a')
    expect(data.menuItems).toHaveLength(1)
    expect(data.settings.restaurantName).toBe('Name cafe-a')
  })
})

describe('useRestaurantMenu', () => {
  it('hides the old restaurant at once and ignores its late answer', async () => {
    let answerCafe
    sheets[sheetUrl('cafe-a', 1)] = new Promise((resolve) => (answerCafe = resolve))
    mockSheets(sheets)
    const seen = []
    const { result, rerender } = renderHook(({ slug }) => {
      const menu = useRestaurantMenu(slug)
      seen.push([slug, menu.settings?.restaurantName, menu.menuItems[0]?.name])
      return menu
    }, { initialProps: { slug: 'cafe-a' } })
    rerender({ slug: 'biryani-house' })
    await loaded(result)
    await act(async () => answerCafe(menuCsv('Latte', 160)))
    rerender({ slug: 'royal-kitchen' })
    expect(result.current).toMatchObject({ loading: true, settings: null, restaurant: null, menuItems: [] })
    await loaded(result)
    expect(result.current.menuItems[0].name).toBe('Thali')
    const allowed = { 'cafe-a': [undefined], 'biryani-house': [undefined, 'Biryani'], 'royal-kitchen': [undefined, 'Thali'] }
    for (const [slug, , dish] of seen) expect(allowed[slug]).toContain(dish)
  })
  it('picks up changed prices and a replaced sheet on refresh', async () => {
    mockSheets(sheets)
    const { result } = open('cafe-a')
    await loaded(result)
    sheets[sheetUrl('cafe-a', 1)] = menuCsv('Latte', 175)
    await act(() => result.current.refresh())
    expect(result.current.menuItems[0].price).toBe(175)
    sheets[MASTER] = masterCsv(['cafe-a', 'TRUE', 'cafe-a-v2'])
    sheets[sheetUrl('cafe-a-v2', 1)] = menuCsv('Mocha', 210)
    sheets[sheetUrl('cafe-a-v2', 2)] = settingsCsv('Cafe A', '#00ff00')
    await act(() => result.current.refresh())
    expect(result.current.menuItems[0].name).toBe('Mocha')
  })
  it('keeps the same restaurant’s data when a refresh fails', async () => {
    mockSheets(sheets)
    const { result } = open('cafe-a')
    await loaded(result)
    sheets[sheetUrl('cafe-a', 1)] = new Error('down')
    await act(() => result.current.refresh())
    expect(result.current.error.code).toBe('SHEET_UNAVAILABLE')
    expect(result.current.menuItems[0].name).toBe('Latte')
  })
  it('removes the menu and its saved copy when the restaurant is switched off', async () => {
    mockSheets(sheets)
    const { result } = open('cafe-a')
    await loaded(result)
    expect(localStorage).toHaveLength(1)
    sheets[MASTER] = masterCsv(['cafe-a', 'FALSE'])
    await act(() => result.current.refresh())
    expect(result.current).toMatchObject({ settings: null, menuItems: [], error: { code: 'INACTIVE' } })
    expect(localStorage).toHaveLength(0)
  })
  it('uses a saved copy only for its own slug', async () => {
    mockSheets(sheets)
    const first = open('cafe-a')
    await loaded(first.result)
    first.unmount()
    clearRegistryCache()
    mockSheets({})
    const cafe = open('cafe-a')
    await loaded(cafe.result)
    expect(cafe.result.current.menuItems[0].name).toBe('Latte')
    const biryani = open('biryani-house')
    await loaded(biryani.result)
    expect(biryani.result.current).toMatchObject({ settings: null, menuItems: [], error: { code: 'MASTER_UNAVAILABLE' } })
  })
  it('refreshes by itself at the configured interval', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      mockSheets(sheets)
      const { result } = open('cafe-a')
      await loaded(result)
      sheets[sheetUrl('cafe-a', 1)] = menuCsv('Latte', 199)
      await act(() => vi.advanceTimersByTimeAsync(config.refreshInterval + 50))
      await waitFor(() => expect(result.current.menuItems[0].price).toBe(199))
    } finally {
      vi.useRealTimers()
    }
  })
})

it('shows sheet text as plain text and swaps the whole page on navigation', async () => {
  sheets[sheetUrl('cafe-a', 1)] = menuCsv('<img src=x onerror=alert(1)>', 1)
  mockSheets(sheets)
  let navigate
  const Grab = () => {
    navigate = useNavigate()
    return null
  }
  render(
    <MemoryRouter initialEntries={['/menu/cafe-a']}>
      <Grab />
      <Routes><Route path="/menu/:slug" element={<RestaurantMenuPage />} /></Routes>
    </MemoryRouter>,
  )
  expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeTruthy()
  expect(document.querySelector('img[src="x"]')).toBeNull()
  act(() => navigate('/menu/biryani-house'))
  expect(screen.queryByText(/Cafe A|onerror/)).toBeNull()
  expect(await screen.findByRole('heading', { level: 1, name: 'Biryani House' })).toBeTruthy()
  expect(screen.queryByText(/Cafe A/)).toBeNull()
})
