// Keywords marked in the study notes, so the eye finds the facts that matter for the exam:
//   ruler   rulers and dynasties (from the timeline rows) and key people (PEOPLE)
//   term    key terms (every "Key terms" entry in the notes) and texts (TEXTS)
//   date    years and date ranges
import { ENTRIES, TRACKS } from './data/index.js'
import { tr } from './lang.js'

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// people and texts that are not rulers but come up again and again in the exam
const PEOPLE = ['Kautilya', 'Chanakya', 'Megasthenes', 'Panini', 'Patanjali', 'Kalidasa', 'Banabhatta', 'Harishena', 'Ravikirti', 'Aryabhata', 'Varahamihira', 'Brahmagupta', 'Bhaskara', 'Charaka', 'Sushruta', 'Nagarjuna', 'Ashvaghosha', 'Vasumitra', 'Buddhaghosha', 'Fa-Hien', 'Faxian', 'Xuanzang', 'Hiuen Tsang', 'I-tsing', 'Al-Biruni', 'Ibn Battuta', 'Marco Polo', 'Amir Khusrau', 'Abul Fazl', 'Badauni', 'Barani', 'Minhaj-us-Siraj', 'Isami', 'Abdur Razzaq', 'Domingo Paes', 'Nuniz', 'Nikitin', 'Bernier', 'Tavernier', 'Manucci', 'Thomas Roe', 'Hawkins', 'Mahavira', 'Gautama Buddha', 'Buddha', 'Shankaracharya', 'Ramanuja', 'Madhvacharya', 'Nimbarka', 'Vallabhacharya', 'Basava', 'Kabir', 'Ravidas', 'Guru Nanak', 'Mirabai', 'Surdas', 'Tulsidas', 'Chaitanya', 'Namdev', 'Dnyaneshwar', 'Tukaram', 'Eknath', 'Shankaradeva', 'Lal Ded', 'Moinuddin Chishti', 'Nizamuddin Auliya', 'Baba Farid', 'Bahauddin Zakariya', 'Todar Mal', 'Birbal', 'Bairam Khan', 'Malik Kafur', 'Mahmud Gawan', 'Kamban', 'Sekkilar', 'Tiruvalluvar', 'Ilango Adigal', 'Kalhana', 'Jayadeva', 'Heliodorus', 'Dara Shikoh', 'James Prinsep', 'Bhadrabahu', 'Sthulabhadra', 'Moggaliputta Tissa', 'Mahakassapa', 'Ananda', 'Upali', 'Lachit Borphukan', 'Chand Bibi', 'Malik Ambar', 'Nana Phadnavis', 'Kumaradevi', 'Prabhavati Gupta', 'Rudramadevi', 'Razia', 'Nur Jahan', 'Mumtaz Mahal']
const TEXTS = ['Arthashastra', 'Indica', 'Mahabhashya', 'Ashtadhyayi', 'Manusmriti', 'Natyashastra', 'Rig Veda', 'Sama Veda', 'Yajur Veda', 'Atharva Veda', 'Upanishads', 'Brahmanas', 'Aranyakas', 'Mahabharata', 'Ramayana', 'Puranas', 'Tripitaka', 'Vinaya Pitaka', 'Sutta Pitaka', 'Abhidhamma Pitaka', 'Jatakas', 'Milindapanha', 'Dipavamsa', 'Mahavamsa', 'Angas', 'Kalpasutra', 'Buddhacharita', 'Harshacharita', 'Abhijnanashakuntalam', 'Meghaduta', 'Raghuvamsha', 'Kumarasambhava', 'Malavikagnimitram', 'Mudrarakshasa', 'Mrichchhakatika', 'Panchatantra', 'Aryabhatiya', 'Brihat Samhita', 'Gathasaptashati', 'Tolkappiyam', 'Silappadikaram', 'Manimekalai', 'Tirukkural', 'Tevaram', 'Divya Prabandham', 'Periya Puranam', 'Kavirajamarga', 'Rajatarangini', 'Gita Govinda', 'Prithviraj Raso', 'Kitab-ul-Hind', 'Tahqiq-i-Hind', 'Chachnama', 'Tabaqat-i-Nasiri', 'Tarikh-i-Firoz Shahi', 'Fatawa-i-Jahandari', 'Rihla', 'Baburnama', 'Tuzuk-i-Baburi', 'Humayun-nama', 'Akbarnama', 'Ain-i-Akbari', 'Tuzuk-i-Jahangiri', 'Padshahnama', 'Razmnama', 'Sirr-i-Akbar', 'Majma-ul-Bahrain', 'Ramcharitmanas', 'Bijak', 'Adi Granth', 'Guru Granth Sahib', 'Dnyaneshwari', 'Amuktamalyada', 'Periplus', 'Natural History', 'Prayag prashasti', 'Hathigumpha', 'Junagadh inscription', 'Aihole inscription', 'Nasik inscription']

// generic labels on the timeline that are not names
const SKIP = /^(later|last|early|end|decline|civil war|interregnum|the |first|second|third|mature|chalcolithic|neolithic|mesolithic)/i

function collect() {
  const rulers = new Set()
  const terms = new Set()
  const addName = (s) => {
    for (let n of String(s || '').split(/\s*[·,]\s*|\s+and\s+/)) {
      n = n.replace(/\(.*?\)/g, '').replace(/\s+(I{1,3}|IV|V|VI)$/, ' $1').trim()
      if (n.length >= 4 && /^[A-Z]/.test(n) && !SKIP.test(n)) rulers.add(n)
    }
  }
  for (const t of TRACKS) {
    if (t.ext) continue
    addName(t.short || t.name)
    for (const [k] of t.kings || []) addName(k)
  }
  for (const e of ENTRIES) {
    if (e.lane !== 'theme') addName(e.short || e.name)
    for (const p of e.parts || []) if (e.lane !== 'theme') addName(p.name)
    const termBlocks = [e.dims?.terms, ...(e.parts || []).map((p) => p.dims?.terms)]
    for (const b of termBlocks) for (const k of Object.keys(b || {})) {
      for (const t of k.split(/\s*\/\s*|\s*,\s*/)) { const c = t.replace(/\(.*?\)/g, '').trim(); if (c.length >= 3) terms.add(c) }
    }
  }
  for (const p of PEOPLE) rulers.add(p)
  for (const t of TEXTS) terms.add(t)
  for (const r of rulers) terms.delete(r)
  return { rulers: [...rulers], terms: [...terms] }
}

// Hindi text: rulers, dynasties and dates (the Hindi names of the timeline rows)
let RE_HI = null
function reHindi() {
  if (RE_HI) return RE_HI
  const names = new Set()
  const add = (s) => {
    if (/^(later|last|early|end|decline|civil war|the |first|second|third|mature|chalcolithic|neolithic|mesolithic)/i.test(s || '')) return
    for (const part of tr(s || '').replace(/\(.*?\)/g, '').split(/\s*[·,:]\s*|\s+और\s+/)) {
      const n = part.trim()
      if (/^[\u0900-\u097f][\u0900-\u097f\s-]{2,}$/.test(n)) names.add(n)
    }
  }
  for (const t of TRACKS) if (!t.ext) { add(t.short || t.name); for (const [k] of t.kings || []) add(k) }
  for (const w of ['कर्ण', 'उत्तम', 'सुंदर', 'सिकंदर शाह', 'महादेव', 'नारायण', 'भोज', 'हाल', 'पाल', 'सेन', 'अंत', 'पतन', 'ध्रुव', 'गोपाल']) names.delete(w) // also ordinary words
  const list = [...names].sort((a, b) => b.length - a.length).map(esc).join('|')
  const date = String.raw`(?:लगभग\s)?\d[\d,]{0,5}(?:\s?[–-]\s?\d[\d,]{0,5})?\s?ई\.(?:पू\.)?|(?<!\d)1[0-8]\d\d(?:[–-]\d{2,4})?(?!\d)`
  RE_HI = new RegExp(`(?<![\\p{L}\\p{M}])(${list})(?![\\p{L}\\p{M}])|(${date})`, 'gu')
  return RE_HI
}
function keywordsHindi(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(reHindi())) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), k: null })
    out.push({ t: m[0], k: m[1] ? 'ruler' : 'date' })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ t: text.slice(last), k: null })
  return out
}

let RE = null
function re() {
  if (RE) return RE
  const { rulers, terms } = collect()
  const byLen = (a, b) => b.length - a.length
  const names = rulers.sort(byLen).map(esc).join('|')
  const words = terms.sort(byLen).map(esc).join('|')
  // dates: "c. 185 BCE", "322–185 BCE", "1526", "1739–40", "8th century"
  const date = String.raw`(?:c\.\s)?\d{1,5}(?:\s?[–-]\s?\d{1,5})?\s?(?:BCE|CE|BC|AD)\b|\b1[0-8]\d\d(?:[–-]\d{2,4})?\b|\b\d{1,2}(?:st|nd|rd|th)(?:[–-]\d{1,2}(?:st|nd|rd|th))?\s(?:century|c\.)`
  RE = new RegExp(`(?<![\\p{L}])(?:(${names})|(${words}))(?![\\p{L}])|(${date})`, 'gu')
  RE.termsCI = new RegExp(`(?<![\\p{L}])(${words})(?![\\p{L}])`, 'giu')
  return RE
}

// [{ t: text, k: null | 'ruler' | 'term' | 'date' }]
export function keywords(text) {
  if (!text) return [{ t: text ?? '', k: null }]
  if (/[\u0900-\u097f]/.test(text)) return keywordsHindi(text)
  const r = re()
  const out = []
  let last = 0
  r.lastIndex = 0
  for (let m; (m = r.exec(text));) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), k: null })
    out.push({ t: m[0], k: m[1] ? 'ruler' : m[2] ? 'term' : 'date' })
    last = m.index + m[0].length
    if (m[0].length === 0) r.lastIndex++
  }
  if (last < text.length) out.push({ t: text.slice(last), k: null })
  // key terms are often written in lower case in running text ("iqta", "dhamma"): mark those too
  return out.flatMap((p) => {
    if (p.k) return [p]
    const parts = []
    let at = 0
    r.termsCI.lastIndex = 0
    for (let m; (m = r.termsCI.exec(p.t));) {
      if (m[0].length < 4) continue
      if (m.index > at) parts.push({ t: p.t.slice(at, m.index), k: null })
      parts.push({ t: m[0], k: 'term' })
      at = m.index + m[0].length
    }
    if (at < p.t.length) parts.push({ t: p.t.slice(at), k: null })
    return parts
  })
}
