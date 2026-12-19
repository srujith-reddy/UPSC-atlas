import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import CompareTable, { CompareIcon, METRICS } from './CompareTable.jsx'

const cache = {}
function getJSON(path) {
  if (!cache[path]) cache[path] = fetch(path).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  return cache[path]
}

const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('en-IN') : v)
const withRank = (value, rank) => (value === undefined || value === null || value === '' ? '' : rank ? `${value}  ·  rank ${rank}` : value)

// Opens the all-states table for a row's figure (see CompareTable.jsx)
const CompareCtx = createContext(null)

// rows: [label, value, metric?]; a row with a metric id gets the table icon
function Facts({ rows }) {
  const openCompare = useContext(CompareCtx)
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length))
  if (!shown.length) return null
  return (
    <dl className="sp-facts">
      {shown.map(([k, v, metric]) => (
        <div key={k} className={metric && openCompare ? 'has-cmp' : undefined}>
          <dt>{k}</dt><dd>{Array.isArray(v) ? v.join(', ') : fmt(v)}</dd>
          {metric && openCompare && <CompareIcon metric={metric} label={k} onOpen={openCompare} />}
        </div>
      ))}
    </dl>
  )
}

function List({ items, onPick, detail }) {
  if (!items?.length) return null
  return (
    <ul className="sp-list">
      {items.map((it) => (
        <li key={it.name}>
          <button onClick={() => onPick?.(it.name)} title="Show on map">
            <span>{it.name}</span>
            {detail && <em>{detail(it)}</em>}
            {(it.src === 'approx' || it.src === 'official-point') && <span className="flag" title="Location only">◌</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}

function Section({ title, count, children, open = false }) {
  const kids = (Array.isArray(children) ? children : [children]).filter(Boolean)
  if (!kids.length) return null
  return (
    <details className="sp-sec" open={open}>
      <summary>{title}{count ? <span className="sp-count">{count}</span> : null}</summary>
      <div className="sp-body">{kids}</div>
    </details>
  )
}

function Counts({ items }) {
  return (
    <div className="sp-counts">
      {items.filter(([, n]) => n !== undefined).map(([label, n]) => (
        <div key={label} className="sp-countbox"><strong>{n ?? 0}</strong><span>{label}</span></div>
      ))}
    </div>
  )
}

const cover = (km2, pct) => (km2 ? `${fmt(km2)} km²${pct !== undefined && pct !== null ? ` · ${pct}% of area` : ''}` : '')

// Curated layers listed per state (features tagged with the state in `st`, scripts/tag_states.py)
const EXTRA = ['species', 'dance_classical', 'dance_folk', 'paintings', 'martial_arts', 'theatre',
  'nuclear', 'hydro', 'thermal', 'solar', 'wind', 'ports_major', 'ports_minor', 'waterways', 'volcanoes',
  'coalfields', 'ores', 'minerals_other', 'oil_gas', 'crops_food', 'crops_cash', 'crops_plantation']

function useExtra(name) {
  const [ex, setEx] = useState(null)
  useEffect(() => {
    let live = true
    Promise.all(EXTRA.map((k) => getJSON(`/data/india/${k}.geojson`))).then((all) => {
      if (!live) return
      const out = {}
      EXTRA.forEach((k, i) => {
        out[k] = (all[i].features || []).map((f) => f.properties).filter((p) => (p.st || '').includes(`|${name}|`))
      })
      setEx(out)
    })
    return () => { live = false }
  }, [name])
  return ex || {}
}

export default function StatePanel({ name, onBack, onPick, onOpenState, backLabel = '← All India' }) {
  const [geo, setGeo] = useState(null)
  const [info, setInfo] = useState(null)
  const [allInfo, setAllInfo] = useState(null)
  // The all-states table for one figure replaces the profile in this box. It is kept in the
  // URL (?cmp=lok_sabha) so the browser's Back closes it; the profile stays mounted (hidden),
  // so open sections are kept, and its scroll and the page's scroll are restored on return.
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const compare = METRICS[params.get('cmp')] ? params.get('cmp') : null
  const scrollRef = useRef(null)
  const saved = useRef(null)
  const pushed = useRef(false)
  const openCompare = useCallback((metric) => {
    saved.current = { box: scrollRef.current?.scrollTop ?? 0, page: window.scrollY }
    pushed.current = true
    setParams((p) => { p.set('cmp', metric); return p })
  }, [setParams])
  const closeCompare = useCallback(() => {
    if (pushed.current) { pushed.current = false; navigate(-1) }
    else setParams((p) => { p.delete('cmp'); return p }, { replace: true })
  }, [navigate, setParams])
  useLayoutEffect(() => {
    if (compare || !saved.current) return
    if (scrollRef.current) scrollRef.current.scrollTop = saved.current.box
    window.scrollTo(0, saved.current.page)
    saved.current = null
  }, [compare])
  useEffect(() => { if (!compare) pushed.current = false }, [compare])
  // leaving this state (another state picked, or the box closed) drops the table from the URL
  const dropCmp = useCallback(() => {
    const p = new URLSearchParams(window.location.search)
    if (!p.has('cmp')) return
    p.delete('cmp')
    const q = p.toString()
    navigate({ pathname: window.location.pathname, search: q ? `?${q}` : '', hash: window.location.hash }, { replace: true })
  }, [navigate])
  useEffect(() => dropCmp, [dropCmp])
  // a state picked in the table opens its profile, not its table
  const pickFromTable = useCallback((n) => { pushed.current = false; dropCmp(); onOpenState?.(n) }, [dropCmp, onOpenState])
  const ex = useExtra(name)
  useEffect(() => {
    getJSON('/data/india/states_geo.json').then((d) => setGeo(d[name] || {}))
    getJSON('/data/india/states_info.json').then((d) => { setAllInfo(d); setInfo(d[name] || {}) })
  }, [name])
  if (!geo || !info) return <div className="sp"><p className="sp-empty">Loading…</p></div>
  const g = geo, s = info
  const km = (it) => (it.km_in_state ? `${it.km_in_state} km` : '')
  const area = (it) => (it.area_km2 ? `${Math.round(it.area_km2).toLocaleString('en-IN')} km²` : '')
  const ele = (it) => (it.ele_m ? `${Number(it.ele_m).toLocaleString('en-IN')} m` : '')
  const relief = (...k) => (g.relief || []).filter((r) => k.includes(r.kind))
  const n = (arr) => arr?.length ?? 0
  return (
    <CompareCtx.Provider value={openCompare}>
    {compare && <CompareTable metric={compare} all={allInfo} current={name} onBack={closeCompare} onPickState={onOpenState ? pickFromTable : null} />}
    <div className="sp" hidden={!!compare}>
      <div className="sp-head">
        {onBack && <button className="sp-back" onClick={onBack}>{backLabel}</button>}
        <p className="eyebrow sp-kind">{s.type || 'State / Union Territory'}{s.zone ? ` · ${s.zone} zone` : ''}</p>
        <h2>{name}</h2>
        {s.capital && <p className="sp-sub">Capital: {s.capital}</p>}
        <Counts items={[['National Parks', n(g.national_parks)], ['Tiger Reserves', n(g.tiger_reserves)],
          ['Wildlife Sanctuaries', s.wls_count], ['Ramsar sites', n(g.ramsar_sites)], ['Biosphere Reserves', n(g.biosphere_reserves)]]} />
      </div>
      <div className="sp-scroll" ref={scrollRef}>
        <Section title="Overview" open>
          <Facts rows={[
            ['Capital', s.capital], ['Largest city', s.largest_city], ['Formed', s.formed],
            ['Area', withRank(s.area_km2 ? `${fmt(s.area_km2)} km²` : '', s.area_rank), 'area'],
            ['Population (2011)', withRank(s.population ? fmt(s.population) : '', s.population_rank), 'population'],
            ['Density', withRank(s.density ? `${fmt(s.density)} /km²` : '', s.density_rank), 'density'],
            ['Districts', s.districts, 'districts'], ['Official language(s)', s.languages], ['Additional official', s.languages_additional],
          ]} />
        </Section>
        <Section title="Polity & Constitution">
          <Facts rows={[
            ['Legislative Assembly', s.assembly_seats ? `${s.assembly_seats} seats` : '', 'assembly'], ['Legislative Council', s.council],
            ['Lok Sabha seats', s.lok_sabha, 'lok_sabha'], ['Rajya Sabha seats', s.rajya_sabha, 'rajya_sabha'], ['High Court', s.high_court],
            ['Fifth Schedule (Scheduled Areas)', s.fifth_schedule], ['Sixth Schedule (tribal areas)', s.sixth_schedule],
          ]} />
        </Section>
        <Section title="Economy">
          <Facts rows={[
            ['GSDP 2025 (nominal)', withRank(s.gsdp_usd_bn ? `US$ ${fmt(s.gsdp_usd_bn)} bn` : '', s.gsdp_rank), 'gsdp'],
            ['Share of all-state GSDP', s.gsdp_share !== undefined ? `${s.gsdp_share}%` : '', 'gsdp_share'], ['Nominal growth', s.gsdp_growth, 'gsdp_growth'],
          ]} />
        </Section>
        <Section title="People">
          <Facts rows={[
            ['Literacy (Census 2011)', withRank(s.literacy ? `${s.literacy}%` : '', s.literacy_rank), 'literacy'],
            ['Fully literate (ULLAS)', s.fully_literate || (s.type ? 'Not yet declared' : '')],
            ['Sex ratio (2011)', s.sex_ratio ? `${s.sex_ratio} females / 1000 males` : '', 'sex_ratio'],
          ]} />
        </Section>
        <Section title="State symbols & culture">
          <Facts rows={[['Animal', s.animal], ['Bird', s.bird], ['Tree', s.tree], ['Flower', s.flower], ['State song', s.song],
            ['Classical dance', s.classical_dance]]} />
        </Section>
        <Section title="Protected flora & fauna" count={n(ex.species)}>
          {ex.species?.length ? <List items={ex.species} onPick={onPick}
            detail={(it) => [it.kind, it.iucn, (it.protection || '').match(/^Schedule [IV]+/)?.[0]].filter(Boolean).join(' · ')} /> : null}
        </Section>
        <Section title="Art & culture" count={n(ex.dance_classical) + n(ex.dance_folk) + n(ex.paintings) + n(ex.martial_arts) + n(ex.theatre)}>
          {[['Classical dance', ex.dance_classical], ['Folk dances', ex.dance_folk], ['Painting traditions', ex.paintings],
            ['Martial arts', ex.martial_arts], ['Theatre & puppetry', ex.theatre]].filter(([, l]) => l?.length).map(([t, l]) => (
            <div key={t} className="sp-sub-sec"><h4>{t}</h4><List items={l} onPick={onPick} detail={(it) => it.form || it.origin || ''} /></div>
          ))}
        </Section>
        <Section title="Minerals, ores & fuels" count={n(ex.coalfields) + n(ex.ores) + n(ex.minerals_other) + n(ex.oil_gas)}>
          {[['Coal & lignite', ex.coalfields], ['Metallic ores', ex.ores], ['Non-metallic & atomic minerals', ex.minerals_other], ['Oil & gas', ex.oil_gas]].filter(([, l]) => l?.length).map(([t, l]) => (
            <div key={t} className="sp-sub-sec"><h4>{t}</h4><List items={l} onPick={onPick} detail={(it) => [it.mineral, it.status].filter(Boolean).join(' · ')} /></div>
          ))}
        </Section>
        <Section title="Crop regions on the map" count={n(ex.crops_food) + n(ex.crops_cash) + n(ex.crops_plantation)}>
          {[['Food crops', ex.crops_food], ['Cash crops', ex.crops_cash], ['Plantation & horticulture', ex.crops_plantation]].filter(([, l]) => l?.length).map(([t, l]) => (
            <div key={t} className="sp-sub-sec"><h4>{t}</h4><List items={l} onPick={onPick} detail={(it) => it.season} /></div>
          ))}
        </Section>
        <Section title="Power plants" count={n(ex.nuclear) + n(ex.hydro) + n(ex.thermal) + n(ex.solar) + n(ex.wind)}>
          {[['Nuclear', ex.nuclear], ['Hydroelectric', ex.hydro], ['Thermal (coal)', ex.thermal], ['Solar', ex.solar], ['Wind', ex.wind]].filter(([, l]) => l?.length).map(([t, l]) => (
            <div key={t} className="sp-sub-sec"><h4>{t}</h4>
              <List items={l} onPick={onPick} detail={(it) => [it.capacity_mw ? `${fmt(it.capacity_mw)} MW` : '', it.status && it.status !== 'Operating' ? it.status : ''].filter(Boolean).join(' · ')} />
            </div>
          ))}
        </Section>
        <Section title="Ports & national waterways on the map" count={n(ex.ports_major) + n(ex.ports_minor) + n(ex.waterways)}>
          {[['Major ports', ex.ports_major], ['Non-major ports', ex.ports_minor], ['National Waterways', ex.waterways]].filter(([, l]) => l?.length).map(([t, l]) => (
            <div key={t} className="sp-sub-sec"><h4>{t}</h4><List items={l} onPick={onPick} detail={(it) => it.length_km ? `${fmt(it.length_km)} km` : (it.status || '')} /></div>
          ))}
        </Section>
        <Section title="Volcanoes" count={n(ex.volcanoes)}>{ex.volcanoes?.length ? <List items={ex.volcanoes} onPick={onPick} detail={(it) => it.activity} /> : null}</Section>
        <Section title="Borders, coast & ports">
          <Facts rows={[['Bordering states / UTs', g.neighbours], ['Bordering countries', g.countries],
            ['Coastline', withRank(s.coastline_km ? `${fmt(s.coastline_km)} km` : '', s.coastline_rank), 'coastline'],
            ['Major ports', s.ports_major], ['Other ports', s.ports_other]]} />
        </Section>
        <Section title="Forests & protected areas">
          {s.isfr ? (
            <>
              <Facts rows={[
                ['Forest cover', withRank(cover(s.isfr.forest_km2, s.isfr.forest_pct), s.isfr.forest_rank), 'forest'],
                ['Tree cover', withRank(cover(s.isfr.tree_km2, s.isfr.tree_pct), s.isfr.tree_rank), 'tree'],
                ['Forest + tree cover', withRank(cover(s.isfr.total_km2, s.isfr.total_pct), s.isfr.total_rank), 'forest_tree'],
                ['Mangrove cover', s.isfr.mangrove_km2 ? withRank(`${fmt(s.isfr.mangrove_km2)} km²`, s.isfr.mangrove_rank) : 'None recorded', 'mangrove'],
                ['Wildlife Sanctuaries', s.wls_count, 'wls']]} />
              <p className="sp-note">Percentages are of the {s.type === 'Union Territory' ? 'UT' : 'state'}&apos;s
                geographical area; forest and tree cover ranks are by that percentage, mangrove rank by area.
                {!s.isfr.geo_area_km2 && ' No separate geographical area is given for Jammu & Kashmir and Ladakh (only the unified 2,22,236 km²), so no percentage or rank is shown.'}</p>
            </>
          ) : (
            <Facts rows={[['Forest cover', withRank(s.forest_pct ? `${s.forest_pct}% of area` : '', s.forest_rank)],
              ['Wildlife Sanctuaries', s.wls_count, 'wls']]} />
          )}
        </Section>
        <Section title="Highest point">
          <Facts rows={[['Peak', s.highest_point], ['Elevation', s.highest_point_m ? `${fmt(s.highest_point_m)} m` : '', 'elevation']]} />
          {s.highest_point_note && <p className="sp-note">{s.highest_point_note}</p>}
        </Section>
        <Section title="Rivers" count={n(g.rivers)}><List items={g.rivers} onPick={onPick} detail={km} /></Section>
        <Section title="Lakes" count={n(g.lakes)}><List items={g.lakes} onPick={onPick} detail={area} /></Section>
        <Section title="Mountain ranges" count={n(g.ranges)}><List items={g.ranges} onPick={onPick} detail={ele} /></Section>
        <Section title="Hills & sub-ranges" count={n(g.hills) + relief('hills').length}>
          <List items={[...(g.hills || []), ...relief('hills')]} onPick={onPick} detail={ele} />
        </Section>
        <Section title="Plateaus, plains & deserts" count={relief('plateau', 'plain', 'desert').length}>
          <List items={relief('plateau', 'plain', 'desert')} onPick={onPick} />
        </Section>
        <Section title="Coasts" count={relief('coast').length}><List items={relief('coast')} onPick={onPick} /></Section>
        <Section title="Peaks" count={n(g.peaks)}><List items={g.peaks} onPick={onPick} detail={ele} /></Section>
        <Section title="Mountain passes" count={n(g.passes)}><List items={g.passes} onPick={onPick} /></Section>
        <Section title="Glaciers" count={n(g.glaciers)}><List items={g.glaciers} onPick={onPick} detail={area} /></Section>
        <Section title="National Parks" count={n(g.national_parks)}><List items={g.national_parks} onPick={onPick} detail={area} /></Section>
        <Section title="Tiger Reserves" count={n(g.tiger_reserves)}><List items={g.tiger_reserves} onPick={onPick} detail={area} /></Section>
        <Section title="Biosphere Reserves" count={n(g.biosphere_reserves)}><List items={g.biosphere_reserves} onPick={onPick} /></Section>
        <Section title="Ramsar sites" count={n(g.ramsar_sites)}><List items={g.ramsar_sites} onPick={onPick} detail={area} /></Section>
        <Section title="Dams & barrages" count={n(g.dams)}><List items={g.dams} onPick={onPick} detail={(it) => it.river || ''} /></Section>
        <Section title="Confluences (prayag / sangam)" count={n(g.confluences)}>
          <List items={g.confluences} onPick={onPick} detail={(it) => it.rivers || ''} />
        </Section>
        <Section title="UNESCO World Heritage Sites" count={n(s.whs)}>
          {s.whs?.length ? <ul className="sp-list sp-list--plain">{s.whs.map((w) => <li key={w}>{w}</li>)}</ul> : null}
        </Section>
      </div>
    </div>
    </CompareCtx.Provider>
  )
}
