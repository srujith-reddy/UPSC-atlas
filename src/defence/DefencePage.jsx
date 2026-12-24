import { useEffect, useMemo, useRef, useState } from 'react'
import { getData } from '../getData.js'
import { Link } from 'react-router-dom'
import { UPDATED, SOURCES } from './content.js'
import { SECTIONS } from './chapters.js'
import { Widget } from './widgets.jsx'
import { PyqContext, PyqCard, Rich, TermSeen, usePyqs } from './shared.jsx'
import { lookup } from './glossary.js'
import './defence.css'

// Defence technology for UPSC Prelims: a dense reference handbook. Each chapter is a two-column grid of
// titled tables and fact cards, with that chapter's PYQs as chips in its header.

const TABLES = SECTIONS.reduce((n, s) => n + s.blocks.filter((b) => b.t === 'table' || b.t === 'facts').length, 0)

export default function DefencePage() {
  const [pyqs, setPyqs] = useState([])
  const [openId, setOpenId] = useState(null)
  const [active, setActive] = useState(SECTIONS[0].id)
  const navRef = useRef(null)

  useEffect(() => {
    let live = true
    getData('/data/pyq/defence.json').then((d) => { if (live) setPyqs(d) }).catch(() => {})
    return () => { live = false }
  }, [])

  // highlight the chapter being read
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (seen[0]) setActive(seen[0].target.id)
    }, { rootMargin: '-25% 0px -65% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // keep the active chip in view in the chapter bar
  useEffect(() => {
    const bar = navRef.current
    const chip = bar?.querySelector(`[data-id="${active}"]`)
    if (chip && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: chip.offsetLeft - bar.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' })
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
        <header className="dfn-head">
          <div>
            <p className="eyebrow">Essentials · Science &amp; Technology · Security</p>
            <h1 className="dfn-head__title">Defence Technology</h1>
            <p className="dfn-head__lede">Defence for Prelims, explained from zero. New to it? Start with chapter 1: pictures of how the forces are organised and how missiles, radar and submarines work. Then go chapter by chapter. Any word with a <span className="dfn-term is-demo">dotted underline</span> can be tapped for a plain meaning. Current to {UPDATED}.</p>
          </div>
          <dl className="dfn-head__stats">
            <div><dt>Chapters</dt><dd>{SECTIONS.length}</dd></div>
            <div><dt>Tables</dt><dd>{TABLES}</dd></div>
            <div><dt>PYQs</dt><dd>{pyqs.length || '46'}</dd></div>
            <div><dt>Updated</dt><dd className="dfn-head__date">{UPDATED.replace(/^\d+ /, '')}</dd></div>
          </dl>
        </header>

        <nav className="dfn-bar" aria-label="Chapters" ref={navRef}>
          {SECTIONS.map((s, i) => (
            <a key={s.id} href={`#${s.id}`} data-id={s.id} className={active === s.id ? 'is-on' : ''} onClick={go(s.id)}>
              <span>{i + 1}</span>{s.short}
            </a>
          ))}
        </nav>

        <main>
          {SECTIONS.map((s, i) => {
            const pyq = s.blocks.find((b) => b.t === 'pyq')
            const rest = s.blocks.filter((b) => b.t !== 'pyq')
            return (
              <section key={s.id} id={s.id} className="dfn-sec">
                <div className="dfn-sec__head">
                  <span className="dfn-sec__n">{String(i + 1).padStart(2, '0')}</span>
                  <h2>{s.title}</h2>
                  {pyq?.ids?.length > 0 && <PyqChips ids={pyq.ids} />}
                </div>
                <div className="dfn-grid">
                  {rest.map((b, j) => <Block key={j} b={b} />)}
                </div>
              </section>
            )
          })}
          <section id="sources" className="dfn-sec dfn-sources">
            <div className="dfn-sec__head"><span className="dfn-sec__n">§</span><h2>Sources</h2></div>
            <p>Checked against official releases (PIB, DRDO, MoD) where they exist. Open-source missile ranges and some dates differ between reports; the most commonly cited figure is used. Last updated {UPDATED}.</p>
            <ul>{SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
            <p className="dfn-more">More Essentials: <Link to="/essentials/environment">Environment conventions</Link> · <Link to="/essentials/maps">Maps</Link> · <Link to="/prelims/pyq">All PYQs</Link></p>
          </section>
        </main>
        {openId && <PyqModal id={openId} onClose={() => setOpenId(null)} />}
        <TermTip />
      </div>
    </PyqContext.Provider>
  )
}

/* ---------------------------------------------------------------- blocks */

// each card underlines a hard word only the first time it appears in that card
function Card({ title, wide, className = '', children }) {
  return (
    <TermSeen.Provider value={new Map()}>
      <article className={`dfn-card${wide ? ' is-wide' : ''} ${className}`}>
        {title && <h3 className="dfn-card__title">{title}</h3>}
        {children}
      </article>
    </TermSeen.Provider>
  )
}

/* ---------------------------------------------------------------- word meanings */

// One pop-up for every dotted word on the page: hover on a mouse, tap on a phone, focus on a keyboard.
function TermTip() {
  const [tip, setTip] = useState(null)
  const pinned = useRef(false)
  const shownEl = useRef(null)
  useEffect(() => {
    const show = (el, pin) => {
      const t = lookup(el.dataset.term)
      if (!t) return
      const r = el.getBoundingClientRect()
      const w = Math.min(320, window.innerWidth - 24)
      const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12))
      const below = r.bottom + 160 < window.innerHeight
      pinned.current = pin
      shownEl.current = el
      setTip({ t, left, w, top: below ? r.bottom + 8 : undefined, bottom: below ? undefined : window.innerHeight - r.top + 8 })
    }
    const over = (e) => { const el = e.target.closest?.('.dfn-term[data-term]'); if (el && e.pointerType !== 'touch' && !pinned.current) show(el, false) }
    const out = (e) => { if (e.target.closest?.('.dfn-term[data-term]') && !pinned.current) setTip(null) }
    const click = (e) => {
      const el = e.target.closest?.('.dfn-term[data-term]')
      if (el) {
        e.preventDefault()
        if (pinned.current && shownEl.current === el) close()
        else show(el, true)
        return
      }
      if (!e.target.closest?.('.dfn-tip')) close()
    }
    const focus = (e) => { const el = e.target.closest?.('.dfn-term[data-term]'); if (el && el.matches(':focus-visible')) show(el, false) }
    function close() { pinned.current = false; shownEl.current = null; setTip(null) }
    const key = (e) => { if (e.key === 'Escape') close() }
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    document.addEventListener('click', click)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', close)
    document.addEventListener('keydown', key)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('click', click)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', close)
      document.removeEventListener('keydown', key)
      window.removeEventListener('scroll', close)
    }
  }, [])
  if (!tip) return null
  return (
    <div className="dfn-tip" role="tooltip" style={{ left: tip.left, width: tip.w, top: tip.top, bottom: tip.bottom }}>
      <b>{tip.t.w}</b>
      <p>{tip.t.d}</p>
    </div>
  )
}

function Block({ b }) {
  switch (b.t) {
    case 'lead': return <TermSeen.Provider value={new Map()}><p className="dfn-lead is-wide"><Rich text={b.text} /></p></TermSeen.Provider>
    case 'table': {
      const wide = b.wide ?? b.head.length >= 4
      return (
        <Card title={b.title} wide={wide} className={b.head.length >= 4 ? 'dfn-card--stack' : ''}>
          <div className="dfn-tbl">
            <table>
              <thead><tr>{b.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
              <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-h={b.head[j]}><Rich text={c} /></td>)}</tr>)}</tbody>
            </table>
          </div>
          {b.note && <p className="dfn-card__note"><Rich text={b.note} /></p>}
        </Card>
      )
    }
    case 'basics': return (
      <Card title="First, the basics in plain words" wide className="dfn-card--basics">
        <div className="dfn-basics">
          {b.items.map(([k, v]) => <div key={k}><h4>{k}</h4><p><Rich text={v} /></p></div>)}
        </div>
      </Card>
    )
    case 'facts': return (
      <Card title={b.title} wide={b.wide}>
        <dl className="dfn-kv">{b.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>)}</dl>
      </Card>
    )
    case 'list': return (
      <Card title={b.title} wide={b.wide}>
        <ul className="dfn-list">{b.items.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>
      </Card>
    )
    case 'trap': return (
      <Card title="How UPSC twists it" className="dfn-card--trap">
        <ul className="dfn-list">{b.items.map((x, i) => <li key={i}><Rich text={x} /></li>)}</ul>
      </Card>
    )
    case 'mnemonic': return (
      <Card title="Remember" className="dfn-card--mnemonic">
        <p className="dfn-card__p"><Rich text={b.text} /></p>
      </Card>
    )
    case 'widget': return <div className={`dfn-w${b.wide ? ' is-wide' : ''}`}><Widget name={b.name} /></div>
    default: return null
  }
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
