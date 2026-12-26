// Saves the last good copy of each menu in this browser, so a guest with a weak connection
// still sees it. Every restaurant has its own key, and the key is stored inside the entry and
// checked again on reading.
const PREFIX = 'digital-menu:v1:'
const MAX_AGE = 24 * 60 * 60_000

export function readMenuCache(key) {
  try {
    const entry = JSON.parse(localStorage.getItem(PREFIX + key))
    if (entry?.key !== key || !(Date.now() - entry.savedAt < MAX_AGE)) return null
    return entry
  } catch {
    return null
  }
}

export function writeMenuCache(key, { restaurant, menuItems, settings }) {
  try {
    const data = { restaurant, menuItems, settings }
    localStorage.setItem(PREFIX + key, JSON.stringify({ key, savedAt: Date.now(), data }))
  } catch {
    // Storage is full or blocked. The menu works without it.
  }
}

export function clearMenuCache(key) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // Nothing to clear.
  }
}
