import QRCode from 'qrcode'
import { config } from '../config'

const QUIET_ZONE = 4 // modules, as the QR standard requires
const UNIT = 10 // SVG units per module
const PNG_MIN_WIDTH = 2048

export function getPublicBaseUrl() {
  return config.publicBaseUrl || window.location.origin
}

/** The permanent address. It holds only the slug, so sheets can change without a new QR code. */
export function buildMenuUrl(slug, baseUrl = getPublicBaseUrl()) {
  return `${baseUrl}/menu/${encodeURIComponent(slug)}`
}

export function buildQuickMenuUrl(menuUrl, settingsUrl, { preview = false, baseUrl = getPublicBaseUrl() } = {}) {
  const params = new URLSearchParams({ menu: menuUrl, settings: settingsUrl })
  if (preview) params.set('preview', '1')
  return `${baseUrl}/quick-menu?${params}`
}

/** Problems with the address that would make a printed QR code useless. */
export function getBaseUrlWarning(baseUrl = getPublicBaseUrl(), currentOrigin = window.location.origin) {
  const { hostname, origin } = new URL(baseUrl)
  if (hostname === 'yourmenu.vercel.app' && origin !== currentOrigin) {
    return 'VITE_PUBLIC_BASE_URL is still the example address. Set it to your own domain before printing any QR code.'
  }
  if (/^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/.test(hostname)) {
    return `These QR codes point to ${origin}, which only works on this network. Set VITE_PUBLIC_BASE_URL to your live domain before printing.`
  }
  if (origin !== currentOrigin) {
    return `QR codes point to ${origin}, but you are on ${currentOrigin}. Check that this is the live domain before printing.`
  }
  return ''
}

const escapeXml = (text) =>
  text.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c])

function wrapTitle(title) {
  const words = title.split(/\s+/)
  if (title.length <= 20 || words.length < 2) return [title]
  let best = [title]
  for (let i = 1; i < words.length; i += 1) {
    const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    if (Math.max(...lines.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = lines
  }
  return best
}

/**
 * Black QR code on white with a quiet zone. With a title it becomes a label:
 * restaurant name above, "Scan to view menu" below. Returns { svg, width, height }.
 */
export function createQrSvg(url, { title = '', caption = 'Scan to view menu', errorCorrection = 'H' } = {}) {
  const { size, data } = QRCode.create(url, { errorCorrectionLevel: errorCorrection }).modules
  const width = (size + QUIET_ZONE * 2) * UNIT

  const lines = title ? wrapTitle(title) : []
  const longest = Math.max(1, ...lines.map((line) => line.length))
  const titleSize = Math.min(width * 0.085, (width * 0.88) / (longest * 0.6))
  const top = lines.length ? Math.round(width * 0.05 + lines.length * titleSize * 1.2) : 0
  const bottom = title ? Math.round(width * 0.1) : 0
  const height = width + top + bottom

  let path = ''
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!data[y * size + x]) continue
      let run = 1
      while (x + run < size && data[y * size + x + run]) run += 1
      path += `M${(x + QUIET_ZONE) * UNIT} ${(y + QUIET_ZONE) * UNIT + top}h${run * UNIT}v${UNIT}h-${run * UNIT}z`
      x += run
    }
  }

  const text = (content, y, fontSize, weight) =>
    `<text x="${width / 2}" y="${Math.round(y)}" font-size="${fontSize.toFixed(1)}" font-weight="${weight}">${escapeXml(content)}</text>`
  const labels = title
    ? `<g fill="#000" text-anchor="middle" font-family="Helvetica, Arial, sans-serif">` +
      lines.map((line, i) => text(line, width * 0.05 + (i + 0.85) * titleSize * 1.2, titleSize, 700)).join('') +
      text(caption, top + width + bottom * 0.3, width * 0.055, 400) +
      '</g>'
    : ''

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">` +
    `<rect width="${width}" height="${height}" fill="#fff"/>` +
    `<path d="${path}" fill="#000" shape-rendering="crispEdges"/>${labels}</svg>`
  return { svg, width, height }
}

export const svgToDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

/** Renders the SVG at a whole number of pixels per module, so every edge stays sharp. */
export async function createQrPng({ svg, width, height }) {
  const scale = Math.ceil(PNG_MIN_WIDTH / (width / UNIT)) / UNIT
  const image = new Image()
  image.src = svgToDataUrl(svg)
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const context = canvas.getContext('2d')
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create the PNG.'))), 'image/png'),
  )
}

export function downloadBlob(blob, fileName) {
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(href), 10_000)
}
