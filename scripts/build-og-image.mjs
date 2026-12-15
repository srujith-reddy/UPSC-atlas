// Draws public/og.png, the 1200x630 picture shown when a UPSCAtlas link is shared
// (WhatsApp, Telegram, X, LinkedIn...). Run once after changing it:
//   node scripts/build-og-image.mjs
// Uses Windows' Segoe UI; on another OS point FONT_DIR at any bold/regular sans.

import fs from 'node:fs'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'

const FONT_DIR = process.env.FONT_DIR || 'C:/Windows/Fonts'
GlobalFonts.registerFromPath(`${FONT_DIR}/segoeuib.ttf`, 'OgBold')
GlobalFonts.registerFromPath(`${FONT_DIR}/seguisb.ttf`, 'OgSemi')
GlobalFonts.registerFromPath(`${FONT_DIR}/segoeui.ttf`, 'OgRegular')

const W = 1200, H = 630
const c = createCanvas(W, H)
const g = c.getContext('2d')

// background
g.fillStyle = '#07090d'; g.fillRect(0, 0, W, H)
const glow = g.createRadialGradient(980, 120, 20, 980, 120, 620)
glow.addColorStop(0, 'rgba(16,185,129,0.28)'); glow.addColorStop(1, 'rgba(16,185,129,0)')
g.fillStyle = glow; g.fillRect(0, 0, W, H)

// faint map-grid rings, echoing the site's art
g.strokeStyle = 'rgba(148,163,184,0.10)'; g.lineWidth = 2
for (let r = 90; r < 560; r += 80) { g.beginPath(); g.arc(1010, 300, r, 0, Math.PI * 2); g.stroke() }
g.fillStyle = 'rgba(148,163,184,0.16)'
for (let x = 640; x < W; x += 28) for (let y = 30; y < H; y += 28) if (Math.hypot(x - 1010, y - 300) < 300) { g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill() }

// logo
const lx = 80, ly = 78, s = 76
g.fillStyle = '#10b981'
g.beginPath(); g.roundRect(lx, ly, s, s, 19); g.fill()
g.fillStyle = '#07090d'
g.beginPath(); g.moveTo(lx + s * 0.28, ly + s * 0.69); g.lineTo(lx + s * 0.5, ly + s * 0.25); g.lineTo(lx + s * 0.72, ly + s * 0.69); g.closePath(); g.fill()
g.fillStyle = '#e6edf3'; g.font = '44px OgBold'; g.textBaseline = 'middle'
g.fillText('UPSCAtlas', lx + s + 24, ly + s / 2 + 2)

// headline
g.textBaseline = 'alphabetic'
g.fillStyle = '#f8fafc'; g.font = '78px OgBold'
g.fillText('Prepare smart.', 80, 300)
g.fillStyle = '#10b981'
g.fillText('Map it all.', 80, 392)

// tagline
g.fillStyle = '#94a3b8'; g.font = '30px OgRegular'
g.fillText('Free UPSC Prelims preparation', 82, 452)

// feature chips
const chips = ['PYQs 1991–2026', 'Tested tricks', 'India & World maps', 'Timelines', 'Active recall']
let x = 80; const y = 512
g.font = '23px OgSemi'
for (const t of chips) {
  const w = g.measureText(t).width + 36
  if (x + w > W - 60) break
  g.fillStyle = 'rgba(16,185,129,0.12)'; g.strokeStyle = 'rgba(16,185,129,0.45)'; g.lineWidth = 1.5
  g.beginPath(); g.roundRect(x, y, w, 46, 23); g.fill(); g.stroke()
  g.fillStyle = '#d1fae5'; g.fillText(t, x + 18, y + 31)
  x += w + 12
}

// url
g.fillStyle = '#64748b'; g.font = '24px OgSemi'; g.textAlign = 'right'
g.fillText('upscatlas.in', W - 70, 112)

fs.writeFileSync('public/og.png', c.toBuffer('image/png'))
console.log('wrote public/og.png')
