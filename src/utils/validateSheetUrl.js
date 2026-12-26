const PUBLISHED_PATH = /^\/spreadsheets\/d\/e\/[\w-]{20,}\/pub$/

const SHARED_PATH = /^\/spreadsheets\/d\/([\w-]{20,})\/export$/

const fail = (reason) => ({ valid: false, url: '', reason, warning: '' })

/**
 * Accepts the two Google Sheets CSV links:
 * - created by google-script/Code.gs: https://docs.google.com/spreadsheets/d/ID/export?format=csv&gid=0
 * - "Publish to web → CSV": https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=0&single=true&output=csv
 */
export function validateSheetUrl(value) {
  const text = String(value ?? '').trim()
  if (!text) return fail('The link is empty.')

  let url
  try {
    url = new URL(text)
  } catch {
    return fail('This is not a valid link.')
  }
  if (url.protocol !== 'https:' || url.hostname !== 'docs.google.com' || url.port || url.username) {
    return fail('Only https://docs.google.com links are allowed.')
  }
  if (SHARED_PATH.test(url.pathname)) {
    if (url.searchParams.get('format') !== 'csv' || !/^\d+$/.test(url.searchParams.get('gid') || '')) {
      return fail('The link needs format=csv and the tab number (gid).')
    }
    url.hash = ''
    return { valid: true, url: url.href, reason: '', warning: '' }
  }
  if (/\/pubhtml$/.test(url.pathname)) {
    return fail('This is the web page version. In "Publish to web", choose "Comma-separated values (.csv)".')
  }
  if (/\/(edit|view|copy)?$/.test(url.pathname) && !url.pathname.includes('/d/e/')) {
    return fail('This is the editing link. Use File → Share → Publish to web and copy the CSV link.')
  }
  if (!PUBLISHED_PATH.test(url.pathname)) {
    return fail('This is not a published Google Sheets link.')
  }
  if (url.searchParams.get('output') !== 'csv') {
    return fail('The link must end with output=csv. Choose the CSV format when publishing.')
  }
  const warning = url.searchParams.has('gid')
    ? ''
    : 'This link has no tab number (gid), so Google returns only the first tab. Publish the specific tab.'
  url.hash = ''
  return { valid: true, url: url.href, reason: '', warning }
}

/** The page where the owner edits this sheet. Published links do not reveal it, so they return ''. */
export function getSheetEditUrl(sheetUrl) {
  try {
    const id = SHARED_PATH.exec(new URL(sheetUrl).pathname)?.[1]
    return id ? `https://docs.google.com/spreadsheets/d/${id}/edit` : ''
  } catch {
    return ''
  }
}
