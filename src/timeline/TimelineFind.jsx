import { useEffect, useMemo, useRef, useState } from 'react'
import { circa, fmtYear } from './scale.js'
import { fold as norm } from './search.js'
import { tr, useLang } from './lang.js'

// "Find on the timeline": dynasties, kings, events and contacts between kingdoms. Picking one moves the
// timeline to it and marks it.
const KIND = { track: 'Dynasty', king: 'King', event: 'Event', link: 'Contact' }

function build(tracks, events, eventTypes, links, linkTypes, linkTitle) {
  const out = []
  const range = (a, b) => (a === b ? fmtYear(a) : `${fmtYear(a)} – ${fmtYear(b)}`)
  for (const t of tracks) {
    out.push({ kind: 'track', label: tr(t.name), en: t.name, sub: range(t.start, t.end), color: t.color, t, y0: t.start, y1: t.end })
    if (t.short && t.short !== t.name) out.push({ kind: 'track', label: tr(t.short), en: t.short, sub: `${tr(t.name)} · ${range(t.start, t.end)}`, color: t.color, t, y0: t.start, y1: t.end, alias: true })
    for (const [kn, ka, kb] of t.kings || []) out.push({ kind: 'king', label: tr(kn), en: kn, sub: `${tr(t.short || t.name)} · ${range(ka, kb)}`, color: t.color, t, k: kn, y0: ka, y1: Math.max(kb, ka) })
  }
  const ET = Object.fromEntries(eventTypes.map((x) => [x.id, x]))
  for (const ev of events) out.push({ kind: 'event', label: tr(ev.title), en: ev.title, sub: `${circa(ev.approx)}${fmtYear(ev.y)} · ${tr(ET[ev.t].label)}`, icon: ET[ev.t].icon, color: ET[ev.t].color, text: tr(ev.text), ev, y0: ev.y, y1: ev.y })
  const LT = Object.fromEntries(linkTypes.map((x) => [x.id, x]))
  for (const l of links) out.push({ kind: 'link', label: linkTitle(tr(l.label)), en: l.label, sub: `${fmtYear(l.y)} · ${tr(LT[l.type].label)}`, icon: LT[l.type].icon, color: LT[l.type].color, text: tr(l.label), link: l, y0: l.y, y1: l.y })
  for (const r of out) { r.nl = norm(r.label); r.nt = norm(`${r.label} ${r.sub} ${r.text || ''} ${r.en}`) }
  return out
}

export default function TimelineFind({ tracks, events, eventTypes, links, linkTypes, linkTitle, onPick }) {
  const lang = useLang()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [hi, setHi] = useState(0)
  const box = useRef(null)
  const list = useRef(null)
  const all = useMemo(() => build(tracks, events, eventTypes, links, linkTypes, linkTitle), [tracks, events, eventTypes, links, linkTypes, linkTitle, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const res = useMemo(() => {
    const words = norm(q).trim().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    const scored = []
    for (const r of all) {
      if (!words.every((w) => r.nt.includes(w))) continue
      const w0 = words.join(' ')
      // name starts with the words > a word of the name starts with them > the name has them > only the text has them
      const score = r.nl.startsWith(w0) ? 0 : new RegExp(`(^|[^a-z\\u0900-\\u097f])${w0.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(r.nl) ? 1 : words.every((w) => r.nl.includes(w)) ? 2 : 3
      scored.push([score + (r.alias ? 0.5 : 0) + (r.kind === 'king' || r.kind === 'track' ? 0 : 0.2), r])
    }
    scored.sort((a, b) => a[0] - b[0] || a[1].y0 - b[1].y0)
    // one hit per dynasty (its full name and short name both match)
    const seen = new Set()
    return scored.map(([, r]) => r).filter((r) => { const k = r.kind === 'track' ? `t${r.t.id}` : r; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 40)
  }, [q, all])

  useEffect(() => { setHi(0) }, [q])
  useEffect(() => { list.current?.querySelector('.is-hi')?.scrollIntoView({ block: 'nearest' }) }, [hi])
  // close on a click outside
  useEffect(() => {
    if (!open) return
    const h = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    window.addEventListener('pointerdown', h)
    return () => window.removeEventListener('pointerdown', h)
  }, [open])

  const pick = (r) => { if (!r) return; onPick(r); setOpen(false) }
  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, res.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(res[hi]) }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false) }
    e.stopPropagation() // keep ← → and space for the text, not the event player
  }

  return (
    <div className="tl__find" ref={box}>
      <button className={`tl__findbtn ${open ? 'is-on' : ''}`} onClick={() => setOpen((o) => !o)} title={tr('Find a dynasty, king, event or contact on the timeline')}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        {tr('Find')}
      </button>
      {open && (
        <div className="tl__findpop" role="dialog" aria-label={tr('Find on the timeline')}>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} onFocus={(e) => e.target.select()}
            placeholder={tr('Dynasty, king, event… e.g. Ashoka, Jain council, Tarain')} aria-label={tr('Find on the timeline')} />
          <div className="tl__findlist" ref={list}>
            {!q.trim() && <p className="tl__findtip">{tr('Type a name. Picking a result moves the timeline to it and marks it.')}</p>}
            {q.trim() && !res.length && <p className="tl__findtip">{tr('Nothing on the timeline matches “{q}”. The study notes search (Ctrl /) looks through every point.', { q })}</p>}
            {res.map((r, i) => (
              <button key={`${r.kind}${r.label}${r.y0}${i}`} className={`tl__findrow ${i === hi ? 'is-hi' : ''}`} style={{ '--c': r.color }}
                onMouseEnter={() => setHi(i)} onClick={() => pick(r)}>
                <i>{r.icon || (r.kind === 'king' ? '♛' : '▬')}</i>
                <span className="tl__findtxt"><b>{r.label}</b><small>{r.sub}</small></span>
                <em>{tr(KIND[r.kind])}</em>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
