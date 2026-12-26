import { useCallback, useEffect, useRef, useState } from 'react'
import { ALL } from '../components/CategoryNavigation'

const READING_LINE = 96

/** Highlights the category being read, and scrolls smoothly to a chosen one. */
export function useActiveCategory(containerRef) {
  const [active, setActive] = useState(ALL)
  // While a chosen category scrolls into view, the ones passing by must not be highlighted.
  const lockedUntil = useRef(0)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      if (Date.now() < lockedUntil.current) return
      const sections = [...(containerRef.current?.querySelectorAll('[data-category]') || [])]
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= READING_LINE)
      setActive(passed.at(-1)?.dataset.category ?? ALL)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    const onScrollEnd = () => {
      lockedUntil.current = 0
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scrollend', onScrollEnd)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onScrollEnd)
    }
  }, [containerRef])

  const select = useCallback(
    (category) => {
      const container = containerRef.current
      if (!container) return
      const target =
        category === ALL
          ? container
          : [...container.querySelectorAll('[data-category]')].find((el) => el.dataset.category === category)
      if (!target) return
      lockedUntil.current = Date.now() + 1200
      setActive(category)
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    },
    [containerRef],
  )

  return [active, select]
}
