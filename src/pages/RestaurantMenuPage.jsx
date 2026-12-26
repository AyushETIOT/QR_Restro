import { useParams } from 'react-router-dom'
import MenuExperience from '../components/MenuExperience'
import { useRestaurantMenu } from '../hooks/useRestaurantMenu'
import { normalizeSlug } from '../utils/slugify'

export default function RestaurantMenuPage() {
  const slug = normalizeSlug(useParams().slug)
  const menu = useRestaurantMenu(slug)
  // The key resets search and filters when moving from one restaurant to another.
  return <MenuExperience key={slug} menu={menu} />
}
