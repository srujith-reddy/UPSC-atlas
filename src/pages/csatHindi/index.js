import { useEffect, useState } from 'react'
import { getData, FRESH } from '../../getData.js'
import { inHindi } from './text.js'

// The language of the CSAT guide, its lessons and the facts page: English, or Hindi from the files here:
//   guide.json   method cards, topic names and reading tricks    facts.json   the facts to know by heart
//   lessons/<id>.json   one lesson    all of them { English text: Hindi }
// Questions are shown in UPSC's Hindi wording from public/data/pyq/hindi-csat.json; one that is not there stays in English.
// The files load only when Hindi is chosen, and any text without Hindi is shown in English.
// Words of the pages themselves are written in both languages where they are used: say('Reading', 'परिच्छेद').
// scripts/check_csat_guide_hindi.mjs lists English text that has no Hindi yet.
const KEY = 'upscatlas.csatLang'
const FONTS = 'https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Martel:wght@600;700;800&display=swap'
function loadFonts() {
  if (!document.getElementById('csat-hindi-fonts')) document.head.append(Object.assign(document.createElement('link'), { id: 'csat-hindi-fonts', rel: 'stylesheet', href: FONTS }))
}
let want = 'en', dict = null, bank = null, failed = false, restored = false
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn({}) }

export const isHindi = () => want === 'hi' && Boolean(dict)
export const say = (english, hindi) => (isHindi() ? hindi : english)
export const tr = (text) => (isHindi() && Object.hasOwn(dict, text) ? dict[text] : text)
export const trAll = (o) => (isHindi() ? inHindi(o, dict) : o)
export const hindiQuestion = (id) => (isHindi() ? bank?.questions?.[id] : undefined)
export const hindiPassage = (id) => (isHindi() ? bank?.passages?.[id] : undefined)

export function setCsatLang(lang) {
  want = lang
  failed = false
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  if (lang === 'hi') {
    loadFonts()
    if (!bank) getData('/data/pyq/hindi-csat.json', { ...FRESH, tries: 1 }).then((d) => { bank = d; tell() }).catch(() => { /* questions stay in English */ })
    if (!dict) {
      Promise.all([import('./guide.json'), import('./facts.json')])
        .then((files) => { dict = Object.assign({}, ...files.map((f) => f.default)); tell() })
        .catch(() => { want = 'en'; failed = true; tell() })
    }
  }
  tell()
}

export function useCsatLang() {
  const [, redraw] = useState({})
  useEffect(() => {
    listeners.add(redraw)
    if (!restored) {
      restored = true
      try { if (localStorage.getItem(KEY) === 'hi') setCsatLang('hi') } catch { /* private mode */ }
    }
    return () => { listeners.delete(redraw) }
  }, [])
  return { hi: isHindi(), failed }
}
