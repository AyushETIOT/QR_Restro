import { config } from '../config'

const PASSCODE_KEY = 'digital-menu:owner-passcode'

export function readPasscode() {
  try {
    return localStorage.getItem(PASSCODE_KEY) || ''
  } catch {
    return ''
  }
}

function savePasscode(passcode) {
  try {
    if (passcode) localStorage.setItem(PASSCODE_KEY, passcode)
    else localStorage.removeItem(PASSCODE_KEY)
  } catch {
    // The owner types it again next time.
  }
}

/**
 * Asks the owner's Google Apps Script to create a sheet and register it.
 * Returns { name, slug, sheetUrl, masterUrl }, or throws an Error with a message for the owner.
 */
export async function createCustomer({ name, slug, passcode }) {
  let result
  try {
    // A plain-text body avoids a CORS preflight, which Apps Script cannot answer.
    const response = await fetch(config.scriptUrl, {
      method: 'POST',
      body: JSON.stringify({ name, slug, passcode }),
      credentials: 'omit',
      signal: AbortSignal.timeout(90_000),
    })
    result = await response.json()
  } catch {
    throw new Error(
      'No clear answer from the Google script. The sheet may still have been created, so click Refresh and look for the restaurant before trying again. ' +
        'If this happens every time, check VITE_SCRIPT_URL and that the script is deployed with access for "Anyone".',
    )
  }
  if (!result?.ok) {
    if (result?.code === 'PASSCODE') savePasscode('')
    throw new Error(result?.message || 'The Google script reported a problem.')
  }
  savePasscode(passcode)
  return result
}
