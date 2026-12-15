import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SECTIONS, UPDATED, SOURCES } from './content.js'
import { Widget } from './widgets.jsx'
import { PyqContext, PyqCard, Rich, usePyqs } from './shared.jsx'
import './defence.css'

// Defence technology for UPSC Prelims: one long handbook page with a section rail, real PYQs inline,
// photos from Wikimedia Commons, animated explainers, 3D models and a missile-range map.

export default function DefencePage() {
  const [pyqs, setPyqs] = useState([])
  const [openId, setOpenId] = useState(null)
  const [active, setActive] = useState(SECTIONS[0].id)
  const navRef = useRef(null)

  useEffect(() => {
    document.title = 'Defence Technology for UPSC Prelims · UPSCAtlas'
    let live = true
    fetch('/data/pyq/defence.json').then((r) => r.json()).then((d) => { if (live) setPyqs(d) }).catch(() => {})
    return () => { live = false }
  }, [])

  // highlight the section being read
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (seen[0]) setActive(seen[0].target.id)
    }, { rootMargin: '-20% 0px -70% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // keep the active chip in view in the sideways-scrolling rail (phones)
  useEffect(() => {
    const chip = navRef.current?.querySelector(`[data-id="${active}"]`)
    const rail = navRef.current
    if (chip && rail && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: chip.offsetLeft - 16, behavior: 'smooth' })
  }, [active])

  const ctx = useMemo(() => ({ list: pyqs, byId: new Map(pyqs.map((q) => [q.id, q])), open: setOpenId }), [pyqs])
  const go = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <PyqContext.Provider value={ctx}>
      <div className="dfn">
        <header className="dfn-hero">
          <div className="dfn-hero__text">
            <p className="eyebrow">Essentials · Science &amp; Technology</p>
            <h1 className="display">Defence Technology</h1>
            <p className="lede">Everything UPSC Prelims asks about missiles, aircraft, drones, stealth, warships, the military's structure, exercises and arms control, explained from first principles with every PYQ since 1997 and current affairs up to {UPDATED}.</p>
            <div className="dfn-hero__meta">
              <span><b>{SECTIONS.length - 1}</b> chapters</span>
              <span><b>{pyqs.length || 46}</b> PYQs inside</span>
              <span>Animations · 3D models · range map</span>
            </div>
          </div>
          <HeroArt />
        </header>

        <div className="dfn-body">
          <nav className="dfn-rail" aria-label="Chapters" ref={navRef}>
            {SECTIONS.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} data-id={s.id} className={active === s.id ? 'is-on' : ''} onClick={go(s.id)}>
                <span className="dfn-rail__n">{String(i + 1).padStart(2, '0')}</span>{s.short}
              </a>
            ))}
          </nav>

          <main className="dfn-main">
            {SECTIONS.map((s, i) => (
              <section key={s.id} id={s.id} className="dfn-sec">
                <h2><span className="dfn-sec__n">{String(i + 1).padStart(2, '0')}</span>{s.title}</h2>
                {s.blocks.map((b, j) => <Block key={j} b={b} />)}
              </section>
            ))}
            <section id="sources" className="dfn-sec dfn-sources">
              <h2>Sources</h2>
              <p>Facts are checked against official releases where they exist; open-source missile ranges and dates differ slightly between reports. Last updated {UPDATED}.</p>
              <ul>{SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
              <p className="dfn-more">More Essentials: <Link to="/essentials/environment">Environment conventions</Link> · <Link to="/essentials/maps">Maps</Link> · <Link to="/prelims/pyq">All PYQs</Link></p>
            </section>
          </main>
        </div>
        {openId && <PyqModal id={openId} onClose={() => setOpenId(null)} />}
      </div>
    </PyqContext.Provider>
  )
}

/* ---------------------------------------------------------------- blocks */

function Block({ b }) {
  switch (b.t) {
    case 'lead': return <p className="dfn-lead"><Rich text={b.text} /></p>
    case 'p': return <p className="dfn-p"><Rich text={b.text} /></p>
    case 'h': return <h3 className="dfn-h">{b.text}</h3>
    case 'list': return <ul className="dfn-list">{b.items.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>
    case 'grid': return (
      <div className="dfn-grid">
        {b.items.map((x) => <div key={x.title} className="dfn-tile"><h4>{x.title}</h4><p><Rich text={x.text} /></p></div>)}
      </div>
    )
    case 'table': return (
      <figure className="dfn-table">
        <div className="dfn-table__scroll">
          <table>
            <thead><tr>{b.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-h={b.head[j]}><Rich text={c} /></td>)}</tr>)}</tbody>
          </table>
        </div>
        {b.note && <figcaption><Rich text={b.note} /></figcaption>}
      </figure>
    )
    case 'cards': return <div className="dfn-cards">{b.items.map((c) => <HardwareCard key={c.name} c={c} />)}</div>
    case 'trap': return (
      <aside className="dfn-trap">
        <h4>UPSC traps</h4>
        <ul>{b.items.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>
      </aside>
    )
    case 'mnemonic': return <aside className="dfn-mnemonic"><span>Remember</span><p><Rich text={b.text} /></p></aside>
    case 'pyq': return <PyqChips ids={b.ids} />
    case 'widget': return <Widget name={b.name} />
    default: return null
  }
}

function HardwareCard({ c }) {
  return (
    <article className="dfn-card">
      <WikiPhoto title={c.wiki} alt={c.name} />
      <div className="dfn-card__body">
        <p className="dfn-card__kind">{c.kind}</p>
        <h4>{c.name}</h4>
        <dl>{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}</dl>
        <p><Rich text={c.text} /></p>
      </div>
    </article>
  )
}

// Lead photo of a Wikipedia article, served from Wikimedia Commons, with a link to the file's licence page
const photoCache = new Map()
function wikiPhoto(title) {
  if (!photoCache.has(title)) {
    photoCache.set(title, fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const src = j?.thumbnail?.source
        if (!src) return null
        const m = src.match(/\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\//)
        return { src, big: src.replace(/\/\d+px-/, '/500px-'), file: m ? decodeURIComponent(m[1]) : null, page: j.content_urls?.desktop?.page }
      })
      .catch(() => null))
  }
  return photoCache.get(title)
}

export function WikiPhoto({ title, alt }) {
  const ref = useRef(null)
  const [photo, setPhoto] = useState(null)
  const [big, setBig] = useState(true)
  useEffect(() => {
    if (!title) return
    const el = ref.current
    let live = true
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      wikiPhoto(title).then((p) => { if (live) setPhoto(p || false) })
    }, { rootMargin: '400px' })
    io.observe(el)
    return () => { live = false; io.disconnect() }
  }, [title])
  if (photo === false) return <div ref={ref} className="dfn-photo dfn-photo--none" aria-hidden />
  return (
    <figure ref={ref} className="dfn-photo">
      {photo && <img src={big ? photo.big : photo.src} alt={alt} loading="lazy" onError={() => setBig(false)} />}
      {photo && (
        <figcaption>
          <a href={photo.file ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}` : photo.page} target="_blank" rel="noreferrer">Photo: Wikimedia Commons</a>
        </figcaption>
      )}
    </figure>
  )
}

/* ---------------------------------------------------------------- PYQs */

function PyqChips({ ids }) {
  const { byId, open } = usePyqs()
  return (
    <div className="dfn-pyqs">
      <span className="dfn-pyqs__label">Asked in Prelims</span>
      {ids.map((id) => {
        const q = byId.get(id)
        return (
          <button key={id} type="button" className="dfn-pyq-chip" onClick={() => open(id)} title={q ? q.stem.slice(0, 120) : ''}>
            {id.slice(0, 4)}<span>Q{Number(id.split('-').pop()) || ''}</span>
          </button>
        )
      })}
    </div>
  )
}

function PyqModal({ id, onClose }) {
  const { byId } = usePyqs()
  const q = byId.get(id)
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  if (!q) return null
  return (
    <div className="dfn-modal" role="dialog" aria-modal="true" aria-label={`UPSC ${q.year} question`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="dfn-modal__box">
        <button type="button" className="dfn-modal__x" onClick={onClose} aria-label="Close">×</button>
        <PyqCard q={q} />
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- hero art */

// a missile climbing over a radar sweep, drawn in SVG and animated with CSS
function HeroArt() {
  return (
    <div className="dfn-hero__art" aria-hidden>
      <svg viewBox="0 0 320 220">
        <defs>
          <radialGradient id="dfnSweep" cx="0" cy="1" r="1">
            <stop offset="0" stopColor="#34d399" stopOpacity="0.35" />
            <stop offset="1" stopColor="#34d399" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="dfnFlame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fde047" />
            <stop offset="1" stopColor="#f97316" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="dfn-hero__rings" transform="translate(40 200)">
          {[40, 80, 120, 160].map((r) => <path key={r} d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`} />)}
          <path className="dfn-hero__sweep" d="M0 0 L170 0 A170 170 0 0 0 147 -85 Z" fill="url(#dfnSweep)" />
        </g>
        <path className="dfn-hero__arc" d="M40 200 Q170 -40 300 190" />
        <g className="dfn-hero__missile">
          <rect x="-3" y="-16" width="6" height="26" rx="2" />
          <path d="M-3 -16 L0 -24 L3 -16 Z" />
          <path className="dfn-hero__flame" d="M-3 10 L0 26 L3 10 Z" fill="url(#dfnFlame)" />
        </g>
        <circle className="dfn-hero__blip" cx="236" cy="70" r="3" />
        <circle className="dfn-hero__blip dfn-hero__blip--2" cx="120" cy="120" r="2.5" />
      </svg>
    </div>
  )
}

