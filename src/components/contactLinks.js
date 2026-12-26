import { MapPin, MessageCircle, Phone } from 'lucide-react'
import InstagramIcon from './InstagramIcon'

/** Ways to reach the restaurant. Entries without a value in the sheet are left out. */
export function getContactLinks(settings) {
  const mapHref =
    settings.address && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`
  return [
    { icon: Phone, action: 'Call', label: 'Phone', text: settings.phone, href: settings.phoneHref },
    { icon: MessageCircle, action: 'WhatsApp', label: 'WhatsApp', text: settings.whatsappHref && 'Chat with us', href: settings.whatsappHref },
    { icon: MapPin, action: 'Directions', label: 'Address', text: settings.address, href: mapHref },
    { icon: InstagramIcon, action: 'Instagram', label: 'Instagram', text: settings.instagramUrl && 'See our photos', href: settings.instagramUrl },
  ].filter((link) => link.text)
}

export const linkTarget = (href) =>
  href.startsWith('tel:') ? {} : { target: '_blank', rel: 'noopener noreferrer' }
