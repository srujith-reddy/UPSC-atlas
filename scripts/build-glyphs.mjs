// Generate MapLibre glyph PBFs (SDF) for Inter, since no public glyph server hosts it.
// Mirrors MapLibre's own TinySDF parameters (24px, buffer 3, radius 8, cutoff 0.25).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import TinySDF from '@mapbox/tiny-sdf'
import Pbf from 'pbf'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const out = path.join(root, 'public', 'fonts')

const STACKS = [
  { name: 'Inter Regular', file: 'Inter-Regular.ttf' },
  { name: 'Inter Medium', file: 'Inter-Medium.ttf' },
  { name: 'Inter SemiBold', file: 'Inter-SemiBold.ttf' },
  { name: 'Inter Italic', file: 'Inter-Italic.ttf' },
  { name: 'Inter Medium Italic', file: 'Inter-MediumItalic.ttf' },
]
// Latin, Latin-1, Latin Ext A/B, IPA, Greek, Cyrillic, Latin Ext Additional, punctuation, symbols (₹, ×, →)
const RANGES = [0, 256, 512, 768, 1024, 1280, 7680, 7936, 8192, 8448, 8704, 9472, 9728]

class NodeSDF extends TinySDF {
  _createCanvas(size) { return createCanvas(size, size) }
}

function writeGlyph(g, pbf) {
  pbf.writeVarintField(1, g.id)
  if (g.bitmap) pbf.writeBytesField(2, g.bitmap)
  pbf.writeVarintField(3, g.width)
  pbf.writeVarintField(4, g.height)
  pbf.writeSVarintField(5, g.left)
  pbf.writeSVarintField(6, g.top)
  pbf.writeVarintField(7, g.advance)
}

for (const s of STACKS) {
  const alias = 'Glyph' + s.name.replace(/\s/g, '')
  GlobalFonts.registerFromPath(path.join(root, 'scripts', 'fonts', s.file), alias)
  const sdf = new NodeSDF({ fontSize: 24, buffer: 3, radius: 8, cutoff: 0.25, fontFamily: alias, fontWeight: 'normal' })
  const dir = path.join(out, s.name)
  fs.mkdirSync(dir, { recursive: true })
  for (const start of RANGES) {
    const end = start + 255
    const glyphs = []
    for (let id = start; id <= end; id++) {
      const ch = String.fromCodePoint(id)
      if (id < 32 || (id >= 127 && id < 160)) continue
      const g = sdf.draw(ch)
      glyphs.push({
        id,
        bitmap: g.glyphWidth && g.glyphHeight ? Buffer.from(g.data) : null,
        width: g.glyphWidth,
        height: g.glyphHeight,
        left: Math.round(g.glyphLeft),
        top: Math.round(g.glyphTop - 27.5), // same baseline offset MapLibre uses for its own TinySDF glyphs
        advance: Math.max(0, Math.round(g.glyphAdvance)),
      })
    }
    const pbf = new Pbf()
    pbf.writeMessage(1, (_, p) => {
      p.writeStringField(1, s.name)
      p.writeStringField(2, `${start}-${end}`)
      for (const g of glyphs) p.writeMessage(3, writeGlyph, g)
    }, null)
    fs.writeFileSync(path.join(dir, `${start}-${end}.pbf`), pbf.finish())
  }
  console.log(`${s.name}: ${RANGES.length} ranges`)
}
