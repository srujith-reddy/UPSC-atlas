import { useEffect, useState } from 'react'

const cache = {}
function getJSON(path) {
  if (!cache[path]) cache[path] = fetch(path).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))
  return cache[path]
}

const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('en-IN') : v)
const withRank = (value, rank) => (value === undefined || value === null || value === '' ? '' : rank ? `${value}  ·  rank ${rank}` : value)

function Facts({ rows }) {
  const shown = rows.filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length))
  if (!shown.length) return null
  return (
    <dl className="sp-facts">
      {shown.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd>{Array.isArray(v) ? v.join(', ') : fmt(v)}</dd></div>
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

export default function StatePanel({ name, onBack, onPick, backLabel = '← All India' }) {
  const [geo, setGeo] = useState(null)
  const [info, setInfo] = useState(null)
  useEffect(() => {
    getJSON('/data/india/states_geo.json').then((d) => setGeo(d[name] || {}))
    getJSON('/data/india/states_info.json').then((d) => setInfo(d[name] || {}))
  }, [name])
  if (!geo || !info) return <div className="sp"><p className="sp-empty">Loading…</p></div>
  const g = geo, s = info
  const km = (it) => (it.km_in_state ? `${it.km_in_state} km` : '')
  const area = (it) => (it.area_km2 ? `${Math.round(it.area_km2).toLocaleString('en-IN')} km²` : '')
  const ele = (it) => (it.ele_m ? `${Number(it.ele_m).toLocaleString('en-IN')} m` : '')
  const relief = (...k) => (g.relief || []).filter((r) => k.includes(r.kind))
  const n = (arr) => arr?.length ?? 0
  return (
    <div className="sp">
      <div className="sp-head">
        {onBack && <button className="sp-back" onClick={onBack}>{backLabel}</button>}
        <p className="eyebrow sp-kind">{s.type || 'State / Union Territory'}{s.zone ? ` · ${s.zone} zone` : ''}</p>
        <h2>{name}</h2>
        {s.capital && <p className="sp-sub">Capital: {s.capital}</p>}
        <Counts items={[['National Parks', n(g.national_parks)], ['Tiger Reserves', n(g.tiger_reserves)],
          ['Wildlife Sanctuaries', s.wls_count], ['Ramsar sites', n(g.ramsar_sites)], ['Biosphere Reserves', n(g.biosphere_reserves)]]} />
      </div>
      <div className="sp-scroll">
        <Section title="Overview" open>
          <Facts rows={[
            ['Capital', s.capital], ['Largest city', s.largest_city], ['Formed', s.formed],
            ['Area', withRank(s.area_km2 ? `${fmt(s.area_km2)} km²` : '', s.area_rank)],
            ['Population (2011)', withRank(s.population ? fmt(s.population) : '', s.population_rank)],
            ['Density', withRank(s.density ? `${fmt(s.density)} /km²` : '', s.density_rank)],
            ['Districts', s.districts], ['Official language(s)', s.languages], ['Additional official', s.languages_additional],
          ]} />
        </Section>
        <Section title="Polity & Constitution">
          <Facts rows={[
            ['Legislative Assembly', s.assembly_seats ? `${s.assembly_seats} seats` : ''], ['Legislative Council', s.council],
            ['Lok Sabha seats', s.lok_sabha], ['Rajya Sabha seats', s.rajya_sabha], ['High Court', s.high_court],
            ['Fifth Schedule (Scheduled Areas)', s.fifth_schedule], ['Sixth Schedule (tribal areas)', s.sixth_schedule],
          ]} />
        </Section>
        <Section title="Economy">
          <Facts rows={[
            ['GSDP 2025 (nominal)', withRank(s.gsdp_usd_bn ? `US$ ${fmt(s.gsdp_usd_bn)} bn` : '', s.gsdp_rank)],
            ['Share of all-state GSDP', s.gsdp_share !== undefined ? `${s.gsdp_share}%` : ''], ['Nominal growth', s.gsdp_growth],
          ]} />
        </Section>
        <Section title="People">
          <Facts rows={[
            ['Literacy (Census 2011)', withRank(s.literacy ? `${s.literacy}%` : '', s.literacy_rank)],
            ['Fully literate (ULLAS)', s.fully_literate || (s.type ? 'Not yet declared' : '')],
            ['Sex ratio (2011)', s.sex_ratio ? `${s.sex_ratio} females / 1000 males` : ''],
          ]} />
        </Section>
        <Section title="State symbols & culture">
          <Facts rows={[['Animal', s.animal], ['Bird', s.bird], ['Tree', s.tree], ['Flower', s.flower], ['State song', s.song],
            ['Classical dance', s.classical_dance]]} />
        </Section>
        <Section title="Borders, coast & ports">
          <Facts rows={[['Bordering states / UTs', g.neighbours], ['Bordering countries', g.countries],
            ['Coastline', withRank(s.coastline_km ? `${fmt(s.coastline_km)} km` : '', s.coastline_rank)],
            ['Major ports', s.ports_major], ['Other ports', s.ports_other]]} />
        </Section>
        <Section title="Forests & protected areas">
          {s.isfr ? (
            <>
              <Facts rows={[
                ['Forest cover', withRank(cover(s.isfr.forest_km2, s.isfr.forest_pct), s.isfr.forest_rank)],
                ['Tree cover', withRank(cover(s.isfr.tree_km2, s.isfr.tree_pct), s.isfr.tree_rank)],
                ['Forest + tree cover', withRank(cover(s.isfr.total_km2, s.isfr.total_pct), s.isfr.total_rank)],
                ['Mangrove cover', s.isfr.mangrove_km2 ? withRank(`${fmt(s.isfr.mangrove_km2)} km²`, s.isfr.mangrove_rank) : 'None recorded'],
                ['Wildlife Sanctuaries', s.wls_count]]} />
              <p className="sp-note">India State of Forest Report 2023 (FSI, released Dec 2024). Percentages are of the {s.type === 'Union Territory' ? 'UT' : 'state'}&apos;s
                geographical area; forest and tree cover ranks are by that percentage, mangrove rank by area.
                {!s.isfr.geo_area_km2 && ' ISFR gives no separate geographical area for Jammu & Kashmir and Ladakh (only the unified 2,22,236 km²), so no percentage or rank is shown.'}</p>
            </>
          ) : (
            <Facts rows={[['Forest cover (FSI 2021)', withRank(s.forest_pct ? `${s.forest_pct}% of area` : '', s.forest_rank)],
              ['Wildlife Sanctuaries', s.wls_count]]} />
          )}
        </Section>
        <Section title="Highest point">
          <Facts rows={[['Peak', s.highest_point], ['Elevation', s.highest_point_m ? `${fmt(s.highest_point_m)} m` : '']]} />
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
        <p className="sp-source">
          Sources: Wikipedia tables (statehood, area, population, legislature, high courts, symbols, GSDP 2025, sex ratio,
          sanctuaries, heritage sites); Survey of India (coastline, 2025); Forest Survey of India, ISFR 2023 (forest, tree and mangrove cover); Ministry of Ports
          (major ports); Constitution (Fifth/Sixth Schedule). ULLAS full-literacy list as reported in Nov 2026. Geography from
          this map&apos;s data. Ranks are across all 36 states/UTs with data.
        </p>
      </div>
    </div>
  )
}
