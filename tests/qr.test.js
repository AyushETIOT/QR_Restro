import jsQR from 'jsqr'
import { describe, expect, it } from 'vitest'
import { buildMenuUrl, buildQuickMenuUrl, createQrSvg, getBaseUrlWarning } from '../src/services/qrService'
import { sheetUrl } from './helpers'

/** Draws the SVG path into pixels and reads it with an independent QR decoder. */
function decode({ svg, width, height }) {
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255)
  for (const [, x, y, run] of svg.matchAll(/M(\d+) (\d+)h(\d+)v10/g)) {
    for (let py = +y; py < +y + 10; py += 1) {
      for (let px = +x; px < +x + +run; px += 1) pixels.fill(0, (py * width + px) * 4, (py * width + px) * 4 + 3)
    }
  }
  return jsQR(pixels, width, height)?.data
}

describe('QR codes', () => {
  it.each(['cafe-a', 'biryani-house', 'royal-kitchen'])('encodes the permanent address of %s', (slug) => {
    const url = buildMenuUrl(slug, 'https://menus.example')
    expect(url).toBe(`https://menus.example/menu/${slug}`)
    expect(decode(createQrSvg(url))).toBe(url)
    expect(decode(createQrSvg(url, { title: 'A <Long> & "Fancy" Restaurant Name' }))).toBe(url)
  })
  it('encodes a direct-sheet address', () => {
    const url = buildQuickMenuUrl(sheetUrl('m', 1), sheetUrl('m', 2), { baseUrl: 'https://menus.example' })
    expect(new URL(url).searchParams.get('menu')).toBe(sheetUrl('m', 1))
    expect(decode(createQrSvg(url, { errorCorrection: 'M' }))).toBe(url)
  })
  it('escapes the title', () => {
    expect(createQrSvg('x', { title: '<script>' }).svg).not.toContain('<script>')
  })
  it('warns about addresses that must not be printed', () => {
    expect(getBaseUrlWarning('https://yourmenu.vercel.app', 'https://mine.app')).toMatch(/example address/)
    expect(getBaseUrlWarning('http://localhost:5173', 'http://localhost:5173')).toMatch(/only works/)
    expect(getBaseUrlWarning('https://mine.app', 'https://preview.app')).toMatch(/live domain/)
    expect(getBaseUrlWarning('https://mine.app', 'https://mine.app')).toBe('')
  })
})
