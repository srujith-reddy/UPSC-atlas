// A big picture is unpacked by a helper beside the page, so that the film does not stop meanwhile. An old browser does it itself, in small parts
const HELP = `onmessage = async (e) => { const { id, src, w, h } = e.data; try {
  const b = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(b, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; postMessage({ id, d }, [d.buffer])
} catch (r) { postMessage({ id, bad: String(r) }) } }`
let helper, asked = 0
const waits = new Map(), start = () => {
  const w = new Worker(URL.createObjectURL(new Blob([HELP], { type: 'text/javascript' })))
  w.onmessage = (e) => { const f = waits.get(e.data.id); waits.delete(e.data.id); f?.(e.data) }
  w.onerror = () => { helper = null; for (const f of waits.values()) f({}); waits.clear() }
  return w
}
export async function unpack(img, w, h) {
  try {
    if (helper === undefined) helper = start()
    if (helper && img.src) { const r = await new Promise((ok) => { waits.set(++asked, ok); helper.postMessage({ id: asked, src: img.src, w, h }) }); if (r.d) return r.d }
  } catch { helper = null }
  const out = new Uint8ClampedArray(w * h * 4), dh = Math.ceil(h / 16), scale = img.height / h
  for (let y = 0; y < h; y += dh) {
    const k = Math.min(dh, h - y), c = document.createElement('canvas'); c.width = w; c.height = k; const x = c.getContext('2d', { willReadFrequently: true })
    x.drawImage(img, 0, y * scale, img.width, k * scale, 0, 0, w, k); out.set(x.getImageData(0, 0, w, k).data, y * w * 4); await new Promise((r) => setTimeout(r, 0))
  }
  return out
}
