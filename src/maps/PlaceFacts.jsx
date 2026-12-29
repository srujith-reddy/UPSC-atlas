// What a place's card says about it, the same on the flat map and in 3D. children: rows of the page's own, below
const FIELDS = [
  ['desc', 'About'], ['bodies', 'Headquartered here'], ['capital', 'Capital'], ['type', 'Type'], ['waterway', 'Waterway'], ['crop', 'Crop'], ['mineral', 'Mineral'], ['season', 'Season'], ['grows', 'Grows best in'], ['major_states', 'Major producing states (not ranked)'], ['site', 'Part of'], ['category', 'Category'], ['year', 'Year'], ['status', 'Status'],
  ['notified_km2', 'Notified area'], ['size_rank', 'Rank by area'],
  ['rises', 'Rises at'], ['tributary_of', 'Tributary of'], ['mouth', 'Ends in'], ['flows_through', 'Flows through'],
  ['capacity_mw', 'Capacity (MW)'], ['units', 'Units (MW)'], ['operator', 'Operator'], ['route', 'Route'], ['length_km', 'Length (km)'],
  ['states', 'States'], ['activity', 'Activity'], ['sci', 'Scientific name'], ['iucn', 'IUCN status'], ['protection', 'Legal protection'],
  ['habitat', 'Protected in'], ['protected_area', 'Placed in'], ['origin', 'Associated with'], ['form', 'Form'], ['unesco', 'UNESCO'], ['gi', 'GI tag'], ['state', 'State / UT'], ['region', 'Region'], ['range', 'Range'], ['river', 'River'], ['rivers', 'Rivers meeting'],
  ['system', 'River system'], ['kind', 'Kind'], ['country', 'Country'], ['continent', 'Continent'],
  ['subregion', 'Sub-region'], ['ele_m', 'Elevation (m)'], ['ele', 'Elevation (m)'],
  ['connects', 'Connects'], ['separates', 'Separates'], ['neighbours', 'Bordering countries'], ['waters', 'Coastline on'],
  ['coast_countries', 'Bordering countries'], ['adjoining', 'Adjoining water bodies'], ['lat', 'Latitude'], ['lon', 'Longitude'], ['crosses', 'Passes through'],
  ['pas', 'Protected areas inside'], ['districts', 'Districts'], ['adjacent', 'Adjoining reserves'], ['notified', 'Notified'],
  ['height_m', 'Height (m)'], ['district', 'District'], ['marker', 'Marker'], ['source', 'Source'],
  ['ramsar_id', 'Ramsar site no.'], ['mab', 'UNESCO MAB network'], ['note', 'Note'],
  ['ele_high_m', 'Highest elevation (m)'], ['parent', 'Part of'],
  ['years', 'Ruled'], ['company', 'Company'], ['edict', 'Edict group'],
]

export default function PlaceFacts({ p, children }) {
  return (
    <dl>
      {FIELDS.map(([k, label]) => {
        let v = p[k]
        if (v === undefined || v === null || v === '' || (k === 'type' && !p.role)) return null
        if (k === 'mab') v = v === true || v === 'true' ? 'Yes' : 'No'
        if (k === 'gi') v = v ? 'Geographical Indication registered' : null
        if (k === 'capacity_mw' || k === 'length_km') v = Number(v) ? Number(v).toLocaleString('en-IN') : null
        if (v === null) return null
        if (k === 'notified_km2') {
          if (!Number(v)) return null
          v = `${Number(v).toLocaleString('en-IN', { maximumFractionDigits: 2 })} km²`
        }
        // several bodies in one city: one line each, "Name — note"
        if (k === 'bodies') {
          return (<div key={k} className="info__wide"><dt>{label}</dt><dd><ul className="info__list">
            {String(v).split('\n').map((line) => { const [n, ...rest] = line.split(' — '); return <li key={n}><b>{n}</b>{rest.length ? ` — ${rest.join(' — ')}` : ''}</li> })}
          </ul></dd></div>)
        }
        return (<div key={k} className={k === 'desc' ? 'info__about' : undefined}><dt>{label}</dt><dd>{String(v)}</dd></div>)
      })}
      {children}
    </dl>
  )
}
