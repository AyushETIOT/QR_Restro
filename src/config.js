function parseInterval(value) {
  const number = Number(value)
  if (value === undefined || value === '' || !Number.isFinite(number) || number < 0) return 60_000
  return number === 0 ? 0 : Math.max(15_000, number)
}

function parseBaseUrl(value) {
  const text = (value || '').trim()
  if (!text) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
    return url.origin + url.pathname.replace(/\/+$/, '')
  } catch {
    return ''
  }
}

export const config = {
  masterSheetUrl: (import.meta.env.VITE_MASTER_SHEET_URL || '').trim(),
  // Optional Google Apps Script web app that creates customer sheets (google-script/Code.gs).
  scriptUrl: /^https:\/\/script\.google\.com\/.+\/exec$/.test((import.meta.env.VITE_SCRIPT_URL || '').trim())
    ? import.meta.env.VITE_SCRIPT_URL.trim()
    : '',
  publicBaseUrl: parseBaseUrl(import.meta.env.VITE_PUBLIC_BASE_URL),
  refreshInterval: parseInterval(import.meta.env.VITE_REFRESH_INTERVAL),
  platformName: (import.meta.env.VITE_PLATFORM_NAME || '').trim() || 'Digital Menu',
  // The registry changes rarely, so open menus re-read it less often than their own sheets.
  registryMaxAge: 5 * 60_000,
  requestTimeout: 15_000,
}
