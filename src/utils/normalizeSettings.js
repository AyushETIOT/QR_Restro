import { cleanText, normalizeHeader, parseBoolean, safeImageUrl, safeUrl } from './values'
import { parseHex } from './theme'

function normalizeInstagram(value) {
  const text = cleanText(value)
  const handle = /^@?([\w.]{1,30})$/.exec(text)
  // "@cafe.a" is a handle, "instagram.com" is an incomplete link.
  if (handle && !/\.com$/i.test(text)) return `https://www.instagram.com/${handle[1]}/`
  return safeUrl(/^(www\.)?instagram\.com\//i.test(text) ? `https://${text}` : text)
}

/** `rows` are key/value rows. Pass [] to get safe defaults. */
export function normalizeSettings(rows, fallbackName = '') {
  const map = {}
  for (const row of rows) {
    const key = normalizeHeader(row.key)
    if (key) map[key] = cleanText(row.value)
  }

  const phoneDigits = (map.phone || '').replace(/[^\d+]/g, '')
  const whatsappDigits = (map.whatsapp || '').replace(/\D/g, '')

  return {
    restaurantName: map.restaurant_name || fallbackName,
    tagline: map.tagline || '',
    logoUrl: safeImageUrl(map.logo_url),
    bannerUrl: safeImageUrl(map.banner_url),
    primaryColor: parseHex(map.primary_color) ? map.primary_color : '',
    secondaryColor: parseHex(map.secondary_color) ? map.secondary_color : '',
    // No Settings data at all means the currency is unknown, so no symbol is shown.
    currencySymbol: map.currency_symbol || (rows.length ? '₹' : ''),
    offerBanner: map.offer_banner || '',
    address: map.address || '',
    phone: map.phone || '',
    phoneHref: /^\+?\d{6,15}$/.test(phoneDigits) ? `tel:${phoneDigits}` : '',
    whatsappHref: /^\d{8,15}$/.test(whatsappDigits) ? `https://wa.me/${whatsappDigits}` : '',
    openingTime: map.opening_time || '',
    closingTime: map.closing_time || '',
    instagramUrl: normalizeInstagram(map.instagram_url),
    showUnavailableItems: parseBoolean(map.show_unavailable_items, true),
    showBestsellers: parseBoolean(map.show_bestsellers, true),
    showSearch: parseBoolean(map.show_search, true),
    footerText: map.footer_text || '',
  }
}

export function formatHours({ openingTime, closingTime }) {
  if (openingTime && closingTime) return `${openingTime} – ${closingTime}`
  if (openingTime) return `Opens ${openingTime}`
  return closingTime ? `Closes ${closingTime}` : ''
}
