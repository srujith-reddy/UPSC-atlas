// A smooth line through [moment, a, b, …]: it starts and ends softly, rests where two neighbours are the same, and never swings past a value (monotone cubic)
export const line = (keys) => {
  const n = keys.length, m = keys[0].length - 1, slope = keys.map((k, i) => Array.from({ length: m }, (_, j) => {
    if (i === 0 || i === n - 1) return 0
    const h0 = k[0] - keys[i - 1][0], h1 = keys[i + 1][0] - k[0], d0 = (k[j + 1] - keys[i - 1][j + 1]) / h0, d1 = (keys[i + 1][j + 1] - k[j + 1]) / h1
    return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1)
  }))
  return (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1)
    let i = 0; while (t > keys[i + 1][0]) i++
    const h = keys[i + 1][0] - keys[i][0], x = (t - keys[i][0]) / h, a = (1 + 2 * x) * (1 - x) ** 2, b = x * (1 - x) ** 2 * h, c = x * x * (3 - 2 * x), d = x * x * (x - 1) * h
    return slope[i].map((s, j) => a * keys[i][j + 1] + b * s + c * keys[i + 1][j + 1] + d * slope[i + 1][j])
  }
}
