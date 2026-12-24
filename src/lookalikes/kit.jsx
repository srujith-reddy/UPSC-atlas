// Small parts that the look-alike pictures are drawn with, on a 260 × 160 field.
// Colour comes from CSS: .t = the colour of its side, .ts = its soft tint, .g = grey, .gs = soft grey, .l / .lg = lines in the same two.
import { Fragment } from 'react'

export const T = ({ x, y, k = '', s = 12, a = 'middle', children }) => <text x={x} y={y} fontSize={s} textAnchor={a} className={k}>{children}</text>
export const Box = ({ x, y, w, h = 32, k = 'ts', t, s = 12 }) => {
  const lines = String(t ?? '').split('|')
  return <g><rect x={x} y={y} width={w} height={h} rx="6" className={k} />{t && lines.map((l, i) => <T key={l} x={x + w / 2} y={y + h / 2 + 4.2 + (i - (lines.length - 1) / 2) * (s + 2)} s={s} k={k === 't' ? 'on' : ''}>{l}</T>)}</g>
}
export const Ar = ({ p: [x1, y1, x2, y2], k = 'l', d }) => {
  const r = Math.atan2(y2 - y1, x2 - x1), h = (o) => `${x2 - 7 * Math.cos(r + o)},${y2 - 7 * Math.sin(r + o)}`
  return <g className={k}><line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={d} /><polyline points={`${h(0.5)} ${x2},${y2} ${h(-0.5)}`} /></g>
}
export const Man = ({ x, y, k = 't', z = 1 }) => <g transform={`translate(${x} ${y}) scale(${z})`} className={k}><circle cy="-20" r="6" /><path d="M-9 0v-5a9 9 0 0 1 18 0v5z" /></g>
export const X = ({ x, y, r = 7 }) => <path className="bad" d={`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`} />
export const Tick = ({ x, y }) => <path className="good" d={`M${x - 7} ${y}l5 5 9-11`} />
export const Dots = ({ n, on, cols, x, y, gap = 20, r = 6.5 }) => Array.from({ length: n }, (_, i) => <circle key={i} cx={x + (i % cols) * gap} cy={y + Math.floor(i / cols) * gap} r={r} className={on(i)} />)
export const Bars = ({ rows, max }) => rows.map(([name, v, k], i) => (
  <g key={name}><T x={4} y={22 + i * 38} a="start" s={11.5}>{name}</T><rect x="4" y={27 + i * 38} width={(v / max) * 205} height="13" rx="3" className={k || 'ts'} /><T x={10 + (v / max) * 205} y={38 + i * 38} a="start" s={11.5}>{v}%</T></g>
))
export const Axes = () => <path className="lg" d="M40 14v118h200" />
export const Tree = ({ x, y, z = 1 }) => <g transform={`translate(${x} ${y}) scale(${z})`}><rect x="-2" y="-12" width="4" height="12" className="g" /><path d="M0-46l15 22H8l9 13h-34l9-13h-7z" className="t" /></g>
export const Deer = ({ x, y }) => <g transform={`translate(${x} ${y})`} className="g"><path d="M-12-16h18l5-9 6 3-5 10v12h-3v-9h-15v9h-3zM11-25l-3-8m3 8 5-7" stroke="currentColor" strokeWidth="1.5" /></g>
export const Sun = ({ x, y, r = 10 }) => <g className="sun"><circle cx={x} cy={y} r={r} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={x + (r + 3) * Math.cos(a * Math.PI / 180)} y1={y + (r + 3) * Math.sin(a * Math.PI / 180)} x2={x + (r + 8) * Math.cos(a * Math.PI / 180)} y2={y + (r + 8) * Math.sin(a * Math.PI / 180)} />)}</g>
export const Cloud = ({ x, y, z = 1, k = 'gs' }) => <path transform={`translate(${x} ${y}) scale(${z})`} className={k} d="M-26 8a11 11 0 0 1 2-21 15 15 0 0 1 28-4 12 12 0 0 1 20 10 9 9 0 0 1 0 15z" />
export const Flow = ({ steps, y = 60, h = 40, out }) => {
  const w = steps.length === 3 ? 66 : 96, gap = (252 - w * steps.length) / (steps.length - 1)
  return steps.map(([t, k], i) => <Fragment key={t}><Box x={4 + i * (w + gap)} y={y} w={w} h={h} t={t} k={k} s={11.5} />{i < steps.length - 1 && <Ar p={[4 + i * (w + gap) + w + 3, y + h / 2, 4 + (i + 1) * (w + gap) - 3, y + h / 2]} />}{out?.[i]}</Fragment>)
}
export const pt = (r, deg, cx = 130, cy = 80) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)]

export const House = ({ x, y, z = 1, k = 't' }) => <g transform={`translate(${x} ${y}) scale(${z})`} className={k}><path d="M-24 0h48v-5h-48zM-21-23h42v-5h-42zM-15-28a15 14 0 0 1 30 0zM-1.2-42h2.4v-6h-2.4zM-19-21h5v14h-5zM-8.500-21h5v14h-5zM3.500-21h5v14h-5zM14-21h5v14h-5z" /></g>
export const Court = ({ x, y, z = 1, k = 't' }) => <g transform={`translate(${x} ${y}) scale(${z})`} className={k}><path d="M-25 0h50v-5h-50zM-24-27h48L0-41zM-20-25h5v18h-5zM-9-25h5v18h-5zM4-25h5v18h-5zM15-25h5v18h-5z" /></g>
export const Paper = ({ x, y, z = 1, k = 'gs', lines = 3 }) => <g transform={`translate(${x} ${y}) scale(${z})`}><path className={k} d="M-13-17h19l7 7v27h-26z" />{Array.from({ length: lines }, (_, i) => <path key={i} className="lg" d={`M-8 ${-5 + i * 7}h${i === lines - 1 ? 9 : 16}`} />)}</g>
export const Bars3 = ({ x, y, n }) => [0, 1, 2].map((i) => <rect key={i} x={x + i * 20} y={y} width="17" height="10" rx="2" className={i < n ? 't' : 'gs'} />)
