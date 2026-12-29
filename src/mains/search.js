// Search for the Mains page. A search word matches the start of any word in the question ("feder" finds "federalism"),
// whatever the spelling: labour/labor, organise/organize, defence/defense, programme/program, Aadhaar/Adhaar, plurals.
// Hindi works the same way: "संघ" finds "संघवाद". Words of one or two letters ("AI", "UN") must match a whole word.

const plain = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .normalize('NFC') // Hindi vowel signs go back on their letters
  .replace(/[\u200c\u200d]/g, '').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902') // Hindi: with or without joiners and nuqta (ज़/ज, ड़/ड), पहुँच/पहुंच
  .replace(/[‘’']s\b/g, '').replace(/[‘’'“”".]/g, '').replace(/\bco-(?=op|or)/g, 'co')

const fold = (w) => w.replace(/(?!^)z/g, 's').replace(/ou/g, 'o').replace(/aa/g, 'a').replace(/enc(?=e|$)/g, 'ens').replace(/programme/g, 'program')
const single = (w) => (w.length < 5 || w.endsWith('ss') ? w : w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.endsWith('s') ? w.slice(0, -1) : w)
const forms = (w) => [...new Set([fold(w), fold(single(w))])]

export const tokens = (s) => plain(s).split(/[^a-z0-9\u0900-\u0963\u0966-\u097f]+/).filter(Boolean)
export const wordSet = (s) => [...new Set(tokens(s).flatMap(forms))]

export function searchWords(query) {
  return tokens(query).map((w) => ({ short: w.length < 3, forms: forms(w) }))
}

const hit = (words, w) => words.some((t) => w.forms.some((f) => (w.short ? t === f : t.startsWith(f))))

// Splits the questions into those whose own wording has every search word, and those found with the help of the
// names of the topics they are filed under. entries: [{ q, text: wordSet, topics: wordSet }]
export function search(entries, query) {
  const ws = searchWords(query)
  const byText = [], byTopic = []
  if (!ws.length) return { byText, byTopic }
  for (const e of entries) {
    if (ws.every((w) => hit(e.text, w))) byText.push(e.q)
    else if (ws.every((w) => hit(e.text, w) || hit(e.topics, w))) byTopic.push(e.q)
  }
  return { byText, byTopic }
}
