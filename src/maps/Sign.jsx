// Small SVG versions of the map symbols (same shapes as the SDF icons in mapLayers.js), used in the layer list.
const FILL = {
  triangle: 'M16 4 L28 26 L4 26 Z',
  'tri-down': 'M4 6 L28 6 L16 28 Z',
  diamond: 'M16 3 L29 16 L16 29 L3 16 Z',
  square: 'M7 7 H25 V25 H7 Z',
  'sign-range': 'M2 26 L10 10 L15 18 L21 6 L30 26 Z',
  'sign-hills': 'M2 26 Q9 6 16 26 Z M13 26 Q21 10 30 26 Z',
  'sign-plateau': 'M2 26 L9 11 L23 11 L30 26 Z',
  'sign-cape': 'M3 6 H13 Q29 16 13 26 H3 Z',
}
const STROKE = {
  ring: 'M16 5 a11 11 0 1 0 0.01 0',
  'sign-desert': 'M2 22 Q9 12 16 22 Q23 12 30 22 M6 29 Q12 22 18 29',
  'sign-plain': 'M3 10 H29 M3 17 H29 M3 24 H29',
  'sign-coast': 'M2 14 Q9 6 16 14 Q23 22 30 14 M2 23 Q9 15 16 23 Q23 31 30 23',
  'sign-snow': 'M29 16 H3 M22.5 27.3 L9.5 4.7 M9.5 27.3 L22.5 4.7',
  'sign-pass': 'M8 4 Q15 16 8 28 M24 4 Q17 16 24 28',
  'sign-basin': 'M3 9 Q16 36 29 9',
  'sign-valley': 'M3 6 L16 26 L29 6',
  'sign-delta': 'M16 3 V14 L5 29 M16 14 V29 M16 14 L27 29',
  'sign-region': 'M5 5 H27 V27 H5 Z',
}

export default function Sign({ name, color, size = 14 }) {
  if (name === 'sign-island') {
    return (
      <svg className="sign" viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        <g fill={color}><circle cx="10" cy="12" r="6" /><circle cx="23" cy="20" r="6" /><circle cx="10" cy="27" r="3.5" /></g>
      </svg>
    )
  }
  const d = FILL[name] || STROKE[name]
  if (!d) return null
  return (
    <svg className="sign" viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      {FILL[name]
        ? <path d={d} fill={color} />
        : <path d={d} fill="none" stroke={color} strokeWidth={name === 'ring' ? 5 : 3.2} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}
