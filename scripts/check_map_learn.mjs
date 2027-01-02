// Checks the map course against the map files: every place exists, its dot is on it, the order is right, clues are clean.
import fs from 'node:fs'
import { MODULES, LESSONS } from '../src/mapLearn/course.js'
import { loadPlaces, placeAt } from '../src/mapLearn/places.js'
import { distanceToFeature } from '../src/maps/mapGameData.js'
const root = new URL('../public', import.meta.url)
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(new URL(root.href + u), 'utf8')) })
const shapes = await loadPlaces(LESSONS)
const bad = []
for (const l of LESSONS) {
  const at = (p) => { const [x, y] = shapes.get(p.key).dot; return [x < -100 ? x + 360 : x, y] }
  const [w, s, e, n] = l.view
  const kmPerPx = ((e - w) * 111 * Math.cos(((s + n) / 2 * Math.PI) / 180)) / 360
  for (const p of l.places) {
    const d = at(p)
    if (distanceToFeature(shapes.get(p.key).feature, shapes.get(p.key).dot) > 12) bad.push(`${l.path}: the dot of ${p.name} is off the place`)
    if (p.at && Math.hypot(d[0] - (p.at[0] < -100 ? p.at[0] + 360 : p.at[0]), d[1] - p.at[1]) > 0.5) bad.push(`${l.path}: ${p.name} is far from the point asked for: ${d.map((v) => v.toFixed(2))}`)
    if (d[0] < w || d[0] > e || d[1] < s || d[1] > n) bad.push(`${l.path}: ${p.name} is outside the view`)
    if (placeAt(l.places, shapes, shapes.get(p.key).dot, kmPerPx) !== p) bad.push(`${l.path}: a tap on the dot of ${p.name} gives another place`)
    if (p.facts.length !== 2) bad.push(`${p.name}: needs two facts`)
    for (const f of p.facts) if (f.toLowerCase().includes(p.label.toLowerCase().replace(/^(gulf|sea|strait) of | (strait|sea|pass|gap|ghat|la)$/g, ''))) bad.push(`${p.name}: a clue names it: ${f}`)
  }
  const row = l.places.filter((p) => !p.skip)
  const px = 360 / (e - w)
  for (let i = 1; i < row.length; i++) {
    const [a, b] = [at(row[i - 1]), at(row[i])]
    const gap = l.axis === 'ns' ? a[1] - b[1] : b[0] - a[0]
    if (gap * px < (Array.isArray(l.axis) ? 3 : 11)) bad.push(`${l.path}: ${row[i - 1].name} and ${row[i].name} are too close or in the wrong order (${(gap * px).toFixed(0)} px)`)
  }
  const facts = l.places.flatMap((p) => p.facts)
  if (new Set(facts).size !== facts.length) bad.push(`${l.path}: the same fact twice`)
}
// The lessons built for every layer: a place for each layer of the map, dots, taps, order, and every question has its answer.
const { lessonSteps, testSteps } = await import('../src/mapLearn/steps.js')
const { INDIA_LAYERS, WORLD_LAYERS } = await import('../src/maps/config.js')
const json = (f) => JSON.parse(fs.readFileSync(new URL(`../public/data/map-learn/${f}.json`, import.meta.url), 'utf8'))
const index = json('index')
// it takes minutes: "node scripts/check_map_learn.mjs 1/4" checks the first quarter, so that the parts can run side by side
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number)
let built = 0, tapped = 0, nth = 0
for (const region of ['india', 'world']) {
  const seen = new Set()
  for (const { id } of index[region].flatMap((g) => g.sets)) {
    const m = json(id)
    if (nth++ % parts !== part - 1) { for (const l of m.lessons) for (const p of l.kind === 'group' ? [{ layer: 'w-groups' }] : l.places) seen.add(p.layer); continue }
    const from = Date.now()
    for (const l of m.lessons) {
      Object.assign(l, { path: l.id, module: m, built: true })
      for (const p of [...l.places, ...(l.others || [])]) Object.assign(p, { key: `${l.id}|${p.layer}|${p.name}`, label: p.label || p.name, where: p.where || '', lesson: l })
    }
    const at = await loadPlaces(m.lessons)
    for (const l of m.lessons) {
      built++
      const [w, s, e, n] = l.view, kmPerPx = ((e - w) * 111 * Math.cos(((s + n) / 2) * (Math.PI / 180))) / 360
      if (l.kind === 'group') seen.add('w-groups'); else l.places.forEach((p) => seen.add(p.layer))
      if (new Set(l.places.map((p) => p.label)).size !== l.places.length) bad.push(`${l.id}: the same name twice`)
      for (const p of l.places) {
        if (p.dot[0] < w || p.dot[0] > e || p.dot[1] < s || p.dot[1] > n) bad.push(`${l.id}: ${p.name} is outside the view`)
        if (l.kind === 'group') continue // the same dots as in the lessons of the countries
        const off = distanceToFeature(at.get(p.key).feature, p.dot)
        // (the files put the Arctic Ocean's point at the very edge of the map; its dot is at 78° N)
        if (off > 30 && p.label !== 'Arctic Ocean') bad.push(`${l.id}: the dot of ${p.name} is ${Math.round(off)} km off the place`)
        if (p.tight || (l.kind === 'group' && l.places.length > 12)) continue
        tapped++
        if (placeAt(l.places, at, p.dot, kmPerPx, p) !== p) bad.push(`${l.id}: a tap on the dot of ${p.name} gives another place`)
      }
      const row = l.places.filter((p) => !p.skip)
      if (!Array.isArray(l.axis) && l.kind !== 'group') for (let i = 1; i < row.length; i++) if (l.axis === 'ns' ? row[i - 1].dot[1] <= row[i].dot[1] : row[i - 1].dot[0] >= row[i].dot[0]) bad.push(`${l.id}: ${row[i].name} is in the wrong order`)
      for (const q of [...lessonSteps(l, null), ...(l === m.lessons[0] ? testSteps(m) : [])]) {
        if (q.options && !q.options.includes(q.right || q.p)) bad.push(`${l.id}: a question without its answer`)
        if (q.options && new Set(q.options.map((o) => o.label)).size !== q.options.length) bad.push(`${l.id}: two answers with the same name`)
        if (q.options?.length < 2) bad.push(`${l.id}: only one answer to choose`)
        if (q.kind === 'clue' && !q.text) bad.push(`${l.id}: an empty clue`)
      }
    }
    if (Date.now() - from > 8000) console.log(`${id}: ${Math.round((Date.now() - from) / 1000)} s`)
  }
  for (const layer of (region === 'india' ? INDIA_LAYERS : WORLD_LAYERS).flatMap((g) => g.items)) if (!seen.has(layer.id)) bad.push(`${region}: the layer ${layer.id} has no lesson`)
}
console.log(`${built} lessons of ${index.india.concat(index.world).flatMap((g) => g.sets).length} layers or sets, ${tapped} taps tried`)
console.log(bad.length ? bad.join('\n') : `${MODULES.length} modules, ${LESSONS.length} lessons, ${shapes.size - LESSONS.filter((l) => l.also).length} places: all on the map and in the right order`)
process.exit(bad.length ? 1 : 0)
