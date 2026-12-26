import { useEffect } from 'react'
import { config } from '../config'

export function usePageMeta(title, themeColor = '#ffffff') {
  useEffect(() => {
    document.title = title || config.platformName
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [title, themeColor])
}
