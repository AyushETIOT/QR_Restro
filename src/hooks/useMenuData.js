import { useCallback, useEffect, useRef, useState } from 'react'
import { config } from '../config'
import { clearMenuCache, readMenuCache, writeMenuCache } from '../services/menuCache'

const initialState = (key) => ({
  key,
  data: null,
  loading: true,
  refreshing: false,
  error: null,
  lastUpdated: null,
})

/**
 * Loads a menu and keeps it fresh. All state belongs to one `key` (one restaurant):
 * when the key changes, the old request is cancelled, a late answer is ignored, and the old
 * data is hidden in the very same render.
 *
 * `load` must be stable for a given key (wrap it in useCallback).
 */
export function useMenuData(key, load) {
  const [state, setState] = useState(() => initialState(key))
  const refreshRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    let current = initialState(key)
    let inFlight = null
    let lastAttempt = 0

    const commit = (patch) => {
      if (controller.signal.aborted) return
      current = { ...current, ...patch }
      setState(current)
    }

    const run = async (force) => {
      lastAttempt = Date.now()
      const saved = current.data ? null : readMenuCache(key)
      try {
        const previousSettings = (current.data || saved?.data)?.settings
        const data = await load({ signal: controller.signal, force, previousSettings })
        if (controller.signal.aborted) return
        commit({ data, loading: false, refreshing: false, error: null, lastUpdated: Date.now() })
        writeMenuCache(key, data)
      } catch (error) {
        if (controller.signal.aborted) return
        const done = { loading: false, refreshing: false, error }
        if (error.definitive) {
          clearMenuCache(key)
          commit({ ...done, data: null, lastUpdated: null })
        } else if (!current.data && saved) {
          commit({ ...done, data: saved.data, lastUpdated: saved.savedAt })
        } else {
          commit(done)
        }
      }
    }

    const refresh = (force) => {
      inFlight ??= run(force).finally(() => {
        inFlight = null
      })
      return inFlight
    }

    refreshRef.current = () => {
      commit(current.data ? { refreshing: true } : { loading: true, error: null })
      return refresh(true)
    }

    refresh(false)

    // Only poll while someone is looking at the page.
    const interval = config.refreshInterval
    const refreshIfDue = () => {
      if (document.visibilityState === 'hidden' || Date.now() - lastAttempt < interval - 1000) return
      refresh(false)
    }
    const timer = interval ? setInterval(refreshIfDue, interval) : null
    if (interval) document.addEventListener('visibilitychange', refreshIfDue)
    const onOnline = () => current.error && refresh(false)
    window.addEventListener('online', onOnline)

    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshIfDue)
      window.removeEventListener('online', onOnline)
    }
  }, [key, load])

  const refresh = useCallback(() => refreshRef.current?.(), [])
  const visible = state.key === key ? state : initialState(key)

  return {
    restaurant: visible.data?.restaurant ?? null,
    menuItems: visible.data?.menuItems ?? [],
    settings: visible.data?.settings ?? null,
    loading: visible.loading,
    refreshing: visible.refreshing,
    error: visible.error,
    lastUpdated: visible.lastUpdated,
    refresh,
  }
}
