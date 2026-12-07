// Which rivers a study map should draw: only the ones the page's own notes talk about as rivers.
// A name counts only in a river context (river, doab, delta, banks, valley…) or next to another river's name,
// so kings and dynasties with river names (Krishna I, Bhima I, the Western Gangas, "Son of…") do not count.

// rivers on the map (names as in public/data/india/rivers.geojson), with the other names the notes use
export const RIVER_NAMES = {
  Indus: ['Sindhu'], Jhelum: ['Hydaspes', 'Vitasta'], Chenab: ['Asikni', 'Acesines'], Ravi: ['Parushni', 'Hydraotes'], Beas: ['Hyphasis', 'Vipasa'],
  Sutlej: ['Shutudri'], Ganga: ['Ganges'], Yamuna: [], Chambal: [], Betwa: [], Gomti: [], Ghaghara: ['Sarayu', 'Ghaghra'], Gandak: [], Kosi: [],
  Son: [], Brahmaputra: [], Mahanadi: [], Godavari: [], Krishna: [], Bhima: [], Tungabhadra: [], Pennar: ['Penner'], Kaveri: ['Cauvery'],
  Narmada: [], Tapi: ['Tapti'], Mahi: [], Ghaggar: ['Saraswati', 'Sarasvati', 'Hakra'], Luni: [], Damodar: [], Hooghly: [], Banas: [],
}
const ALL = Object.entries(RIVER_NAMES).flatMap(([r, alt]) => [r, ...alt].map((n) => [r, n]))
const CONTEXT = /\b(rivers?|doab|delta|valley|banks?|basin|confluence|crossed|crossing|tributar\w*|drying|dried|course|flowed|seasonal|between the|across the|along the|on the|from the|to the)\b/i
// a dynasty, not the river: "Eastern Ganga", "Pallava–Ganga coalition", "Ganga kings"
const DYNASTY_BEFORE = /(Eastern|Western|Pallava|Chalukya|Kadamba)[\s–-]+$/
const DYNASTY_AFTER = /^\s*(coalition|dynasty|kings?|rulers?|family|feudator\w*|princess|alliance)\b/i
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function textOf(o) {
  const out = [o?.summary || '']
  for (const block of Object.values(o?.dims || {})) {
    for (const [head, v] of Object.entries(block)) out.push(head, ...(Array.isArray(v) ? v : [v]))
  }
  return out.join('\n')
}

export function riversIn(text) {
  const found = new Set()
  for (const [river, name] of ALL) {
    if (found.has(river)) continue
    // "Ganga" but not "Gangas" / "Gangetic"; "Son" but not "Son of"
    const re = new RegExp(`\\b${esc(name)}\\b(?!s\\b)(?! of\\b)`, 'g')
    for (let m; (m = re.exec(text));) {
      const before = text.slice(Math.max(0, m.index - 30), m.index)
      const after = text.slice(m.index + name.length, m.index + name.length + 30)
      if (DYNASTY_BEFORE.test(before) || DYNASTY_AFTER.test(after)) continue
      // a site placed on a river: "Mohenjodaro (Indus, Sindh)"
      if (/\($/.test(before) && /^,/.test(after)) { found.add(river); break }
      const near = before + name + after
      const nextToRiver = ALL.some(([r, n]) => r !== river && new RegExp(`\\b${esc(n)}\\b`).test(near))
      if (CONTEXT.test(near) || nextToRiver) { found.add(river); break }
    }
  }
  return [...found]
}

// rivers for a page: the map spec can name them (rivers: ['Ganga']) or switch them off (rivers: false);
// otherwise they come from the notes of the part shown, or of the whole entry when no part is open
export function riversFor(entry, part, spec) {
  if (spec?.rivers === false) return []
  if (Array.isArray(spec?.rivers)) return spec.rivers
  return riversIn(part ? `${textOf(part)}\n${part.name || ''}` : `${textOf(entry)}\n${(entry.parts || []).map(textOf).join('\n')}`)
}
