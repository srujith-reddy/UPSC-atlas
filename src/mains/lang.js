import { useEffect, useState } from 'react'
import { FRESH, getData } from '../getData.js'

// The language of the Mains section: English or Hindi, from public/data/mains/hindi.json (built by scripts/mains.mjs):
//   text:     { [question id, or "year-paper-number" for a 2011–12 instruction]: Hindi }
//   names:    { [English name of a topic, or line of the syllabus]: Hindi }
//   optional: { [English name of an optional subject]: { name, page in the Hindi notice } }
// The file loads only when Hindi is chosen; until then, and where there is no Hindi, English is shown.
// Words of the page itself are written in both languages where they are used: say('questions', 'प्रश्न').
const KEY = 'upscatlas.mainsLang'
const FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap'
let want = 'en', data = null, failed = false
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn({}) }
const isHindi = () => want === 'hi' && Boolean(data)

export const hindiText = (id) => data?.text[id]
export const hindiName = (name) => data?.names[name]
export const hindiOptional = (title) => data?.optional[title]
export const say = (english, hindi) => (isHindi() ? hindi : english)
export const nameOf = (name) => (isHindi() && data.names[name]) || name

export function setLang(lang) {
  want = lang
  failed = false
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  if (lang === 'hi' && !data) {
    if (!document.getElementById('hindi-fonts')) document.head.append(Object.assign(document.createElement('link'), { id: 'hindi-fonts', rel: 'stylesheet', href: FONTS }))
    getData('/data/mains/hindi.json', FRESH).then((d) => { data = d; tell() }).catch(() => { want = 'en'; failed = true; tell() })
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
