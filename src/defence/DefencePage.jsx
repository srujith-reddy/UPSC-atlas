import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { UPDATED, SOURCES } from './content.js'
import { SECTIONS } from './chapters.js'
import { Widget } from './widgets.jsx'
import { PyqContext, PyqCard, Rich, usePyqs } from './shared.jsx'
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
    fetch('/data/pyq/defence.json').then((r) => r.json()).then((d) => { if (live) setPyqs(d) }).catch(() => {})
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
            <p className="dfn-head__lede">A Prelims reference handbook: each chapter starts with the basics, then goes deep: missile classes and India's full inventory, air defence and BMD, aircraft, radar and EW, drones, warships, submarines, land systems, space and cyber, nuclear doctrine, the military's structure, DRDO labs, partnerships and arms control. Current to {UPDATED}.</p>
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
      </div>
    </PyqContext.Provider>
  )
}

/* ---------------------------------------------------------------- blocks */

function Card({ title, wide, className = '', children }) {
  return (
    <article className={`dfn-card${wide ? ' is-wide' : ''} ${className}`}>
      {title && <h3 className="dfn-card__title">{title}</h3>}
      {children}
    </article>
  )
}

function Block({ b }) {
  switch (b.t) {
    case 'lead': return <p className="dfn-lead is-wide"><Rich text={b.text} /></p>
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
      <Card title="Basics first" wide className="dfn-card--basics">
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
