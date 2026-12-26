import { UtensilsCrossed } from 'lucide-react'
import SafeImage from './SafeImage'

/** A dish photo that fills its parent, or a quiet icon in the restaurant's colours. */
export default function DishPhoto({ item, alt = '', className = '', iconClass = 'size-8', ...props }) {
  return (
    <SafeImage
      {...props}
      src={item.imageUrl}
      alt={alt}
      decoding="async"
      className={`size-full object-cover ${className}`}
      fallback={
        <span className="grid size-full place-items-center bg-soft text-on-soft">
          <UtensilsCrossed className={`${iconClass} opacity-45`} strokeWidth={1.4} aria-hidden="true" />
        </span>
      }
    />
  )
}
