// Turns one elevation tile (terrarium PNG, 256 px) into what the scene needs: heights, the corner heights of the mesh, and
// a slope picture for the light. Runs in a worker (demWorker.js), or on the page where workers can't draw.
export const N = 64          // squares along one side of a tile's mesh
const S = 256

// Asks for one file. `urls` are addresses of the same file on different hosts, or [address, fetch options]. When one is silent for a while the next is
// asked as well, and the first to arrive wins: a dead connection costs seconds, not the tile. Every request has an end.
const QUIET = 2500, LIMIT = 15000 // ms without anything arriving: ask elsewhere too; give this one up
export function fetchFile(urls, signal) {
  return new Promise((ok, no) => {
    const running = new Set()
    let asked = 0, quiet = 0, over = false
    const end = (done, value) => { if (over) return; over = true; clearTimeout(quiet); signal?.removeEventListener('abort', quit); for (const c of running) c.abort(); done(value) }
    const quit = () => end(no, new Error('stopped'))
    const listen = () => { clearTimeout(quiet); quiet = setTimeout(ask, QUIET) }
    async function ask() {
      if (over || asked >= urls.length) return
      const [url, how] = [].concat(urls[asked++]), stop = new AbortController()
      let late = 0
      const alive = () => { clearTimeout(late); late = setTimeout(() => stop.abort(), LIMIT) }
      running.add(stop); alive(); listen()
      try {
        const r = await fetch(url, { ...how, signal: stop.signal })
        if (!r.ok) throw new Error(`${r.status} ${url}`)
        const parts = [], body = r.body?.getReader()
        if (!body) return end(ok, await r.blob())
        for (;;) {
          const { done, value } = await body.read()
          if (done) break
          alive(); listen(); parts.push(value)
        }
        end(ok, new Blob(parts))
      } catch (e) {
        running.delete(stop)
        if (over) return
        if (asked < urls.length) ask()
        else if (!running.size) end(no, e)
      } finally { clearTimeout(late) }
    }
    if (signal?.aborted) return quit()
    signal?.addEventListener('abort', quit)
    ask()
  })
}

export async function loadDem(urls, z, y, signal) {
  const bmp = await createImageBitmap(await fetchFile(urls, signal), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S })
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(bmp, 0, 0)
  bmp.close?.()
  return build(ctx.getImageData(0, 0, S, S).data, z, y)
}

// The same file on our own site three times over: a browser keeps requests without cookies on a connection of their own,
// so when the first connection has died the second request does not wait on it.
// While upscatlas.in is still served by Vercel, the pictures come from the copy of the site on Cloudflare, where requests are
// free; the site's own file is asked for only when that one is slow or missing.
const FAR = import.meta.env.PROD && import.meta.env.VITE_HOST !== 'cloudflare' ? 'https://upsc-atlas.upsc-atlas.workers.dev' : ''
export const own = (url) => [...(FAR ? [[FAR + url, { credentials: 'omit' }]] : []), url, [`${url}?again`, { credentials: 'omit' }], [`${url}?more`, { credentials: 'omit' }]]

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
  // third and fourth: how far each spot stands above or below its surroundings, near (2 px) and wider (8 px), which
  // draws ridges and valley floors crisply
  const rise = [2, 8].map((r) => above(h, P, r))
  const slope = new Uint8Array(S * S * 4)
  const enc = (s) => { const q = Math.sqrt(Math.min(1, Math.abs(s) / 2.5)); return Math.round(127.5 + (s < 0 ? -q : q) * 127) }
  for (let j = 0; j < S; j++) {
    const lat = Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + (j + 0.5) / S)) / 2 ** z)))
    const m = (2 * 40075017 * Math.cos(lat)) / (S * 2 ** z)
    for (let i = 0; i < S; i++) {
      const a = (j + 1) * P + i + 1
      const k = (j * S + i) * 4
      slope[k] = enc((h[a + 1] - h[a - 1]) / m)
      slope[k + 1] = enc((h[a + P] - h[a - P]) / m)
      slope[k + 2] = 127.5 + 127 * Math.tanh((rise[0][j * S + i] / m) * 5)
      slope[k + 3] = 127.5 + 127 * Math.tanh((rise[1][j * S + i] / m) * 2)
    }
  }
  return { half, verts, slope, min, max }
}

// height above the mean of the square of 2r+1 pixels around each pixel. Past the tile's edge the land is carried on by
// turning it about the edge point, which keeps slopes going and leaves no seam.
function above(h, P, r) {
  const W = S + 2 * r, a = new Float32Array(W * W), t = new Float32Array(W * S), out = new Float32Array(S * S), n = 2 * r + 1
  const at = (i, j) => h[(j + 1) * P + i + 1]
  const turn = (f, i) => (i < 0 ? 2 * f(0) - f(-i) : i >= S ? 2 * f(S - 1) - f(2 * S - 2 - i) : f(i))
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) a[j * W + i] = turn((y) => turn((x) => at(x, y), i - r), j - r)
  for (let j = 0; j < W; j++) { let s = 0; for (let i = 0; i < n - 1; i++) s += a[j * W + i]; for (let i = 0; i < S; i++) { s += a[j * W + i + n - 1]; t[j * S + i] = s; s -= a[j * W + i] } }
  for (let i = 0; i < S; i++) { let s = 0; for (let j = 0; j < n - 1; j++) s += t[j * S + i]; for (let j = 0; j < S; j++) { s += t[(j + n - 1) * S + i]; out[j * S + i] = at(i, j) - s / (n * n); s -= t[j * S + i] } }
  return out
}
