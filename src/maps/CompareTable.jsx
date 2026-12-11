import { useEffect, useMemo, useRef, useState } from 'react'

const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('en-IN') : v)
const has = (v) => v !== undefined && v !== null && v !== ''
const num = (v) => (typeof v === 'number' ? v : has(v) ? (Number.isFinite(parseFloat(v)) ? parseFloat(v) : null) : null)

// Every numeric or ranked row of the state profile. `get` reads one state's entry from
// states_info.json and returns { value: number for sorting, text: what to show, rank?, sub? }.
// Only values already in the data are used; a missing value shows as "—" and sorts last.
const simple = (key, unit = '', rankKey) => (s) => {
  const v = num(s[key])
  return { value: v, text: v === null ? '' : `${fmt(v)}${unit}`, rank: rankKey ? s[rankKey] : undefined }
}
const isfr = (key, rankKey) => (s) => {
  const f = s.isfr || {}
  const pct = num(f[`${key}_pct`])
  const km = num(f[`${key}_km2`])
  const text = km === null ? '' : `${fmt(km)} km²${pct !== null ? ` · ${pct}%` : ''}`
  return { value: pct, text, rank: f[rankKey] }
}

export const METRICS = {
  area: { label: 'Area', get: simple('area_km2', ' km²', 'area_rank') },
  population: { label: 'Population (2011)', get: simple('population', '', 'population_rank') },
  density: { label: 'Population density', get: simple('density', ' /km²', 'density_rank') },
  districts: { label: 'Districts', get: simple('districts') },
  assembly: { label: 'Legislative Assembly seats', get: simple('assembly_seats'), note: 'Union Territories without a legislature have no Assembly.' },
  lok_sabha: { label: 'Lok Sabha seats', get: simple('lok_sabha') },
  rajya_sabha: { label: 'Rajya Sabha seats', get: simple('rajya_sabha') },
  gsdp: { label: 'GSDP 2025 (nominal)', get: (s) => { const v = num(s.gsdp_usd_bn); return { value: v, text: v === null ? '' : `US$ ${fmt(v)} bn`, rank: s.gsdp_rank } } },
  gsdp_share: { label: 'Share of all-state GSDP', get: simple('gsdp_share', '%') },
  gsdp_growth: { label: 'Nominal GSDP growth', get: (s) => ({ value: num(s.gsdp_growth), text: has(s.gsdp_growth) ? String(s.gsdp_growth) : '' }) },
  literacy: { label: 'Literacy (Census 2011)', get: simple('literacy', '%', 'literacy_rank') },
  sex_ratio: { label: 'Sex ratio (2011)', get: simple('sex_ratio'), unit: 'females per 1000 males' },
  coastline: { label: 'Coastline', get: simple('coastline_km', ' km', 'coastline_rank'), note: 'Only coastal states and UTs have a coastline.' },
  forest: { label: 'Forest cover', get: isfr('forest', 'forest_rank'), note: 'Sorted and ranked by % of geographical area. Jammu & Kashmir and Ladakh have no separate area, so no % is given.' },
  tree: { label: 'Tree cover', get: isfr('tree', 'tree_rank'), note: 'Sorted and ranked by % of geographical area. Jammu & Kashmir and Ladakh have no separate area, so no % is given.' },
  forest_tree: { label: 'Forest + tree cover', get: isfr('total', 'total_rank'), note: 'Sorted and ranked by % of geographical area. Jammu & Kashmir and Ladakh have no separate area, so no % is given.' },
  mangrove: { label: 'Mangrove cover', get: (s) => { const f = s.isfr || {}; const v = num(f.mangrove_km2); return { value: v, text: v === null ? '' : `${fmt(v)} km²`, rank: f.mangrove_rank } }, note: '"—" means no mangrove cover is recorded.' },
  wls: { label: 'Wildlife Sanctuaries', get: simple('wls_count') },
  elevation: { label: 'Highest point (elevation)', get: (s) => { const v = num(s.highest_point_m); return { value: v, text: v === null ? '' : `${fmt(v)} m`, sub: s.highest_point } } },
}

const SORTS = [['desc', 'High → low'], ['asc', 'Low → high'], ['az', 'A → Z']]

export function CompareIcon({ metric, label, onOpen }) {
  return (
    <button type="button" className="sp-cmp" onClick={() => onOpen(metric)} title={`Compare ${label} across all states`} aria-label={`Compare ${label} across all states`}>
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
        <rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.75" />
        <path d="M1.75 6h12.5M1.75 9.75h12.5M6.25 6v7.75" />
      </svg>
    </button>
  )
}

// Shown inside the state profile box in place of the profile; Back returns to it.
export default function CompareTable({ metric, all, current, onBack, onPickState }) {
  const m = METRICS[metric]
  const [sort, setSort] = useState('desc')
  const backBtn = useRef(null)
  const curRow = useRef(null)

  const rows = useMemo(() => Object.entries(all || {}).map(([name, s]) => ({ name, ...m.get(s) })), [all, m])
  const sorted = useMemo(() => {
    const byName = (a, b) => a.name.localeCompare(b.name)
    if (sort === 'az') return [...rows].sort(byName)
    return [...rows].sort((a, b) => {
      if (a.value === null || b.value === null) return a.value === null ? (b.value === null ? byName(a, b) : 1) : -1
      return (sort === 'asc' ? a.value - b.value : b.value - a.value) || byName(a, b)
    })
  }, [rows, sort])
  const ranked = rows.some((r) => has(r.rank))
  const rankOf = rows.find((r) => has(r.rank))?.rank?.split(' of ')[1]
  const withData = rows.filter((r) => r.value !== null).length

  useEffect(() => { backBtn.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onBack() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])
  // keep the highlighted state in view within the table's own scroll
  useEffect(() => {
    const row = curRow.current, box = row?.closest('.cmp__scroll')
    if (row && box) box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2
  }, [sort])

  return (
    <div className="sp cmp" role="region" aria-labelledby="cmp-title">
      <div className="sp-head cmp__head">
        <button type="button" className="sp-back" ref={backBtn} onClick={onBack}>← Back to {current}</button>
        <p className="eyebrow sp-kind">All states &amp; UTs · {withData} of {rows.length} with data</p>
        <h2 id="cmp-title">{m.label}</h2>
        <div className="cmp__sorts" role="group" aria-label="Sort">
          {SORTS.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={sort === k} onClick={() => setSort(k)}>{t}</button>
          ))}
        </div>
      </div>
      <div className="cmp__scroll">
        <table className="cmp__table">
          <thead>
            <tr>
              <th scope="col">State / UT</th>
              <th scope="col" className="cmp__num">{m.unit ? `${m.label.split(' (')[0]} (${m.unit})` : 'Value'}</th>
              {ranked && <th scope="col" className="cmp__num">Rank{rankOf ? <span> of {rankOf}</span> : null}</th>}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => {
              const me = r.name === current
              return (
                <tr key={r.name} ref={me ? curRow : null} className={me ? 'is-current' : ''} aria-current={me ? 'true' : undefined}>
                  <th scope="row">
                    {onPickState && !me
                      ? <button type="button" onClick={() => onPickState(r.name)} title={`Open ${r.name}`}>{r.name}</button>
                      : <span>{r.name}</span>}
                    {r.sub ? <em>{r.sub}</em> : null}
                  </th>
                  <td className="cmp__num">{r.text || <span className="cmp__none" aria-label="No data">—</span>}</td>
                  {ranked && <td className="cmp__num cmp__rank">{has(r.rank) ? r.rank.split(' of ')[0] : '—'}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
        {m.note && <p className="cmp__note">{m.note}</p>}
      </div>
    </div>
  )
}
