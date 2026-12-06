import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import TimelineBar from './TimelineBar.jsx'
import HistoryMap from './HistoryMap.jsx'
import InvasionStage from './InvasionStage.jsx'
import { fmtRange, fmtYear, yearToU } from './scale.js'
import { BY_ID, DIMS, ENTRIES, ERAS, INVASIONS, LANES, LINK_TYPES, LINKS, NCERT, THEMES, TRACKS, TRACK_BY_ID, linksFor, partAt } from './data/index.js'

const TYPE = Object.fromEntries(LINK_TYPES.map((t) => [t.id, t]))
const LANE_LABEL = Object.fromEntries(LANES.map((l) => [l.id, l.label]))
// reading order for previous / next: kingdoms by start year, then themes
const ORDER = [...ENTRIES.filter((e) => e.lane !== 'theme').sort((a, b) => a.start - b.start), ...THEMES]

// each 3D scene and the page (entry / part) it belongs to
const SCENES = Object.values(INVASIONS).map((inv) => {
  const owner = ENTRIES.find((e) => e.invasion === inv.id) || ENTRIES.find((e) => e.parts?.some((p) => p.invasion === inv.id))
  return owner && { inv, owner, part: owner.parts?.find((p) => p.invasion === inv.id) }
}).filter(Boolean).sort((a, b) => a.inv.year - b.inv.year)

function Points({ block }) {
  if (!block) return null
  return Object.entries(block).map(([head, pts]) => (
    <div key={head} className="tp-block">
      <h4>{head}</h4>
      <ul>{pts.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </div>
  ))
}

function Terms({ terms }) {
  if (!terms) return null
  return (
    <dl className="tp-terms">
      {Object.entries(terms).map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
    </dl>
  )
}

// other kingdoms ruling during [a, b], grouped by region, with the kings on the throne then
function contemporaries(entryId, a, b) {
  const rows = TRACKS.filter((t) => !t.ext && t.entry !== entryId && t.start <= b && t.end >= a)
  const groups = {}
  for (const t of rows) {
    const kings = (t.kings || []).filter(([, s, e]) => s <= b && e >= a).map(([n]) => n)
    const mid = (Math.max(a, t.start) + Math.min(b, t.end)) / 2
    ;(groups[t.lane] ||= []).push({ t, kings, mid })
  }
  return LANES.filter((l) => groups[l.id]).map((l) => [l.id, groups[l.id]])
}

function Contents({ current, onPick, onClose }) {
  const [q, setQ] = useState('')
  const ql = q.trim().toLowerCase()
  const hit = (e) => !ql || e.name.toLowerCase().includes(ql) || (e.parts || []).some((p) => p.name.toLowerCase().includes(ql))
  const groups = [...Object.entries(ERAS).map(([id, label]) => [label, ORDER.filter((e) => e.era === id && e.lane !== 'theme')]), ['Themes, art & culture', THEMES]]
  return (
    <div className="tp-drawer" onClick={onClose}>
      <div className="tp-drawer__box" onClick={(ev) => ev.stopPropagation()}>
        <div className="tp-drawer__head">
          <input autoFocus placeholder="Search a dynasty, ruler or theme…" value={q} onChange={(ev) => setQ(ev.target.value)} />
          <button onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="tp-drawer__body">
          {groups.map(([label, list]) => {
            const shown = list.filter(hit)
            if (!shown.length) return null
            return (
              <section key={label}>
                <h3>{label}</h3>
                {shown.map((e) => (
                  <div key={e.id} className="tp-drawer__row">
                    <button className={current === e.id ? 'is-on' : ''} onClick={() => onPick(e.id)} style={{ '--c': e.color }}>
                      <i /><span>{e.name}</span><em>{e.lane === 'theme' ? '' : fmtRange(e.start, e.end)}</em>
                    </button>
                    {ql && (e.parts || []).filter((p) => p.name.toLowerCase().includes(ql)).map((p) => (
                      <button key={p.id} className="tp-drawer__part" onClick={() => onPick(e.id, p.id)}><span>{p.name}</span><em>{fmtRange(p.start, p.end)}</em></button>
                    ))}
                  </div>
                ))}
              </section>
            )
          })}
          {!ql && (
            <section>
              <h3>3D invasion scenes</h3>
              {SCENES.map(({ inv, owner, part }) => (
                <div key={inv.id} className="tp-drawer__row">
                  <button onClick={() => onPick(owner.id, part?.id)} style={{ '--c': inv.invader.color }}><i /><span>▶ {inv.name}</span><em>{fmtYear(inv.year)}</em></button>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default function TimelinePage() {
  const [params, setParams] = useSearchParams()
  const entry = BY_ID[params.get('e')] || BY_ID.maurya
  const part = entry.parts?.find((p) => p.id === params.get('p')) || null
  const mode = params.get('v') === 'tl' ? 'tl' : 'study'
  const [view, setView] = useState(() => [yearToU(-700), yearToU(700)])
  const [stage, setStage] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const scroller = useRef(null)

  const go = (e, p, v = mode) => {
    const next = new URLSearchParams()
    next.set('e', e)
    if (p) next.set('p', p)
    if (v === 'tl') next.set('v', 'tl')
    setParams(next)
  }
  const select = (e, p) => go(e, p)

  // keep the selection in view on the timeline; start study pages at the top
  useEffect(() => {
    const a = yearToU(part?.start ?? entry.start), b = yearToU(part?.end ?? entry.end)
    if (entry.lane !== 'theme') setView(([v0, v1]) => (a >= v0 && b <= v1 ? [v0, v1] : (() => {
      const span = Math.max(v1 - v0, (b - a) * 1.6)
      const c = (a + b) / 2
      const n0 = Math.min(Math.max(c - span / 2, 0), 1 - Math.min(span, 1))
      return [n0, n0 + Math.min(span, 1)]
    })()))
    if (mode === 'study') scroller.current?.scrollTo({ top: 0 })
  }, [entry.id, part?.id, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (ev) => { if (ev.key === 'Escape') { setStage(false); setDrawer(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const invId = part?.invasion || entry.invasion
  const inv = invId ? INVASIONS[invId] : null
  const mapSpec = part?.map || entry.map
  const dimsHere = DIMS.filter((d) => part?.dims?.[d.id] || entry.dims?.[d.id])
  const related = useMemo(() => linksFor(entry.id).sort((a, b) => a.y - b.y), [entry.id])
  if (related.length) dimsHere.push({ id: 'links', label: 'Interactions' })
  const span = [part?.start ?? entry.start, part?.end ?? entry.end]
  const contemp = useMemo(() => (entry.lane === 'theme' ? [] : contemporaries(entry.id, span[0], span[1])), [entry.id, span[0], span[1]]) // eslint-disable-line react-hooks/exhaustive-deps

  const idx = ORDER.findIndex((e) => e.id === entry.id)
  const prev = ORDER[idx - 1], next = ORDER[idx + 1]

  const jump = (id) => document.getElementById(`dim-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const otherEnd = (l) => {
    const mine = new Set(TRACKS.filter((t) => t.entry === entry.id).map((t) => t.id))
    return TRACK_BY_ID[mine.has(l.from) ? l.to : l.from]
  }

  return (
    <div className="tp">
      <header className="tp-bar">
        <div className="tp-seg" role="tablist">
          <button role="tab" aria-selected={mode === 'study'} className={mode === 'study' ? 'is-on' : ''} onClick={() => go(entry.id, part?.id, 'study')}>📖 Study</button>
          <button role="tab" aria-selected={mode === 'tl'} className={mode === 'tl' ? 'is-on' : ''} onClick={() => go(entry.id, part?.id, 'tl')}>🕰 Timeline</button>
        </div>
        <button className="tp-bar__contents" onClick={() => setDrawer(true)}>☰ Contents</button>
        <div className="tp-bar__where" style={{ '--c': entry.color }}>
          <i /><b>{entry.short || entry.name}</b>{part && <span>› {part.name}</span>}
          <em>{fmtRange(span[0], span[1])}</em>
        </div>
        <div className="tp-bar__nav">
          <button disabled={!prev} onClick={() => prev && go(prev.id)} title={prev ? `Previous: ${prev.name}` : ''}>‹ {prev ? (prev.short || prev.name) : ''}</button>
          <button disabled={!next} onClick={() => next && go(next.id)} title={next ? `Next: ${next.name}` : ''}>{next ? (next.short || next.name) : ''} ›</button>
        </div>
      </header>

      {mode === 'tl' ? (
        <div className="tp-tl">
          <TimelineBar tracks={TRACKS} links={LINKS} selected={{ entry: entry.id, part: part?.id }} onSelect={select} view={view} setView={setView} />
          <div className="tp-peek" style={{ '--c': entry.color }}>
            <div>
              <p className="tp-eyebrow">{ERAS[entry.era]} · {fmtRange(span[0], span[1])}</p>
              <h2>{entry.name}{part && <span> › {part.name}</span>}</h2>
              <p className="tp-peek__sum">{part?.summary || entry.summary}</p>
            </div>
            <button className="tp-primary" onClick={() => go(entry.id, part?.id, 'study')}>Read full notes →</button>
          </div>
        </div>
      ) : (
        <div className="tp-study" ref={scroller}>
          <article className="tp-read">
            <header className="tp-head" style={{ '--c': entry.color }}>
              <p className="tp-eyebrow">{ERAS[entry.era]}{entry.lane === 'theme' ? ' · Theme' : ''} · {fmtRange(entry.start, entry.end)}</p>
              <h1>{entry.name}</h1>
              {(entry.capital || entry.founder) && (
                <div className="tp-facts">
                  {entry.founder && <span><b>Founder</b>{entry.founder}</span>}
                  {entry.capital && entry.capital !== '—' && <span><b>Capital</b>{entry.capital}</span>}
                </div>
              )}
              {entry.ncert?.length > 0 && <div className="tp-ncert">{entry.ncert.map((n) => <span key={n}>NCERT {NCERT[n]}</span>)}</div>}
              <p className="tp-summary">{entry.summary}</p>
              {entry.parts?.length > 0 && (
                <div className="tp-parts">
                  <button className={!part ? 'is-on' : ''} onClick={() => select(entry.id)}>Overview</button>
                  {entry.parts.map((p) => (
                    <button key={p.id} className={part?.id === p.id ? 'is-on' : ''} onClick={() => select(entry.id, p.id)}>
                      {p.name}<em>{fmtRange(p.start, p.end)}</em>
                    </button>
                  ))}
                </div>
              )}
            </header>

            {part && (
              <section className="tp-part" style={{ '--c': entry.color }}>
                <p className="tp-eyebrow">{fmtRange(part.start, part.end)}</p>
                <h2>{part.title || part.name}</h2>
                {part.summary && <p className="tp-summary">{part.summary}</p>}
              </section>
            )}

            {contemp.length > 0 && (
              <details className="tp-contemp" open={!!part}>
                <summary>Ruling at the same time <em>{fmtRange(span[0], span[1])}</em></summary>
                <div className="tp-contemp__grid">
                  {contemp.map(([lane, rows]) => (
                    <div key={lane}>
                      <h5>{LANE_LABEL[lane]}</h5>
                      {rows.map(({ t, kings, mid }) => (
                        <button key={t.id} style={{ '--c': t.color }} onClick={() => select(t.entry, kings.length ? partAt(BY_ID[t.entry], mid) : undefined)}>
                          <i /><span>{t.name}</span>{kings.length > 0 && <em>{kings.slice(0, 3).join(', ')}{kings.length > 3 ? '…' : ''}</em>}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            )}

            <nav className="tp-dims">
              {dimsHere.map((d) => <button key={d.id} onClick={() => jump(d.id)}>{d.label}</button>)}
            </nav>

            {DIMS.map((d) => {
              const pd = part?.dims?.[d.id], ed = entry.dims?.[d.id]
              if (!pd && !ed) return null
              return (
                <section key={d.id} id={`dim-${d.id}`} className="tp-sec">
                  <h3>{d.label}</h3>
                  {pd && (d.id === 'terms' ? <Terms terms={pd} /> : (
                    <div className="tp-sub"><p className="tp-subhead">{part.name}</p><Points block={pd} /></div>
                  ))}
                  {ed && (d.id === 'terms' ? <Terms terms={ed} /> : (
                    <div className="tp-sub">{pd && <p className="tp-subhead">{entry.short || entry.name}: the whole period</p>}<Points block={ed} /></div>
                  ))}
                </section>
              )
            })}

            {related.length > 0 && (
              <section id="dim-links" className="tp-sec">
                <h3>Interactions with other kingdoms</h3>
                <ul className="tp-links">
                  {related.map((l, i) => {
                    const o = otherEnd(l), T = TYPE[l.type]
                    return (
                      <li key={i} style={{ '--c': T.color }}>
                        <span className="tp-linktype">{T.icon} {T.label}</span>
                        <span className="tp-linkyear">{fmtYear(l.y)}</span>
                        <span className="tp-linktext">{l.label}</span>
                        {o && !o.ext && o.entry !== entry.id ? <button onClick={() => select(o.entry, o.part)}>{o.name} →</button> : <span />}
                      </li>
                    )
                  })}
                </ul>
                <button className="tp-ghost" onClick={() => go(entry.id, part?.id, 'tl')}>See these as arrows on the timeline →</button>
              </section>
            )}

            <footer className="tp-pager">
              {prev ? <button onClick={() => go(prev.id)}><em>Previous</em>{prev.name}</button> : <span />}
              {next ? <button onClick={() => go(next.id)}><em>Next</em>{next.name}</button> : <span />}
            </footer>
          </article>

          <aside className="tp-aside">
            <div className="tp-mapcard">
              <HistoryMap map={mapSpec} color={entry.color} route={inv?.route} routeColor={inv?.invader.color} />
              {inv && (
                <button className="tp-watch" onClick={() => setStage(true)}>
                  <span>▶</span><div><b>Watch in 3D</b><em>{inv.name}</em></div>
                </button>
              )}
            </div>
            {mapSpec?.places?.length > 0 && (
              <div className="tp__card">
                <h3>Key places</h3>
                <ul className="tp__places">
                  {mapSpec.places.map(([n, , , k]) => <li key={n}><i className={`k-${k || 'city'}`} />{n}</li>)}
                </ul>
              </div>
            )}
          </aside>
        </div>
      )}

      {stage && inv && (
        <div className="tp-modal" onClick={() => setStage(false)}>
          <div className="tp-modal__box" onClick={(ev) => ev.stopPropagation()}>
            <InvasionStage key={inv.id} spec={inv} />
            <button className="tp-modal__x" onClick={() => setStage(false)} aria-label="Close">✕</button>
          </div>
        </div>
      )}

      {drawer && <Contents current={entry.id} onClose={() => setDrawer(false)} onPick={(e, p) => { setDrawer(false); go(e, p) }} />}
    </div>
  )
}
