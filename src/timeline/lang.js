import { useEffect, useState } from 'react'

// The language of the Ancient & Medieval timeline: English, or Hindi from ./hi/*.json (keyed by the English text).
// The Hindi files load only when Hindi is chosen; until then, and for any text not translated, English is shown.
// scripts/check_timeline_hindi.mjs lists English text on the timeline that has no Hindi yet.
const KEY = 'upscatlas.timelineLang'
let want = 'en'
let dict = null
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn() }
const current = () => (want === 'hi' && dict ? 'hi' : 'en')

const FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap'
function loadFonts() {
  if (document.getElementById('hindi-fonts')) return
  document.head.append(Object.assign(document.createElement('link'), { id: 'hindi-fonts', rel: 'stylesheet', href: FONTS }))
}

async function loadHindi() {
  loadFonts()
  if (!dict) {
    const [notes, places, text, ui] = await Promise.all([import('./hi/notes.json'), import('./hi/places.json'), import('./hi/text.json'), import('./hi/ui.json')])
    dict = { ...notes.default, ...places.default, ...text.default, ...ui.default }
  }
  tell()
}

export function setLang(lang) {
  want = lang
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  if (lang === 'hi') loadHindi().catch(() => { want = 'en'; tell() })
  else tell()
}

export const isHindi = () => current() === 'hi'

// the text in the chosen language; {name} parts are filled from values
export function tr(text, values) {
  const s = isHindi() && Object.hasOwn(dict, text) ? dict[text] : text
  return values ? s.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m) : s
}

export function useLang() {
  const [lang, set] = useState(current)
  useEffect(() => {
    const on = () => set(current())
    listeners.add(on)
    on()
    return () => { listeners.delete(on) }
  }, [])
  return lang
}

if (typeof window !== 'undefined') {
  try { if (localStorage.getItem(KEY) === 'hi') setLang('hi') } catch { /* private mode */ }
}
