import { useCallback, useEffect, useState } from 'react'
import { fetchMasterRestaurants } from '../services/restaurantRegistryService'

/** All restaurants in the master sheet, for the QR generator. */
export function useRestaurantRegistry() {
  const [state, setState] = useState({
    restaurants: [],
    issues: [],
    fetchedAt: null,
    loading: true,
    error: null,
  })

  const load = useCallback(async (force) => {
    try {
      const result = await fetchMasterRestaurants({ force })
      setState({ ...result, loading: false, error: null })
    } catch (error) {
      setState((previous) => ({ ...previous, loading: false, error }))
    }
  }, [])

  useEffect(() => {
    load(true)
  }, [load])

  const refresh = useCallback(() => {
    setState((previous) => ({ ...previous, loading: true }))
    return load(true)
  }, [load])

  return { ...state, refresh }
}
