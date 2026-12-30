import { useEffect, useState } from 'react'
import { FRESH, getData } from '../../getData.js'

// The language of the elimination tricks page: English or Hindi. Everything Hindi loads only when Hindi is chosen:
//   tricks.js                  each trick: the idea, the logic behind it, how it looks in UPSC's Hindi paper, the steps
//   tricks-hindi.json          the examples in UPSC's Hindi, and how the Hindi clue words did (scripts/make_tricks_hindi.py)
//   hindi-gs.json              whole questions, for practice; where it is missing a question stays in English
// Words of the page itself are written in both languages where they are used: say('Next', 'आगे').
const KEY = 'upscatlas.tricksLang'
// this page's own Hindi fonts (tricks.css); the other Hindi pages load theirs in mains/lang.js
const FONTS = 'https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600;700&family=Martel:wght@600;700;800&display=swap'
function loadFonts() {
  if (!document.getElementById('tricks-hindi-fonts')) document.head.append(Object.assign(document.createElement('link'), { id: 'tricks-hindi-fonts', rel: 'stylesheet', href: FONTS }))
}
let want = 'en', tricks = null, data = null, bank = null, failed = false, restored = false
const listeners = new Set()
const tell = () => { for (const fn of listeners) fn({}) }
export const isHindi = () => want === 'hi' && Boolean(tricks && data)
export const say = (english, hindi) => (isHindi() ? hindi : english)

export function setTricksLang(lang) {
  want = lang
  failed = false
  try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
  if (lang === 'hi' && !tricks) {
    loadFonts()
    Promise.all([import('./tricks.js'), getData('/data/pyq/tricks-hindi.json', FRESH)])
      .then(([t, d]) => { tricks = t; data = d; tell() }).catch(() => { want = 'en'; failed = true; tell() })
  }
  tell()
}

export function useTricksLang() {
  const [, redraw] = useState({})
  useEffect(() => {
    listeners.add(redraw)
    if (!restored) {
      restored = true
      try { if (localStorage.getItem(KEY) === 'hi') setTricksLang('hi') } catch { /* private mode */ }
    }
    return () => { listeners.delete(redraw) }
  }, [])
  return { hi: isHindi(), failed }
}

// whole questions for practice
export function loadHindiQuestions() {
  if (isHindi() && !bank) getData('/data/pyq/hindi-gs.json', FRESH).then((d) => { bank = d.questions; tell() }).catch(() => { /* questions stay in English */ })
}
export const hindiQuestion = (q) => (isHindi() && q && bank?.[q.id] ? { ...q, ...bank[q.id] } : q)

// a trick with its Hindi in place of the English; base_why is one of a few sentences
export function inHindi(t) {
  if (!isHindi() || !tricks.TRICKS[t.id]) return t
  return { ...t, ...tricks.TRICKS[t.id], english: t.title, cues: data.cues[t.id], cue_base: data.base, base_why: t.base_why && baseWhy(t) }
}
export const marksIn = (id, text, english) => (isHindi() ? tricks.marksIn(id, text) : english)
// a trick known only by its English title, or the title itself
export const titleIn = (list, title) => { const t = isHindi() && list.find((x) => x.english === title || x.title === title); return t ? t.title : title }

function baseWhy(t) {
  const b = Math.round(t.base)
  const en = t.base_why
  if (/four options/.test(en) && /1 time in 4/.test(en)) return 'चार विकल्प होते हैं, इसलिए बिना सोचे चुनें तो 4 में से 1 बार सही होता है: 25%।'
  if (/^Two options/.test(en)) return 'चार में से दो विकल्प: बिना सोचे चुनें, तो 4 में से 2 बार इनमें से एक हाथ लगता है, यानी 50%।'
  if (/sits in three/.test(en)) return 'उत्तर कोई भी विकल्प होता, तो चार में से तीन विकल्पों में बैठा कथन 4 में से 3 बार उत्तर में होता: 75%।'
  if (/only one/.test(en)) return 'उत्तर कोई भी विकल्प होता, तो सिर्फ़ एक विकल्प में बैठा कथन 4 में से 3 बार उत्तर से बाहर रहता: 75%।'
  if (/^Many options/.test(en)) return 'कई विकल्प ठीक उतने ही युग्म बताते हैं, इसलिए बिना सोचे चुनने पर भी इतनी बार वही गिनती आ जाती है।'
  const right = t.predicts === 'correct'
  const word = right ? 'सही' : 'गलत'
  const outside = /outside polity/.test(en)
  const only = /only used on (.+?) statements/.exec(en)
  const where = outside ? 'राजव्यवस्था को छोड़कर बाकी' : only ? `${only[1].split(' and ').map(subjectIn).join(' और ')} के` : 'सभी'
  return `${only ? 'यह ट्रिक सिर्फ़ यहीं लगती है। ' : ''}${where} कथनों में ${b}% ${word} होते हैं। यानी कोई ट्रिक लगाए बिना हर कथन को ${word} कह दें, तो भी ${b}% बार सही होंगे।`
}

const SUBJECTS = {
  Environment: 'पर्यावरण', Governance: 'शासन', Misc: 'विविध', Geography: 'भूगोल', 'Ancient History': 'प्राचीन इतिहास', 'Modern History': 'आधुनिक इतिहास',
  Economics: 'अर्थव्यवस्था', 'Medieval History': 'मध्यकालीन इतिहास', 'Art & Culture': 'कला एवं संस्कृति', 'Science & Tech': 'विज्ञान एवं प्रौद्योगिकी',
  Agriculture: 'कृषि', Polity: 'राजव्यवस्था', 'International Relations': 'अंतर्राष्ट्रीय संबंध', 'History (all four)': 'इतिहास (चारों)',
}
export const subjectIn = (s) => (isHindi() && SUBJECTS[s]) || s

// options that are only codes or counts: “1 and 3 only” → केवल 1 और 3
const COUNT = { one: 'एक', two: 'दो', three: 'तीन', four: 'चार', five: 'पाँच' }
const FIXED = { 'all of them': 'सभी', all: 'सभी', none: 'कोई नहीं', 'none of them': 'कोई नहीं', 'neither 1 nor 2': 'न तो 1, न ही 2', 'both 1 and 2': '1 और 2 दोनों' }
function code(s) {
  const o = s.trim().toLowerCase()
  if (FIXED[o]) return FIXED[o]
  const n = /^only (one|two|three|four|five)$/.exec(o)
  if (n) return `केवल ${COUNT[n[1]]}`
  if (/^[\divx, ]+( and [\divx]+)?( only)?$/i.test(o) && /[\divx]/i.test(o)) {
    const x = s.trim().replace(/ only$/i, '').replace(/ and /i, ' और ')
    return / only$/i.test(o) ? `केवल ${x}` : x
  }
  return null
}

// a statement, stem or option of question id q in the words of UPSC's Hindi paper
export function lineIn(q, text) {
  if (!isHindi() || typeof text !== 'string') return text
  return data.text[q]?.[text] ?? code(text) ?? text
}
export const optionIn = (text) => (isHindi() ? code(text) ?? text : text)
