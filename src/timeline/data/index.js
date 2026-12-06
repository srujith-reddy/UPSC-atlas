import { ANCIENT_1 } from './ancient1.js'
import { ANCIENT_2 } from './ancient2.js'
import { ANCIENT_3 } from './ancient3.js'
import { ANCIENT_4 } from './ancient4.js'
import { MEDIEVAL_1 } from './medieval1.js'
import { MEDIEVAL_2 } from './medieval2.js'
import { MEDIEVAL_3 } from './medieval3.js'
import { INVASIONS } from './invasions.js'
import { EXTERNAL } from './external.js'
import { KINGS, LANE_OF, START_OF, SUBTRACKS } from './tracks.js'
import { LINKS, LINK_TYPES } from './links.js'

export { INVASIONS, LINKS, LINK_TYPES }

// Regional lanes, top to bottom roughly north-west to south, so contemporaries line up vertically.
export const LANES = [
  { id: 'abroad', label: 'Outside India' },
  { id: 'nw', label: 'NW & invaders' },
  { id: 'north', label: 'Ganga plains' },
  { id: 'west', label: 'West & Central' },
  { id: 'east', label: 'East' },
  { id: 'deccan', label: 'Deccan' },
  { id: 'south', label: 'Far South' },
  { id: 'culture', label: 'Ages & movements' },
]

// Dimensions every entry (and every ruler/phase) is divided into, in display order.
export const DIMS = [
  { id: 'political', label: 'Political' },
  { id: 'admin', label: 'Administration' },
  { id: 'economy', label: 'Economy' },
  { id: 'society', label: 'Society' },
  { id: 'religion', label: 'Religion & philosophy' },
  { id: 'art', label: 'Art & architecture' },
  { id: 'literature', label: 'Literature & learning' },
  { id: 'sources', label: 'Sources & travellers' },
  { id: 'terms', label: 'Key terms' },
  { id: 'exam', label: 'Prelims pointers' },
]

export const NCERT = {
  t1c1: 'Themes I · 1 Bricks, Beads and Bones',
  t1c2: 'Themes I · 2 Kings, Farmers and Towns',
  t1c3: 'Themes I · 3 Kinship, Caste and Class',
  t1c4: 'Themes I · 4 Thinkers, Beliefs and Buildings',
  t2c5: 'Themes II · 5 Through the Eyes of Travellers',
  t2c6: 'Themes II · 6 Bhakti–Sufi Traditions',
  t2c7: 'Themes II · 7 An Imperial Capital: Vijayanagara',
  t2c8: 'Themes II · 8 Peasants, Zamindars and the State',
  t2c9: 'Themes II · 9 Kings and Chronicles',
}

export const ERAS = { ancient: 'Ancient India', early: 'Early medieval India', medieval: 'Medieval India' }

export const ENTRIES = [...ANCIENT_1, ...ANCIENT_2, ...ANCIENT_4, ...ANCIENT_3, ...MEDIEVAL_1, ...MEDIEVAL_2, ...MEDIEVAL_3]
export const BY_ID = Object.fromEntries(ENTRIES.map((e) => [e.id, e]))
export const THEMES = ENTRIES.filter((e) => e.lane === 'theme')

// part of an entry that covers a year (used when a king segment is clicked)
export function partAt(entry, year) {
  return entry?.parts?.find((p) => year >= p.start && year <= (p.end ?? p.start))?.id
}

// Rows of the parallel timeline. Each: { id, entry, part?, name, lane, start, end, color, kings, ext? }
export const TRACKS = [
  ...EXTERNAL.map((x) => ({ ...x, lane: 'abroad', ext: true, kings: [] })),
  ...ENTRIES.filter((e) => e.lane !== 'theme').flatMap((e) => {
    if (SUBTRACKS[e.id]) return SUBTRACKS[e.id].map((t) => ({ color: e.color, ...t, entry: e.id }))
    const kings = KINGS[e.id] || (e.parts || []).map((p) => [p.name, p.start, p.end])
    return [{ id: e.id, entry: e.id, name: e.short || e.name, lane: LANE_OF[e.id] || e.lane, start: START_OF[e.id] ?? e.start, end: e.end, color: e.color, kings }]
  }),
]
export const TRACK_BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]))

// links touching an entry (its own row or any of its sub-rows)
export function linksFor(entryId) {
  const ids = new Set(TRACKS.filter((t) => t.entry === entryId).map((t) => t.id))
  return LINKS.filter((l) => ids.has(l.from) || ids.has(l.to))
}

if (import.meta.env?.DEV) {
  const bad = LINKS.filter((l) => !TRACK_BY_ID[l.from] || !TRACK_BY_ID[l.to])
  if (bad.length) console.warn('timeline links with unknown rows', bad)
  for (const e of ENTRIES) for (const k of ['invasion', ...(e.parts || []).map(() => null)]) if (k && e[k] && !INVASIONS[e[k]]) console.warn('unknown invasion', e.id)
}
