import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import MenuExperience from '../components/MenuExperience'
import { useMenuData } from '../hooks/useMenuData'
import { fetchDirectSheets } from '../services/restaurantRegistryService'

/** /quick-menu?menu=...&settings=... shows a menu straight from two published sheet links. */
export default function QuickMenuPage() {
  const [params] = useSearchParams()
  const menuUrl = params.get('menu') || ''
  const settingsUrl = params.get('settings') || ''
  const key = `quick:${menuUrl}|${settingsUrl}`
  const load = useCallback((options) => fetchDirectSheets(menuUrl, settingsUrl, options), [menuUrl, settingsUrl])
  const menu = useMenuData(key, load)

  const notice = params.get('preview') === '1' && (
    <p className="bg-amber-300 px-4 py-2.5 text-center text-sm font-semibold text-stone-900">
      Draft preview. This is not the restaurant’s permanent address.
    </p>
  )
  return <MenuExperience key={key} menu={menu} notice={notice} />
}
