import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { INDIA_LAYERS, WORLD_LAYERS } from './maps/config.js'

// Command bar (Ctrl+Space)
//   Pages:     /prelims /mains /essentials /pyq /india /world /home
//   Layers:    /river-tr   /rivers+tr+br-ramsar   /np tr lakes   /national parks - ramsar sites
//              /onlyriver  /only water   /all  /none  /reset
//   Features:  /show Kaziranga   /hide ganga, yamuna
// Layer names are built from the map's layer list (config.js), so every layer and section works, including new ones.

const NAV = {
  home: ['/', 'Home'], prelims: ['/prelims', 'Prelims'], mains: ['/mains', 'Mains'], essentials: ['/essentials', 'Essentials'],
  pyq: ['/prelims/pyq', 'Prelims PYQs'], india: ['/essentials/maps/india', 'India map'], world: ['/essentials/maps/world', 'World map'],
}

const key = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')
const GROUPS = [...INDIA_LAYERS, ...WORLD_LAYERS]
const ITEMS = GROUPS.flatMap((g) => g.items)

// name -> { ids, label }. Hand-picked short names first; the rest come from layer ids, labels and section names.
function buildNames() {
  const T = new Map()
  const add = (k, ids, label, short = false) => {
    k = key(k)
    if (!k || !ids.length) return
    const cur = T.get(k)
    if (cur && cur.fixed) return
    if (cur) { cur.ids = [...new Set([...cur.ids, ...ids])]; return }
    T.set(k, { ids: [...new Set(ids)], label, fixed: short, short })
  }
  const S = (k, ids, label) => add(k, ids, label, true)
  S('np', ['np'], 'National Parks'); S('tr', ['tr'], 'Tiger Reserves'); S('br', ['br'], 'Biosphere Reserves')
  S('ramsar', ['ramsar'], 'Ramsar Sites'); S('wetland', ['ramsar'], 'Ramsar Sites (wetlands)')
  S('river', ['rivers', 'w-rivers'], 'Rivers'); S('lake', ['lakes', 'w-lakes'], 'Lakes'); S('dam', ['dams'], 'Dams & barrages')
  S('confluence', ['confluences'], 'Confluences'); S('prayag', ['confluences'], 'Confluences'); S('sangam', ['confluences'], 'Confluences')
  S('range', ['ranges', 'w-ranges'], 'Mountain ranges'); S('mountain', ['ranges', 'w-ranges'], 'Mountain ranges')
  S('hill', ['hills', 'otherhills'], 'Hills'); S('peak', ['peaks', 'w-peaks'], 'Peaks'); S('pass', ['passes'], 'Mountain passes')
  S('glacier', ['glaciers'], 'Glaciers'); S('plateau', ['plateaus', 'w-plateaus'], 'Plateaus'); S('plain', ['plains', 'w-plains'], 'Plains')
  S('desert', ['deserts', 'w-deserts'], 'Deserts'); S('coast', ['coasts', 'w-coasts'], 'Coasts')
  S('tropic', ['ref-tropic', 'wref-tropics'], 'Tropic lines'); S('meridian', ['ref-meridian', 'wref-meridians'], 'Meridians')
  S('equator', ['wref-equator'], 'Equator'); S('idl', ['wref-meridians'], '180° meridian / Date Line'); S('dateline', ['wref-meridians'], '180° meridian / Date Line')
  S('state', ['states'], 'State / UT boundaries'); S('border', ['states', 'countries'], 'Boundaries'); S('country', ['countries'], 'Countries')
  S('hillshade', ['__hillshade'], 'Relief shading'); S('shading', ['__hillshade'], 'Relief shading'); S('terrain', ['__hillshade'], 'Relief shading')
  // every layer: its id ("w-straits" -> straits) and its full label ("Tiger Reserves", "Dams & barrages")
  for (const it of ITEMS) {
    add(it.id.replace(/^(w|wref|ref)-/, ''), [it.id], it.label)
    add(it.label.replace(/\(.*?\)/g, ''), [it.id], it.label)
  }
  // every section: "protected areas", "water", "relief", "oceans & seas" ...
  for (const g of GROUPS) add(g.group, g.items.filter((i) => !i.base).map((i) => i.id), `${g.group} (all)`)
  // single words of labels that point to one kind of layer ("straits", "biosphere", "sanctuaries" is not a layer)
  const words = new Map()
  for (const it of ITEMS) {
    for (const w of it.label.toLowerCase().split(/[^a-z]+/)) {
      if (w.length < 4 || ['only', 'other', 'major', 'label', 'with', 'from'].includes(w)) continue
      ;(words.get(w) || words.set(w, new Set()).get(w)).add(it.label)
    }
  }
  for (const [w, labels] of words) {
    if (labels.size !== 1) continue
    const label = [...labels][0]
    add(w, ITEMS.filter((i) => i.label === label).map((i) => i.id), label)
  }
  return T
}
const NAMES = buildNames()

function resolve(word) {
  const k = key(word)
  if (!k) return null
  const forms = [k, k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k + 's']
  // hand-picked short names win over words taken from layer labels ("wetlands" -> Ramsar sites)
  for (const pass of [true, false]) {
    for (const c of forms) if (NAMES.has(c) && NAMES.get(c).fixed === pass) return { name: c, ...NAMES.get(c) }
  }
  return null
}

// "/river-tr", "/np tr, lakes", "/national parks + tiger reserves - ramsar sites"
function parseLayerList(text, mode) {
  const on = [], off = [], labels = { on: [], off: [] }
  const chunks = [...text.matchAll(/([+\-,]?)\s*([^+\-,]*)/g)].filter((m) => m[0].trim())
  if (!chunks.length) return { error: 'Name a layer, e.g. /river, /np-tr, /only water' }
  for (const [, op, raw] of chunks) {
    const t = raw.trim()
    if (!t) return { error: `Missing a layer name after “${op}”` }
    // the whole chunk ("tiger reserves") or, failing that, each word ("river tr")
    let found = resolve(t) ? [resolve(t)] : null
    if (!found && /\s/.test(t)) {
      found = t.split(/\s+/).map(resolve)
      const bad = t.split(/\s+/).find((w, i) => !found[i])
      if (bad) return { error: `Unknown layer “${bad}”`, unknown: bad }
    }
    if (!found) return { error: `Unknown layer “${t}”`, unknown: t }
    const neg = op === '-'
    if (neg && mode === 'only') return { error: '“-” cannot be used with /only (it already hides everything else)' }
    for (const f of found) {
      (neg ? off : on).push(...f.ids)
      labels[neg ? 'off' : 'on'].push(f.label)
    }
  }
  const u = (xs) => [...new Set(xs)].join(', ')
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1)
  const text2 = mode === 'only' ? `Show only ${u(labels.on)}`
    : [labels.on.length && `Show ${u(labels.on)}`, labels.off.length && `hide ${u(labels.off)}`].filter(Boolean).join('; ')
  return { layers: { mode, on: [...new Set(on)], off: [...new Set(off)] }, text: cap(text2) }
}

// Words that only say what kind of feature it is: "kaziranga" finds "Kaziranga National Park" / "... Tiger Reserve"
const KIND_WORDS = /\b(national park|tiger reserve|biosphere reserve|wildlife sanctuary|ramsar site|lake|river|glacier|pass|peak|dam|barrage|reservoir|hills?|range|plateau|ghats?|la)\b/g
const plain = (s) => s.toLowerCase().replace(KIND_WORDS, ' ').replace(/[^a-z0-9]+/g, ' ').trim()

// Best matches for a typed name: exact name > name without its kind words > starts with > word starts with > contains
export function matchFeatures(index, q) {
  const t = q.trim().toLowerCase()
  if (t.length < 2) return []
  const n = (r) => r.props.name.toLowerCase()
  const pq = plain(t)
  const tiers = [
    (r) => n(r) === t,
    (r) => pq && plain(r.props.name) === pq,
    (r) => n(r).startsWith(t),
    (r) => ` ${n(r)}`.includes(` ${t}`),
    (r) => n(r).includes(t),
  ]
  for (const tier of tiers) {
    const hits = index.filter(tier)
    if (hits.length) return hits
  }
  return []
}

// returns { nav, text } | { layers, text } | { features, text } | { error }
export function parseCommand(raw) {
  const s = raw.trim()
  if (!s.startsWith('/')) return { error: 'Commands start with “/”, e.g. /prelims or /river-tr' }
  const body = s.slice(1).trim()
  if (!body) return { error: 'Type a command after “/”' }
  const lower = body.toLowerCase()
  const fm = body.match(/^(show|hide)\b\s*(.*)$/i)
  if (fm) {
    const action = fm[1].toLowerCase()
    const names = fm[2].split(',').map((x) => x.trim()).filter(Boolean)
    if (!names.length) return { error: `Type what to ${action}, e.g. /${action} Kaziranga or /${action} ganga, yamuna` }
    // "/show rivers", "/hide np, tr": whole layers
    if (names.every((x) => resolve(x))) {
      const r = parseLayerList(names.map((x) => `${action === 'hide' ? '-' : '+'}${x}`).join(''), 'set')
      if (!r.error) return r
    }
    return { features: { action, names }, text: `${action === 'show' ? 'Show' : 'Hide'} ${names.join(', ')}` }
  }
  if (NAV[key(lower)]) return { nav: NAV[key(lower)][0], text: `Go to ${NAV[key(lower)][1]}` }
  if (['all', 'none', 'reset'].includes(key(lower))) {
    const m = key(lower)
    return { layers: { mode: m, on: [], off: [] }, text: { all: 'Show every layer', none: 'Hide every layer', reset: 'Default layers' }[m] }
  }
  const only = lower.match(/^only\s*[:+]?\s*(.*)$/)
  return only ? parseLayerList(only[1], 'only') : parseLayerList(lower, 'set')
}

const HINTS = [
  ['/prelims', 'Go to Prelims'], ['/mains', 'Go to Mains'], ['/essentials', 'Go to Essentials'],
  ['/india', 'India map'], ['/world', 'World map'],
  ['/river-tr', 'Show rivers, hide tiger reserves'], ['/rivers+tr+br-ramsar', '+ shows a layer, - hides it'],
  ['/onlyriver', 'Show only rivers'], ['/only water', 'Show only one section'],
  ['/show ', 'Show a feature and zoom to it: /show Kaziranga'], ['/hide ', 'Hide features: /hide ganga, yamuna'],
  ['/all', 'Show every layer'], ['/none', 'Hide every layer'], ['/reset', 'Default layers'], ['/pyq', 'Prelims PYQs'],
]
const PAGES = Object.entries(NAV).map(([k, [, label]]) => [`/${k}`, label])
const COMMON = ['np', 'tr', 'br', 'ramsar', 'river', 'lake', 'dam', 'confluence', 'range', 'hill', 'peak', 'pass', 'glacier', 'plateau',
  'plain', 'desert', 'coast', 'tropic', 'meridian']

// Suggestions that finish the word being typed: "/river-t" -> "/river-tr", "/river-tropic" ...
function completions(value) {
  const m = value.match(/^(\/\s*(?:only\s*)?(?:.*[+\-,\s])?)([a-z&]*)$/i)
  if (!m) return []
  const [, head, part] = m
  const p = key(part)
  if (!p && !/[+\-,\s]$/.test(head)) return []
  const out = [], seen = new Set()
  const push = (name, info) => {
    const sig = info.ids.join()
    if (seen.has(sig)) return
    seen.add(sig)
    out.push([`${head}${name}`, info.label])
  }
  for (const n of COMMON) if (n.startsWith(p) && NAMES.has(n)) push(n, NAMES.get(n))
  for (const [n, info] of NAMES) if (n.startsWith(p) && n !== p) push(n, info)
  return out.slice(0, 7)
}

export default function CommandBar() {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(() => {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY))
      if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) return clampPos(p)
    } catch { /* first visit */ }
    return clampPos({ x: window.innerWidth - CUBE - 22, y: window.innerHeight - CUBE - 150 })
  })

  const [value, setValue] = useState('/')
  const [pick, setPick] = useState(-1)   // -1: nothing highlighted, Enter runs exactly what was typed
  const [msg, setMsg] = useState(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey && (e.code === 'Space' || e.key === ' ' )) {
        e.preventDefault()
        setValue('/'); setPick(-1)
        setOpen((o) => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    const onOpen = () => { setValue('/'); setPick(-1); setOpen(true) }
    const onMsg = (e) => setMsg(e.detail)   // results reported back by the map
    window.addEventListener('keydown', onKey)
    window.addEventListener('commandbar:open', onOpen)
    window.addEventListener('commandbar:msg', onMsg)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('commandbar:open', onOpen)
      window.removeEventListener('commandbar:msg', onMsg)
    }
  }, [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 2800)
    return () => clearTimeout(t)
  }, [msg])

  const parsed = useMemo(() => (value.trim().length > 1 ? parseCommand(value) : null), [value])
  const sugg = useMemo(() => {
    const fm = value.match(/^\/\s*(show|hide)\s+(.*)$/i)
    if (fm) {
      const parts = fm[2].split(',')
      const last = parts.pop()
      const head = parts.length ? parts.map((x) => x.trim()).join(', ') + ', ' : ''
      const out = []
      // layer names first ("/hide np"), then features on the open map
      for (const [c, d] of completions(`/${last.trim()}`).slice(0, 3)) out.push([`/${fm[1].toLowerCase()} ${head}${c.slice(1)}`, `${d} (whole layer)`])
      if (window.__atlasIndex) {
        const seen = new Set()
        for (const r of matchFeatures(window.__atlasIndex, last)) {
          if (seen.has(r.props.name)) continue
          seen.add(r.props.name)
          out.push([`/${fm[1].toLowerCase()} ${head}${r.props.name}`, r.layerLabel + (r.props.state ? ` · ${r.props.state}` : '')])
          if (out.length >= 8) break
        }
      }
      return out
    }
    const q = value.trim().toLowerCase()
    if (q === '/') return HINTS.slice(0, 8)
    const pages = PAGES.filter(([c]) => c.startsWith(q) && c !== q)
    const hints = HINTS.filter(([c]) => c.startsWith(q) && c !== q && !pages.some(([p]) => p === c))
    return [...pages, ...completions(value), ...hints].slice(0, 8)
  }, [value])

  function run(cmdText) {
    const r = parseCommand(cmdText)
    if (r.error) { setMsg({ tone: 'err', text: r.error }); return }
    setOpen(false)
    setValue('/')
    if (r.nav) { navigate(r.nav); setMsg({ tone: 'ok', text: r.text }); return }
    // map commands act on the open map; otherwise open the India map first
    const kind = r.features ? 'features' : 'layers'
    if (pathname.startsWith('/essentials/maps')) {
      window.dispatchEvent(new CustomEvent(`atlas:${kind}`, { detail: r[kind] }))
    } else {
      window[kind === 'features' ? '__atlasPendingFeatures' : '__atlasPendingLayers'] = r[kind]
      navigate('/essentials/maps/india')
    }
    if (!r.features) setMsg({ tone: 'ok', text: r.text })  // feature results come back from the map
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setPick((p) => Math.min(p + 1, sugg.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setPick((p) => Math.max(p - 1, -1)) }
    else if (e.key === 'Tab') {
      e.preventDefault()
      const s = sugg[pick >= 0 ? pick : 0]
      if (s) { setValue(s[0]); setPick(-1) }
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (pick >= 0 && sugg[pick]) { run(sugg[pick][0]); return }  // a suggestion picked with the arrows
      if (value.trim() === '/') return
      run(value)                                                       // otherwise exactly what was typed
    }
  }

  return (
    <>
      {open && (
        <div className="cmdk" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="cmdk__box" role="dialog" aria-label="Command bar" style={barPlacement(pos)}>
            <div className="cmdk__field">
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden><path fill="currentColor" d="M8.5 3a5.5 5.5 0 1 0 3.4 9.83l3.63 3.64 1.06-1.06-3.63-3.64A5.5 5.5 0 0 0 8.5 3Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z" /></svg>
              <input autoFocus value={value} onChange={(e) => { setValue(e.target.value); setPick(-1) }} onKeyDown={onKeyDown}
                spellCheck={false} autoComplete="off" placeholder="/river-tr, /np+tr-ramsar, /only water, /show Kaziranga…" />
              <kbd>Esc</kbd>
            </div>
            {parsed && (
              (parsed.unknown && sugg.length)
                ? <div className="cmdk__preview is-wait">Keep typing, or press Tab for {sugg[0][0]}</div>
                : <div className={`cmdk__preview ${parsed.error ? 'is-err' : ''}`}>{parsed.error || `↵  ${parsed.text}`}</div>
            )}
            {sugg.length > 0 && (
              <ul className="cmdk__list">
                {sugg.map(([c, d], i) => (
                  <li key={c + i}>
                    <button className={i === pick ? 'is-on' : ''} onMouseEnter={() => setPick(i)} onMouseLeave={() => setPick(-1)}
                      onClick={() => (c.endsWith(' ') ? setValue(c) : run(c))}>
                      <code>{c}</code><span>{d}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="cmdk__foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> pick</span><span><kbd>Tab</kbd> complete</span><span><kbd>↵</kbd> run</span>
              <span><code>+</code> show · <code>-</code> hide · any layer or section name works</span>
            </div>
          </div>
        </div>
      )}
      {msg && <div className={`cmdk-toast cmdk-toast--${msg.tone}`}>{msg.text}</div>}
      <Cube pos={pos} setPos={setPos} open={open} onOpen={() => { setValue('/'); setPick(-1); setOpen(true) }} />
    </>
  )
}

// Place the bar beside the cube: below it when the cube is in the top half of the screen, above it otherwise;
// lined up with the cube's left edge (or right edge when the cube is on the right), kept on screen.
function barPlacement(cube) {
  const W = Math.min(720, window.innerWidth - 24)
  const gap = 10
  const vw = window.innerWidth, vh = window.innerHeight
  const onRight = cube.x + CUBE / 2 > vw / 2
  const left = Math.min(Math.max(onRight ? cube.x + CUBE - W : cube.x, 12), vw - W - 12)
  const below = cube.y + CUBE / 2 < vh / 2
  return below
    ? { position: 'absolute', width: W, left, top: cube.y + CUBE + gap, maxHeight: vh - (cube.y + CUBE + gap) - 12 }
    : { position: 'absolute', width: W, left, bottom: vh - cube.y + gap, maxHeight: cube.y - gap - 12, flexDirection: 'column-reverse' }
}

// Floating cube that opens the command bar. Drag it anywhere; the spot is remembered.
const CUBE = 44
const POS_KEY = 'prepverse.cmdCube'
function clampPos(p) {
  return { x: Math.min(Math.max(p.x, 6), window.innerWidth - CUBE - 6), y: Math.min(Math.max(p.y, 6), window.innerHeight - CUBE - 6) }
}
function Cube({ open, onOpen, pos, setPos }) {
  const drag = useRef(null)
  useEffect(() => {
    const onResize = () => setPos((p) => clampPos(p))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 4) return   // small wobble still counts as a click
    d.moved = true
    setPos(clampPos({ x: d.ox + dx, y: d.oy + dy }))
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) setPos((p) => { localStorage.setItem(POS_KEY, JSON.stringify(p)); return p })
    else onOpen()
  }
  const onKeyDown = (e) => {
    // arrow keys move the cube too (accessibility); Enter / Space open the bar
    const step = e.shiftKey ? 40 : 10
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (mv) {
      e.preventDefault()
      setPos((p) => { const n = clampPos({ x: p.x + mv[0], y: p.y + mv[1] }); localStorage.setItem(POS_KEY, JSON.stringify(n)); return n })
    }
  }

  return (
    <button className={`cmd-cube${open ? ' is-open' : ''}${drag.current?.moved ? ' is-dragging' : ''}`} style={{ left: pos.x, top: pos.y }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null }}
      onKeyDown={onKeyDown} onClick={(e) => { if (e.detail === 0) onOpen() }}
      aria-label="Open command bar (Ctrl+Space). Drag to move." title="Commands · Ctrl+Space · drag to move">
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden>
        <path d="M16 3 L28 9.5 L16 16 L4 9.5 Z" fill="#6ee7b7" />
        <path d="M4 9.5 L16 16 L16 29 L4 22.5 Z" fill="#10b981" />
        <path d="M28 9.5 L16 16 L16 29 L28 22.5 Z" fill="#047857" />
        <path d="M16 3 L28 9.5 L28 22.5 L16 29 L4 22.5 L4 9.5 Z M4 9.5 L16 16 L28 9.5 M16 16 L16 29" fill="none" stroke="#ecfdf5" strokeOpacity="0.35" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
