import { useState } from 'react'

/** An image that fades in, and shows `fallback` when the link is missing or broken. */
export default function SafeImage({ src, fallback = null, alt = '', className = '', ...props }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const [loadedSrc, setLoadedSrc] = useState(null)
  if (!src || failedSrc === src) return fallback
  return (
    <img
      {...props}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={() => setLoadedSrc(src)}
      onError={() => setFailedSrc(src)}
      className={`${className} transition-opacity duration-500 ${loadedSrc === src ? '' : 'opacity-0'}`}
    />
  )
}
