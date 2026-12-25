// The photo scans of rock that every scene of the chapter paints with. They are read once and shared.
const made = new WeakMap()
export const pixels = (img, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data }
export function stones({ THREE, renderer, texture, small }) {
  if (!made.has(renderer)) {
    const S = small ? 512 : 1024, pile = (img) => Object.assign(new THREE.DataArrayTexture(new Uint8Array(pixels(img, S, S * 8).buffer), S, S, 8), { format: THREE.RGBAFormat, colorSpace: THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: small ? 2 : 6, needsUpdate: true })
    made.set(renderer, Promise.all(['scans', 'bumps'].map((n) => texture(`/geo/plates/${n}.webp`))).then(([a, b]) => ({ rock: pile(a.image), bump: pile(b.image) })))
  }
  return made.get(renderer)
}
