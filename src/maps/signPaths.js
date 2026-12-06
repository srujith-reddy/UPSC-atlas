// Picture symbols shared by the map (drawn as SDF icons through Path2D in mapLayers.js) and the
// layer list (Sign.jsx). 32×32 box. mode: 'fill' or 'stroke' (stroke width w).
export const SIGN_PATHS = {
  // art & culture
  'sign-brush': { mode: 'fill', d: 'M26 2 L30 6 L16 20 L12 16 Z M11 17 L15 21 L13 23 Q12 28 3 30 Q4 22 9 19 Z' },
  'sign-dancer': { mode: 'stroke', w: 2.6, d: 'M13 5 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M16 9 L15 19 M16 11 Q22 9 27 3 M16 12 Q10 14 5 10 M15 19 L10 29 M15 19 Q22 21 23 28 M8 21 Q15 25 23 21' },
  'sign-fight': { mode: 'stroke', w: 2.6, d: 'M5 6 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M9 10 L13 19 M13 19 L29 12 M13 19 L10 30 M10 13 L3 17 M11 14 L19 10' },
  // energy
  'sign-dome': { mode: 'fill', d: 'M5 26 V17 A11 11 0 0 1 27 17 V26 Z M2 27 H30 V30 H2 Z' },
  'sign-solar-panel': { mode: 'stroke', w: 2.2, d: 'M4 18 L10 6 H28 L22 18 Z M7 12 H25 M16 6 L10 18 M22 6 L16 18 M13 18 V27 M8 28 H18' },
  'sign-coal': { mode: 'fill', d: 'M2 28 L5 19 L11 17 L14 22 L12 28 Z M14 28 L16 21 L22 16 L28 19 L30 28 Z M8 15 L12 9 L18 8 L21 13 L15 17 Z' },
  // minerals
  'sign-pickaxe': { mode: 'stroke', w: 3, d: 'M4 12 Q15 2 28 9 M16 6 L9 29' },
  'sign-minecart': { mode: 'fill', d: 'M3 9 H29 L25 22 H7 Z M8 26 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M18 26 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0' },
  'sign-oil': { mode: 'fill', d: 'M16 2 C16 2 6 14 6 20 A10 10 0 0 0 26 20 C26 14 16 2 16 2 Z' },
  'sign-gem': { mode: 'fill', d: 'M8 5 H24 L30 12 L16 29 L2 12 Z' },
  // crops
  'sign-wheat': { mode: 'stroke', w: 2.4, d: 'M16 30 V3 M16 9 L11 5 M16 9 L21 5 M16 15 L11 11 M16 15 L21 11 M16 21 L11 17 M16 21 L21 17' },
  'sign-sprout': { mode: 'stroke', w: 2.4, d: 'M16 30 V14 M16 19 Q6 19 5 9 Q15 9 16 19 M16 14 Q17 4 28 4 Q27 14 16 14' },
  'sign-leaf': { mode: 'fill', d: 'M4 28 Q3 6 28 3 Q29 26 4 28 Z' },
}
