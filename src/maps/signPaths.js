// Picture symbols shared by the map (drawn as SDF icons through Path2D in mapLayers.js) and the
// layer list (Sign.jsx). 32×32 box. mode: 'fill' or 'stroke' (stroke width w).
export const SIGN_PATHS = {
  // nature
  'sign-elephant': { mode: 'fill', d: 'M3 15 Q4 7 13 7 H18 Q22 4 26 7 Q30 10 29.5 17 V27 H27 V19 Q26 17.5 24.5 18.5 V27 H20.5 V22 H11.5 V27 H7.5 V21 Q3 19 3 15 Z' },
  'sign-mangrove': { mode: 'stroke', w: 2.3, d: 'M16 3 Q5 4 6 11 Q16 15 26 11 Q27 4 16 3 Z M16 13 V21 M16 17 Q9 19 6 28 M16 17 Q23 19 26 28 M16 21 Q13 24 12 29 M16 21 Q19 24 20 29 M2 29 H30' },
  // a river at the bottom of a steep V-shaped valley
  'sign-gorge': { mode: 'stroke', w: 2.3, d: 'M2 5 H8 L13 27 H19 L24 5 H30 M13 22 Q16 20 19 22' },
  'sign-waterfall': { mode: 'stroke', w: 2.3, d: 'M2 5 H13 V29 M17 6 Q19 16 17 27 M22 7 Q24 17 22 27 M27 8 Q29 18 27 27 M13 29 H30' },
  // art & culture
  'sign-brush': { mode: 'fill', d: 'M26 2 L30 6 L16 20 L12 16 Z M11 17 L15 21 L13 23 Q12 28 3 30 Q4 22 9 19 Z' },
  'sign-dancer': { mode: 'stroke', w: 2.6, d: 'M13 5 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M16 9 L15 19 M16 11 Q22 9 27 3 M16 12 Q10 14 5 10 M15 19 L10 29 M15 19 Q22 21 23 28 M8 21 Q15 25 23 21' },
  'sign-fight': { mode: 'stroke', w: 2.6, d: 'M5 6 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 M9 10 L13 19 M13 19 L29 12 M13 19 L10 30 M10 13 L3 17 M11 14 L19 10' },
  // energy
  'sign-dome': { mode: 'fill', d: 'M5 26 V17 A11 11 0 0 1 27 17 V26 Z M2 27 H30 V30 H2 Z' },
  'sign-hydro': { mode: 'fill', d: 'M3 4 H10 L14 28 H3 Z M17 9 Q20 11 23 9 Q26 7 29 9 V12 Q26 10 23 12 Q20 14 17 12 Z M17 17 Q20 19 23 17 Q26 15 29 17 V20 Q26 18 23 20 Q20 22 17 20 Z M2 28 H30 V30 H2 Z' },
  'sign-wave': { mode: 'fill', d: 'M2 10 Q6 6 10 10 Q14 14 18 10 Q22 6 26 10 L30 10 V14 Q26 10 22 14 Q18 18 14 14 Q10 10 6 14 Q4 16 2 14 Z M2 19 Q6 15 10 19 Q14 23 18 19 Q22 15 26 19 L30 19 V23 Q26 19 22 23 Q18 27 14 23 Q10 19 6 23 Q4 25 2 23 Z' },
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
  // history
  'sign-pillar': { mode: 'fill', d: 'M10 2 H22 V7 H10 Z M13 8 H19 V26 H13 Z M7 26 H25 V30 H7 Z' },
  'sign-flag': { mode: 'fill', d: 'M5 2 H8 V30 H5 Z M8 3 L28 8.5 L8 15 Z' },
  // world affairs
  'sign-globe': { mode: 'stroke', w: 2.2, d: 'M3 16 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 M3 16 H29 M16 3 Q7 16 16 29 M16 3 Q25 16 16 29' },
  'sign-shield': { mode: 'fill', d: 'M16 2 L28 7 V15 Q28 25 16 30 Q4 25 4 15 V7 Z' },
  'sign-barrel': { mode: 'fill', d: 'M8 3 H24 Q27.5 16 24 29 H8 Q4.5 16 8 3 Z' },
  'sign-flame': { mode: 'fill', d: 'M16 2 Q25 10 24 19 A8 8 0 0 1 8 19 Q7.5 13 12.5 8 Q12.5 14 16 15 Q18.5 9 16 2 Z' },
  'sign-cylinder': { mode: 'fill', d: 'M12 2 H20 V6 H12 Z M9 7 H23 Q26 7 26 12 V27 Q26 30 23 30 H9 Q6 30 6 27 V12 Q6 7 9 7 Z' },
  'sign-crystal': { mode: 'fill', d: 'M16 2 L28 9 V23 L16 30 L4 23 V9 Z' },
  'sign-bird': { mode: 'fill', d: 'M2 14 Q10 8 16 14 Q22 6 30 8 Q24 12 22 16 Q20 24 12 24 L6 28 L8 22 Q4 20 2 14 Z' },
  'sign-arrow': { mode: 'fill', d: 'M3 13 H19 V6 L30 16 L19 26 V19 H3 Z' },
  'sign-tank': { mode: 'fill', d: 'M3 20 H29 L26 27 H6 Z M8 13 H22 V19 H8 Z M22 15 H31 V17 H22 Z' },
  'sign-crown': { mode: 'fill', d: 'M3 10 L9 17 L16 5 L23 17 L29 10 L26 25 H6 Z M6 27 H26 V30 H6 Z' },
  'sign-ship': { mode: 'fill', d: 'M15 2 H17 V19 H15 Z M17 4 L27 16 H17 Z M14 6 L6 16 H14 Z M2 21 H30 L25 28 H7 Z' },
  'sign-soil': { mode: 'fill', d: 'M2 5 H30 V10 H2 Z M2 13 H30 V18 H2 Z M2 21 H30 V27 H2 Z' },
  'sign-handshake': { mode: 'stroke', w: 2.4, d: 'M2 12 L8 9 L14 11 L20 8 L30 12 M2 12 V20 L9 25 Q11 27 13 25 L22 18 M30 12 V20 L24 22 M14 11 L10 15 Q12 17 15 15 L18 13 M15 24 L19 27 Q21 28 22 26 M19 21 L23 24' },
  'sign-pipe': { mode: 'stroke', w: 2.6, d: 'M2 10 H18 Q24 10 24 16 V30 M2 17 H14 Q17 17 17 20 V30 M6 7 V20 M21 24 H28' },
  'sign-route': { mode: 'stroke', w: 2.6, d: 'M4 26 Q10 26 12 18 Q14 10 20 10 Q26 10 28 4 M2 26 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M26 4 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0' },
  'sign-cyclone': { mode: 'stroke', w: 2.6, d: 'M16 16 m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 0 1 9 -9 M16 16 m3 0 a6 6 0 1 1 -6 6 a12 12 0 0 1 -9 -9' },
  'sign-isobar': { mode: 'stroke', w: 2.2, d: 'M3 8 Q16 2 29 8 M3 16 Q16 10 29 16 M3 24 Q16 18 29 24' },
  'sign-rain': { mode: 'fill', d: 'M8 18 A6 6 0 0 1 9 6 A8 8 0 0 1 24 8 A5 5 0 0 1 25 18 Z M9 21 L7 27 H9 L11 21 Z M15 21 L13 29 H15 L17 21 Z M21 21 L19 27 H21 L23 21 Z' },
  'sign-gust': { mode: 'stroke', w: 2.6, d: 'M2 10 H20 A4 4 0 1 0 16 6 M2 17 H26 A4 4 0 1 1 22 21 M2 24 H13' },
  'sign-missile': { mode: 'fill', d: 'M26 2 Q30 2 30 6 L14 22 L10 18 Z M10 20 L12 22 L6 28 L4 26 Z M9 15 L4 14 L2 18 L7 19 Z M17 23 L18 28 L14 30 L13 25 Z' },
  'sign-derrick': { mode: 'stroke', w: 2.4, d: 'M16 2 L7 30 M16 2 L25 30 M10 20 H22 M12 13 H20 M9 25 L23 25 M4 30 H28' },
  'sign-storage': { mode: 'fill', d: 'M4 11 Q16 4 28 11 V27 Q16 31 4 27 Z' },
  'sign-hq': { mode: 'fill', d: 'M5 12 H27 V29 H5 Z M3 8 L16 2 L29 8 V10 H3 Z M8 14 H11 V26 H8 Z M14.5 14 H17.5 V26 H14.5 Z M21 14 H24 V26 H21 Z' },
  'sign-magnet': { mode: 'fill', d: 'M4 4 H12 V16 A4 4 0 0 0 20 16 V4 H28 V16 A12 12 0 0 1 4 16 Z M4 6 V10 H12 V6 Z' },
  'sign-cluster': { mode: 'fill', d: 'M11 8 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M3 22 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M19 22 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0' },
}
