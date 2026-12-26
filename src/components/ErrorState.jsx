import { CloudOff, MoonStar, SearchX, Unplug, WifiOff } from 'lucide-react'
import { ERROR } from '../utils/sheetError'
import MessagePage from './MessagePage'

const UNAVAILABLE = {
  icon: CloudOff,
  title: 'The menu is taking a break',
  message: 'We could not load it right now. Please try again in a moment, or ask the staff for a menu.',
}
const NOT_FOUND = {
  icon: SearchX,
  title: 'We couldn’t find this restaurant',
  message: 'Check the address, or scan the QR code on your table again.',
}

const CONTENT = {
  [ERROR.INVALID_SLUG]: NOT_FOUND,
  [ERROR.NOT_FOUND]: NOT_FOUND,
  [ERROR.INACTIVE]: {
    icon: MoonStar,
    title: 'This menu is currently unavailable',
    message: 'The restaurant’s digital menu is switched off. Please ask the staff for a menu.',
  },
  [ERROR.DUPLICATE_SLUG]: {
    icon: Unplug,
    title: 'This menu is currently unavailable',
    message: 'Its address needs to be corrected by the menu provider. Please ask the staff for a menu.',
  },
  [ERROR.OFFLINE]: {
    icon: WifiOff,
    title: 'You’re offline',
    message: 'Connect to Wi-Fi or mobile data. The menu loads as soon as you’re back online.',
  },
}

/** Shown to guests, so technical details appear only while developing. */
export default function ErrorState({ error, onRetry, busy }) {
  const content = CONTENT[error?.code] || UNAVAILABLE
  return (
    <MessagePage
      {...content}
      hint={import.meta.env.DEV ? `${error?.code || 'ERROR'}: ${error?.message}` : ''}
      actionLabel="Try again"
      onAction={onRetry}
      busy={busy}
    />
  )
}
