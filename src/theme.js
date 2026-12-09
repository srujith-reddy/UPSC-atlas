import { useEffect, useState } from 'react'

// Light / dark theme. The choice is stored per browser; index.html applies it before the first paint
// so the page never flashes the wrong colours. Without a stored choice the site is dark.
const KEY = 'upscatlas.theme'
const EVENT = 'upscatlas:theme'

export const getTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f6f7f9' : '#07090d')
  try { localStorage.setItem(KEY, theme) } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: theme }))
}

export function useTheme() {
  const [theme, set] = useState(getTheme)
  useEffect(() => {
    const on = (e) => set(e.detail)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return [theme, setTheme]
}
