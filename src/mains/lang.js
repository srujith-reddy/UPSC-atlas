import { useEffect, useState } from 'react'
import { FRESH, getData } from '../getData.js'

// The language of the Mains questions: English, or Hindi as UPSC printed them, from public/data/mains/hindi.json
// ({ text: { [question id, or "year-paper-number" for a 2011–12 instruction]: Hindi } }, built by scripts/mains.mjs).
// The file loads only when Hindi is chosen; until then, and for a question without Hindi, English is shown.
const KEY = 'upscatlas.mainsLang'
const WORDS = { mark: 'अंक', marks: 'अंक', words: 'शब्द' }
const FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap'
let want = 'en', text = null, failed = false
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn({}) }
const isHindi = () => want === 'hi' && Boolean(text)

export const hindiText = (id) => text?.[id]
export const t = (word) => (isHindi() ? WORDS[word] || word : word)

export function setLang(lang) {
  want = lang
  failed = false
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  if (lang === 'hi' && !text) {
    if (!document.getElementById('hindi-fonts')) document.head.append(Object.assign(document.createElement('link'), { id: 'hindi-fonts', rel: 'stylesheet', href: FONTS }))
    getData('/data/mains/hindi.json', FRESH).then((d) => { text = d.text; tell() }).catch(() => { want = 'en'; failed = true; tell() })
  }
  tell()
}

export function useHindi() {
  const [, redraw] = useState({})
  useEffect(() => {
    listeners.add(redraw)
    if (want === 'en' && !failed) { try { if (localStorage.getItem(KEY) === 'hi') setLang('hi') } catch { /* private mode */ } }
    return () => { listeners.delete(redraw) }
  }, [])
  return { hi: isHindi(), failed }
}
