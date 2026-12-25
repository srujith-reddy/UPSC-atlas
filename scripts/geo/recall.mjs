// Picks the Active Recall cards shown under each 3D story. Run again after editing geography.json: node scripts/geo/recall.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const PICK = {
  'inside-the-earth': { 'How we know': ['C2-003', 'C2-006', 'C2-012'], 'Layers': ['C2-055', 'C2-056', 'C2-061', 'C2-065', 'C2-066', 'C2-009'], 'Earthquakes': ['C2-018', 'C2-023', 'C2-025', 'C2-035'], 'Waves': ['C2-022', 'C2-042', 'C2-050', 'C2-100', 'C2-103'] },
  plates: { 'Continents that moved': ['C3-003', 'C3-011', 'C3-014', 'C3-015'], 'The sea floor': ['C3-039', 'C3-040', 'C3-045', 'C3-050'], 'What pushes the plates': ['C3-022', 'C3-071'], 'Where plates meet': ['C3-059', 'C3-054', 'C3-062', 'C3-063', 'C3-065'], 'Rifts, mountains and islands': ['C3-061', 'C3-090', 'C3-064', 'C3-099', 'C3-072', 'C3-077'], 'The journey of India': ['C3-097', 'C3-098', 'C3-095'] },
  'earth-and-sun': { 'Planets': ['C1-106', 'C1-107', 'C1-108', 'C1-097', 'C1-109'], 'Spin and lean': ['C1-034', 'C1-035', 'C1-031', 'C1-039'], 'The year': ['C1-033', 'C1-036', 'C1-030', 'C1-037', 'C1-053'] },
  volcano: { 'How it begins': ['C2-072', 'C2-073', 'C2-083'], 'What comes out': ['C2-075', 'C2-077', 'C2-078', 'C2-082'], 'Where': ['C2-080', 'C2-081', 'C2-086'] },
  'volcano-types': { 'Quiet or violent': ['C2-104', 'C2-074', 'C2-071'], 'Shape': ['C2-088', 'C2-090', 'C2-091', 'C2-092'], 'The rock it leaves': ['C4-047', 'C4-044', 'C4-040'] },
  'latitude-longitude': { 'Lines': ['C1-004', 'C1-008', 'C1-013', 'C1-018', 'C1-131'], 'Sun and seasons': ['C1-043', 'C1-049', 'C1-050', 'C1-134', 'C1-048'], 'Time and date': ['C1-064', 'C1-066', 'C1-067', 'C1-059', 'C1-071'], 'India': ['C15-085', 'C15-012', 'C15-027'] },
  'magma-bodies': { 'Name the body': ['C2-087', 'C2-093', 'C2-094'], 'Seeing them today': ['C2-095', 'C2-097', 'C2-098'], 'Read the rock': ['C2-096', 'C4-036', 'C4-041', 'C4-045', 'C4-048'] },
}
const cards = new Map()
for (const c of JSON.parse(readFileSync('public/data/recall/geography.json', 'utf8')).chapters) for (const s of c.sections) for (const k of s.cards) cards.set(k.id.slice(4), k)
const out = {}
for (const [world, groups] of Object.entries(PICK)) out[world] = Object.entries(groups).map(([name, ids]) => [name, ids.map((id) => {
  if (!cards.has(id)) throw new Error(`No card ${id}`)
  return [cards.get(id).question, cards.get(id).answer]
})])
writeFileSync('src/geo/recall.json', JSON.stringify(out, null, 1) + '\n')
