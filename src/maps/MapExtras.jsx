import { useEffect, useState } from 'react'

// Floating controls for two Atlas layers: the year slider of "Kingdoms through time" (India map)
// and the grouping picker of "Groupings" (world map).

export const YEAR_MIN = -2600
export const YEAR_MAX = 1800
const STOPS = [
  [-2000, 'Harappan'], [-500, 'Mahajanapadas'], [-250, 'Ashoka'], [150, 'Kushanas'], [400, 'Guptas'], [640, 'Harsha'],
  [800, 'Tripartite struggle'], [1030, 'Cholas'], [1320, 'Sultanate'], [1520, 'Vijayanagara'], [1600, 'Akbar'], [1700, 'Aurangzeb'], [1760, 'Marathas'],
]
export const fmtYear = (y) => (y < 0 ? `${-y} BCE` : `${y} CE`)

export function YearSlider({ year, setYear, kingdoms, onFocus }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return undefined
    const t = setInterval(() => setYear((y) => {
      if (y >= YEAR_MAX) { setPlaying(false); return y }
      return Math.min(YEAR_MAX, y + (y < 0 ? 25 : 15))
    }), 260)
    return () => clearInterval(t)
  }, [playing, setYear])
  // the kingdoms standing in this year, once each (a kingdom can have several shapes)
  const now = []
  const seen = new Set()
  for (const f of kingdoms || []) {
    const p = f.properties
    if (p.from > year || p.to < year || p.type.startsWith('Sphere') || seen.has(p.type)) continue
    seen.add(p.type)
    now.push(p)
  }
  return (
    <section className="mx mx--year" aria-label="Year slider for kingdoms">
      <div className="mx__head">
        <button type="button" className="mx__play" onClick={() => { if (year >= YEAR_MAX) setYear(YEAR_MIN); setPlaying((v) => !v) }}
          aria-label={playing ? 'Pause' : 'Play through time'} title={playing ? 'Pause' : 'Play through time'}>{playing ? '❚❚' : '▶'}</button>
        <strong className="mx__year">{fmtYear(year)}</strong>
        <span className="mx__sub">{now.length ? `${now.length} kingdom${now.length > 1 ? 's' : ''} on the map` : 'No mapped kingdom in this year'}</span>
      </div>
      <input type="range" className="mx__range" min={YEAR_MIN} max={YEAR_MAX} step={5} value={year}
        aria-label="Year" aria-valuetext={fmtYear(year)} onChange={(e) => { setPlaying(false); setYear(Number(e.target.value)) }} />
      <div className="mx__stops">
        {STOPS.map(([y, label]) => (
          <button key={y} type="button" className={Math.abs(year - y) < 10 ? 'is-on' : ''} onClick={() => { setPlaying(false); setYear(y) }}>{label}</button>
        ))}
      </div>
      {now.length > 0 && (
        <div className="mx__chips">
          {now.map((p) => (
            <button key={p.type} type="button" className="mx__chip" style={{ '--c': p.col }} onClick={() => onFocus(p.type)} title={`${p.type}: ${p.years}. Zoom to it`}>
              <i />{p.type}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export function GroupPicker({ info, sel, setSel }) {
  const [open, setOpen] = useState(false)
  if (!info) return <section className="mx mx--group"><span className="mx__sub">Loading groupings…</span></section>
  const list = info.groups
  const i = Math.max(0, list.findIndex((g) => g.id === sel))
  const g = list[i]
  const step = (d) => { setSel(list[(i + d + list.length) % list.length].id); setOpen(false) }
  return (
    <section className="mx mx--group" aria-label="International groupings">
      <div className="mx__head">
        <button type="button" className="mx__play" onClick={() => step(-1)} aria-label="Previous grouping">‹</button>
        <select className="mx__select" value={g.id} onChange={(e) => { setSel(e.target.value); setOpen(false) }} aria-label="Grouping">
          {info.kinds.map((k) => (
            <optgroup key={k} label={k}>
              {list.filter((x) => x.kind === k).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </optgroup>
          ))}
        </select>
        <button type="button" className="mx__play" onClick={() => step(1)} aria-label="Next grouping">›</button>
      </div>
      <h3 className="mx__title"><i style={{ background: g.color }} />{g.full}</h3>
      <dl className="mx__facts">
        <div><dt>Since</dt><dd>{g.since}</dd></div>
        <div><dt>Members</dt><dd>{g.count}</dd></div>
        <div><dt>HQ</dt><dd>{g.hq}</dd></div>
        <div className="mx__india"><dt>India</dt><dd>{g.india}</dd></div>
      </dl>
      <p className="mx__desc">{g.desc}</p>
      <button type="button" className="mx__more" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Hide members' : `Show all ${g.count} members`}
      </button>
      {open && <p className="mx__members">{[...g.names].sort().join(' · ')}</p>}
    </section>
  )
}
