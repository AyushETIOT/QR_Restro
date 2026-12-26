import { SearchX } from 'lucide-react'
import MessagePage from '../components/MessagePage'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta('Page not found')
  return (
    <MessagePage
      icon={SearchX}
      title="This page doesn’t exist"
      message="If you scanned a QR code at a restaurant, try scanning it again or ask the staff for a menu."
    />
  )
}
