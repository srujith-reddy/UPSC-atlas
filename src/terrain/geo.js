// Places on the 3D terrain. The land is laid out on the web-mercator plane, like the 2D atlas: x runs east, z runs
// south, y is up, all in kilometres. Mercator stretches the land by sec(latitude), so heights are stretched the
// same way and every mountain keeps its true proportions.
export const C = 40075.017
export const lonToWx = (lon) => (lon + 180) / 360
export const latToWy = (lat) => (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2
export const wyToLat = (wy) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * wy))) * 180) / Math.PI
export const wxToLon = (wx) => wx * 360 - 180
export const OX = lonToWx(80), OY = latToWy(23)
export const toX = (lon) => (lonToWx(lon) - OX) * C
export const toZ = (lat) => (latToWy(lat) - OY) * C
export const xToWx = (x) => x / C + OX
export const zToWy = (z) => z / C + OY
export const stretch = (z) => Math.cosh(Math.PI * (1 - 2 * zToWy(z))) // sec(latitude)
// the land that is drawn: the satellite tiles cover this box (scripts/build-terrain-imagery.py)
export const BOX = { x0: toX(56.3), x1: toX(110), z0: toZ(45.9), z1: toZ(2.9) }
