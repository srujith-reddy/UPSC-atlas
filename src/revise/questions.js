import { getData } from '../getData.js'

// The full question or card behind each mistake: { [key]: { type: 'pyq', q, paper, passages } | { type: 'recall', card } }
// A key left out was taken off the site. Throws when a file cannot be loaded.
const D = '/data/pyq'
const paperOf = (m) => (/CSAT/.test(m.meta) ? 'csat' : 'gs')
const examOf = (m) => new URLSearchParams(m.to.split('?')[1] || '').get('source') || 'cse'

export async function loadQuestions(items) {
  const found = {}, pyqs = {}, cards = {}, species = []
  for (const [key, m] of items) {
    if (m.kind === 'species') species.push(key)
    else if (m.kind === 'recall') (cards[key.slice(7).split('/')[0]] ||= []).push(key)
    else (pyqs[`${examOf(m)}|${paperOf(m)}`] ||= []).push(key)
  }
  const pick = (keys, questions, paper, passages, exam) => {
    const byId = new Map(questions.map((q) => [`pyq:${q.id}`, q]))
    return keys.filter((key) => {
      const q = byId.get(key)
      if (q?.answer && !q.unscored) found[key] = { type: 'pyq', paper, passages, q: exam === 'cse' ? q : { ...q, exam: q.exam || exam } }
      return !q
    })
  }
  await Promise.all([
    ...Object.entries(pyqs).map(async ([at, keys]) => {
      const [exam, paper] = at.split('|')
      if (exam === 'cse') {
        const bank = await getData(`${D}/${paper}.json`)
        const old = pick(keys, bank.questions, paper, bank.passages, exam)
        if (old.length && paper === 'gs') pick(old, (await getData(`${D}/cse-1995-2010.json`)).questions, paper, undefined, exam)
      } else pick(keys, (await getData(`${D}/${exam}.json`)).papers[paper] || [], paper, undefined, exam)
    }),
    ...Object.entries(cards).map(async ([subject, keys]) => {
      const { chapters } = await getData(`/data/recall/${subject}.json`)
      for (const key of keys) {
        const [, chapter, section, id] = key.slice(7).split('/')
        const card = chapters.find((c) => c.id === chapter)?.sections.find((s) => s.id === section)?.cards.find((c) => c.id === id)
        if (card) found[key] = { type: 'recall', card }
      }
    }),
    species.length && import('../species/data.js').then(({ SPECIES }) => {
      for (const key of species) {
        const s = SPECIES.find((x) => `species:${x.id}` === key)
        if (s) found[key] = { type: 'recall', tag: 'Species', card: { question: 'Which species is this, and where does it live?', figure: { src: `/species/${s.id}.webp`, alt: 'The species to name' }, answer: `${s.name}. ${s.where}. ${s.facts[0]}` } }
      }
    }),
  ])
  return found
}
