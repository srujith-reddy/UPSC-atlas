// Convert Overpass JSON (out geom) into GeoJSON, assembling multipolygons and route relations.
import fs from 'node:fs'
import osmtogeojson from 'osmtogeojson'
const [, , input, output] = process.argv
const osm = JSON.parse(fs.readFileSync(input, 'utf8'))
const gj = osmtogeojson(osm, { flatProperties: true })
fs.writeFileSync(output, JSON.stringify(gj))
console.log(`${input} -> ${output}: ${gj.features.length} features`)
