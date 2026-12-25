// A light copy of a scanned stone, for stones that are drawn many times: node scripts/geo/small_stone.mjs boulder2 pebble 900
import { readFileSync, writeFileSync } from 'fs'
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
await S.ready
const [, , from, to, faces = 900] = process.argv, D = 'public/geo/rocks/', b = readFileSync(`${D}${from}.bin`), raw = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), [n, m] = new Uint32Array(raw, 0, 2); let o = 8; const take = (T, k) => { const a = new T(raw.slice(o, o + k * T.BYTES_PER_ELEMENT)); o += k * T.BYTES_PER_ELEMENT; return a }
const p = take(Int16Array, n * 3), N = take(Int16Array, n * 3), U = take(Uint16Array, n * 2), I = Uint32Array.from(take(Uint16Array, m)), P = Float32Array.from(p, (v) => v / 32767)
const [J, err] = S.simplify(I, P, 3, faces * 3, 1), used = new Map(), K = Uint16Array.from(J, (i) => { if (!used.has(i)) used.set(i, used.size); return used.get(i) }), q = [...used.keys()], pick = (A, k, T) => { const r = new T(q.length * k); q.forEach((i, j) => { for (let c = 0; c < k; c++) r[j * k + c] = A[i * k + c] }); return r }
writeFileSync(`${D}${to}.bin`, Buffer.concat([new Uint32Array([q.length, K.length]), pick(p, 3, Int16Array), pick(N, 3, Int16Array), pick(U, 2, Uint16Array), K].map((a) => Buffer.from(a.buffer)))); console.log('faces', m / 3, '->', K.length / 3, 'error', err)
