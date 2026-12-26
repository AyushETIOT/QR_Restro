const TRUE_VALUES = new Set(['true', 'yes', '1', 'y'])
const FALSE_VALUES = new Set(['false', 'no', '0', 'n'])

export function cleanText(value) {
  return value === null || value === undefined ? '' : String(value).trim()
}

export function normalizeHeader(header) {
  return cleanText(header)
    .replace(/^\uFEFF/, '')
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

/** Accepts TRUE/FALSE, YES/NO and 1/0 in any case. Anything else becomes `fallback`. */
export function parseBoolean(value, fallback = false) {
  const text = cleanText(value).toLowerCase()
  if (TRUE_VALUES.has(text)) return true
  if (FALSE_VALUES.has(text)) return false
  return fallback
}

/** "₹1,299.50" → 1299.5, "Rs. 249" → 249, "12,50" → 12.5. Returns null when there is no usable price. */
export function parsePrice(value) {
  const text = cleanText(value)
  const match = /-?\d[\d.,]*/.exec(text)
  if (!match || match[0].startsWith('-')) return null
  let digits = match[0].replace(/[.,]+$/, '')
  const lastComma = digits.lastIndexOf(',')
  const lastDot = digits.lastIndexOf('.')
  const commaIsDecimal =
    lastComma > -1 && (lastDot > -1 ? lastComma > lastDot : /^\d+,\d{1,2}$/.test(digits))
  digits = commaIsDecimal ? digits.replace(/\./g, '').replace(',', '.') : digits.replace(/,/g, '')
  const number = Number(digits)
  return Number.isFinite(number) ? number : null
}

/** Returns a safe absolute http(s) URL, or '' for anything else (javascript:, data:, relative...). */
export function safeUrl(value) {
  const text = cleanText(value)
  if (!/^https?:\/\//i.test(text)) return ''
  try {
    const url = new URL(text)
    return url.username || url.password ? '' : url.href
  } catch {
    return ''
  }
}

/** Like safeUrl, and turns Google Drive sharing links into links that load as an image. */
export function safeImageUrl(value) {
  const href = safeUrl(value)
  if (!href) return ''
  const url = new URL(href)
  if (url.hostname === 'drive.google.com') {
    const id = /\/file\/d\/([\w-]+)/.exec(url.pathname)?.[1] || url.searchParams.get('id')
    if (id && /^[\w-]+$/.test(id)) return `https://drive.google.com/thumbnail?id=${id}&sz=w1200`
  }
  return href
}
