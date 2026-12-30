// Which words of the CSAT guide are translated. mapText walks a lesson (or cards, or fact lists) and passes every text to fn;
// ids, answers, compass directions, family tree letters, column sums and phrases quoted from a passage stay as they are.
const SKIP = new Set(['id', 'answer', 'level', 'tool', 'pyq', 'col', 'carry'])

export function mapText(o, fn, key) {
  if (o == null || SKIP.has(key)) return o
  if (typeof o === 'string') return fn(o)
  if (Array.isArray(o)) {
    if (key === 'cues') return o.map(([clue, tool, id]) => [fn(clue), fn(tool), id])
    if (key === 'path') return o.map(([d, n, label]) => [d, n, typeof label === 'string' ? fn(label) : label])
    return o.map((x) => mapText(x, fn))
  }
  if (typeof o !== 'object' || (key === 'tree' && o.nodes)) return o
  return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'mark' && !o.text ? v.map(([phrase, note]) => [phrase, fn(note)]) : mapText(v, fn, k)]))
}

export const inHindi = (o, dict) => mapText(o, (s) => (Object.hasOwn(dict, s) ? dict[s] : s))

// the passage phrases underlined on a reading sheet: the same places in the Hindi passage ("mark:<English phrase>" in the lesson's file).
// null when one of them is not in this passage word for word.
export function hindiMarks(marks, dict, passage) {
  const out = marks.map(([phrase, note]) => [dict[`mark:${phrase}`], note])
  return out.every(([p]) => p && passage?.includes(p)) ? out : null
}
