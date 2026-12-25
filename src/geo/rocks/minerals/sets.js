// Where each scene of the story stands. They are far apart, so that one melts into the next.
export const X = { place: 0, order: 1000, count: 1400, cool: 1800, carbon: 2600, mica: 3000, grow: 4200, ladder: 5000, streak: 5400, vein: 6200, family: 6600, ores: 7000 }
export const kindOf = (s) => Object.keys(X).find((k) => X[k] === Math.round(s.at[0] / 200) * 200)
