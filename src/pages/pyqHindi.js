import { useEffect, useState } from 'react'
import { FRESH, getData } from '../getData.js'
import { loadHindiFont } from '../mains/lang.js'

// The language of the Prelims questions: English or Hindi, from public/data/pyq/hindi-gs.json and hindi-csat.json:
//   questions: { [question id]: { stem, options, table?, translated? } }   passages: { [passage id]: Hindi }
//   names: { [English subject, topic or sub-topic]: Hindi }
// Question ids, option order and answers are those of the English files. Without translated the wording is that of
// UPSC's Hindi paper; translated: true marks our own translation, and the card says so.
// A file loads only when Hindi is chosen. Where a question has no Hindi, its English is shown with a note.
// Words of the page itself are written in both languages where they are used: say('Next', 'अगला').
// Both papers have Hindi for these years; in Hindi the page offers only them. Add a year here with its questions.
export const HINDI_YEARS = Array.from({ length: 16 }, (_, i) => 2011 + i)
const KEY = 'upscatlas.pyqLang'
const banks = {}
let want = 'en', failed = false
try { if (localStorage.getItem(KEY) === 'hi') want = 'hi' } catch { /* private mode */ }
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn({}) }

function load(paper) {
  if (want !== 'hi' || banks[paper]) return
  loadHindiFont()
  getData(`/data/pyq/hindi-${paper}.json`, FRESH).then((d) => { banks[paper] = d; tell() })
    .catch(() => { want = 'en'; failed = true; tell() })
}

export function setPyqLang(lang, paper) {
  want = lang
  failed = false
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  load(paper)
  tell()
}

export function usePyqHindi(paper) {
  const [, redraw] = useState({})
  useEffect(() => {
    listeners.add(redraw)
    return () => { listeners.delete(redraw) }
  }, [])
  useEffect(() => { load(paper) }, [paper, want]) // eslint-disable-line react-hooks/exhaustive-deps
  const bank = want === 'hi' ? banks[paper] : null
  return {
    hi: Boolean(bank),
    // Hindi is chosen and its file is on the way: questions wait for it, so nobody who chose Hindi meets English first
    waiting: want === 'hi' && !bank,
    failed,
    say: (english, hindi) => (bank ? hindi : english),
    hindiOf: (q) => bank?.questions[q.id],
    passageOf: (id) => bank?.passages?.[id],
    nameOf: (name) => bank?.names?.[name] ?? name,
  }
}
