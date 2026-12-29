// Turns one elevation tile (terrarium PNG, 256 px) into what the scene needs: heights, the corner heights of the mesh, and
// a slope picture for the light. Runs in a worker (demWorker.js), or on the page where workers can't draw.
export const N = 64          // squares along one side of a tile's mesh
const S = 256

export async function loadDem(url, z, y, signal) {
  const r = await fetch(url, { signal })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  const bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S })
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(bmp, 0, 0)
  bmp.close?.()
  return build(ctx.getImageData(0, 0, S, S).data, z, y)
}

export function build(px, z, y) {
  const P = S + 2, h = new Float32Array(P * P), half = new Int16Array(S * S)
  let min = Infinity, max = -Infinity
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j * S + i) * 4
    const v = Math.max(0, px[k] * 256 + px[k + 1] + px[k + 2] / 256 - 32768) // the sea is level
    h[(j + 1) * P + i + 1] = v
    half[j * S + i] = Math.round(v * 2)
    if (v < min) min = v
    if (v > max) max = v
  }
  // one more pixel all round, carried on in a straight line, so that light and land meet the next tile smoothly
  for (let i = 1; i <= S; i++) {
    h[i] = 2 * h[P + i] - h[2 * P + i]
    h[(P - 1) * P + i] = 2 * h[(P - 2) * P + i] - h[(P - 3) * P + i]
  }
  for (let j = 0; j < P; j++) {
    h[j * P] = 2 * h[j * P + 1] - h[j * P + 2]
    h[j * P + P - 1] = 2 * h[j * P + P - 2] - h[j * P + P - 3]
  }
  // heights of the mesh, km: (N+1)² corners, then a skirt all round that hides hairline gaps between tiles
  const M = N + 1, step = S / N, verts = new Float32Array(M * M + 4 * M)
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const a = j * step * P + i * step
    verts[j * M + i] = Math.max(0, h[a] + h[a + 1] + h[a + P] + h[a + P + 1]) / 4000
  }
  const drop = 40075 / 2 ** z / 40
  for (let i = 0; i < M; i++) {
    verts[M * M + i] = verts[i] - drop
    verts[M * M + M + i] = verts[N * M + i] - drop
    verts[M * M + 2 * M + i] = verts[i * M] - drop
    verts[M * M + 3 * M + i] = verts[i * M + N] - drop
  }
  // slopes east and south, kept as signed square roots so that gentle plains keep their detail in 8 bits
  const slope = new Uint8Array(S * S * 2)
  const enc = (s) => { const q = Math.sqrt(Math.min(1, Math.abs(s) / 2.5)); return Math.round(127.5 + (s < 0 ? -q : q) * 127) }
  for (let j = 0; j < S; j++) {
    const lat = Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + (j + 0.5) / S)) / 2 ** z)))
    const m = (2 * 40075017 * Math.cos(lat)) / (S * 2 ** z)
    for (let i = 0; i < S; i++) {
      const a = (j + 1) * P + i + 1
      slope[(j * S + i) * 2] = enc((h[a + 1] - h[a - 1]) / m)
      slope[(j * S + i) * 2 + 1] = enc((h[a + P] - h[a - P]) / m)
    }
  }
  return { half, verts, slope, min, max }
}
