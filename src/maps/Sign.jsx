import { SIGN_PATHS } from './signPaths.js'

// Small SVG versions of the map symbols (same shapes as the SDF icons in mapLayers.js), used in the layer list.
const FILL = {
  'sign-gopuram': 'M12 3 H20 V7 H22 V12 H24 V17 H26 V22 H28 V29 H19 V25 a3 3 0 0 0 -6 0 V29 H4 V22 H6 V17 H8 V12 H10 V7 H12 Z',
  'sign-stupa': 'M3 26 H29 V29.5 H3 Z M5 24 Q5 10 16 10 Q27 10 27 24 Z M14.7 2 H17.3 V9 H14.7 Z',
  'sign-bells': 'M23.3 16.0 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M20.1 23.8 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M12.3 27.0 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M4.5 23.8 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M1.3 16.0 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M4.5 8.2 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M12.3 5.0 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0 M20.1 8.2 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0',
  triangle: 'M16 4 L28 26 L4 26 Z',
  'tri-down': 'M4 6 L28 6 L16 28 Z',
  diamond: 'M16 3 L29 16 L16 29 L3 16 Z',
  square: 'M7 7 H25 V25 H7 Z',
  'sign-range': 'M2 26 L10 10 L15 18 L21 6 L30 26 Z',
  'sign-hills': 'M2 26 Q9 6 16 26 Z M13 26 Q21 10 30 26 Z',
  'sign-plateau': 'M2 26 L9 11 L23 11 L30 26 Z',
  'sign-cape': 'M3 6 H13 Q29 16 13 26 H3 Z',
  'sign-factory': 'M3 29 V15 L11 20 V15 L19 20 V4 H25 V29 Z',
  'sign-volcano': 'M2 29 L12 12 H20 L30 29 Z M13 3 a3 3 0 1 0 0.01 0 M19 3 a3 3 0 1 0 0.01 0',
  'sign-paw': 'M9 21 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0 M4 12 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M10 7 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M16 7 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M22 12 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
  'sign-tree': 'M16 2 L26 15 H21 L28 24 H18 V30 H14 V24 H4 L11 15 H6 Z',
  'sign-drop': 'M16 3 Q27 15 26 21 A10 9 0 0 1 6 21 Q5 15 16 3 Z',
  star: 'M16 3 L19.5 12.2 L29.3 12.7 L21.7 18.9 L24.2 28.3 L16 23 L7.8 28.3 L10.3 18.9 L2.7 12.7 L12.5 12.2 Z',
  star4: 'M16 2 L20 12 L30 16 L20 20 L16 30 L12 20 L2 16 L12 12 Z',
  'sign-mask': 'M4 6 Q16 2 28 6 Q29 26 16 30 Q3 26 4 6 Z',
  'sign-temple': 'M16 3 L29 11 H3 Z M5 13 h4 v12 h-4 Z M14 13 h4 v12 h-4 Z M23 13 h4 v12 h-4 Z M3 26 h26 v3 h-26 Z',
  'sign-nuclear': 'M13 16 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M11 9 L16 2 L21 9 Z M8 21 L2 26 L10 30 Z M24 21 L30 26 L22 30 Z',
}
const STROKE = {
  'sign-drum': 'M4 9 Q16 3 28 9 V23 Q16 29 4 23 Z M4 9 Q16 15 28 9 M9 12 L13 25 L18 13 L23 24',
  'sign-easel': 'M5 7 H27 V20 H5 Z M10 20 L7 29 M22 20 L25 29 M16 3 V7 M10 16 L14 12 L17 15 L20 11',
  'sign-puppet': 'M5 4 H27 M8 4 V17 M24 4 V17 M8 17 L16 17 L24 17 M16 7 a3.4 3.4 0 1 0 0.01 0 M16 15 L9 29 H23 Z',
  'sign-shield': 'M16 7 a9 9 0 1 0 0.01 0 M16 14.5 a1.5 1.5 0 1 0 0.01 0 M3 3 L8 8 M29 3 L24 8 M3 29 L8 24 M29 29 L24 24',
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
  'sign-sun': 'M10 16 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M16 2 V6 M16 26 V30 M2 16 H6 M26 16 H30 M6 6 L9 9 M23 23 L26 26 M6 26 L9 23 M23 9 L26 6',
  'sign-wind': 'M16 16 V30 M16 16 V3 M16 16 L27 22 M16 16 L5 22',
  'sign-anchor': 'M16 9 V28 M10 14 H22 M5 19 Q7 28 16 28 Q25 28 27 19 M13 6 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0',
  'sign-frame': 'M4 4 H28 V28 H4 Z M9 23 L14 15 L18 20 L21 16 L24 23',
  'sign-swords': 'M5 5 L27 27 M27 5 L5 27 M3 21 L11 29 M29 21 L21 29',
}

export default function Sign({ name, color, size = 14 }) {
  if (name === 'sign-island') {
    return (
      <svg className="sign" viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        <g fill={color}><circle cx="10" cy="12" r="6" /><circle cx="23" cy="20" r="6" /><circle cx="10" cy="27" r="3.5" /></g>
      </svg>
    )
  }
  const sp = SIGN_PATHS[name]
  if (sp) {
    return (
      <svg className="sign" viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        {sp.mode === 'fill'
          ? <path d={sp.d} fill={color} />
          : <path d={sp.d} fill="none" stroke={color} strokeWidth={(sp.w || 3) * 1.1} strokeLinecap="round" strokeLinejoin="round" />}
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
