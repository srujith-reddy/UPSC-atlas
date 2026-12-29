import { loadDem } from './dem.js'

const running = new Map()
self.onmessage = async ({ data: { id, urls, z, y, stop } }) => {
  if (stop) { running.get(id)?.abort(); return }
  const c = new AbortController()
  running.set(id, c)
  try {
    const d = await loadDem(urls, z, y, c.signal)
    self.postMessage({ id, d }, [d.half.buffer, d.verts.buffer, d.slope.buffer])
  } catch (e) { self.postMessage({ id, error: String(e?.message || e) }) }
  running.delete(id)
}
