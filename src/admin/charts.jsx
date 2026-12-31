import { useEffect, useId, useRef, useState } from 'react'
import { BOX, SHAPES } from './indiaShapes.js'

// The charts of the owner's page: one frame with a scale, a pointer and a box of numbers, and an India map.
export const num = (n) => Number(n || 0).toLocaleString('en-IN')
export const percent = (a, b) => (Number(b) ? `${Math.round(a / b * 100)}%` : '–')
const short = (n) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}K` : `${+n.toFixed(1)}`)

function useWidth() {
  const ref = useRef(null), [w, setW] = useState(0)
  useEffect(() => {
    const see = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    see.observe(ref.current)
    return () => see.disconnect()
  }, [])
  return [ref, w]
}
/** Round steps for the scale, about four of them. */
function scale(top) {
  const raw = Math.max(top, 1) / 4, ten = 10 ** Math.floor(Math.log10(raw)), step = Math.max(1, [1, 2, 2.5, 5, 10].find((k) => k * ten >= raw) * ten)
  const steps = Math.ceil(Math.max(top, 1) / step)
  return Array.from({ length: steps + 1 }, (_, i) => i * step)
}

/**
 * names: what stands along the bottom; full: the same, spelled out for the box of numbers.
 * series: [{ name, color: 1–3, values, soft }]; soft is the thin dashed line of an earlier period. A value of null is left out.
 * kind: line, or columns (side by side, or on top of each other with stack).
 */
export function Plot({ names, full = names, series, kind = 'line', stack, height = 250, show = num, unit = '', label }) {
  const [ref, w] = useWidth(), [on, setOn] = useState(null), id = useId()
  const drawn = series.filter((s) => s.values.some((v) => v !== null))
  const top = stack ? Math.max(...names.map((_, i) => drawn.reduce((a, s) => a + (s.values[i] || 0), 0)), 0) : Math.max(...drawn.flatMap((s) => s.values.map((v) => v || 0)), 0)
  const ticks = scale(top), max = ticks.at(-1), L = 42, R = 8, T = 12, B = 28, W = Math.max(w - L - R, 1), H = height - T - B
  const band = W / names.length, x = (i) => L + band * (i + .5), y = (v) => T + H - v / max * H
  const every = Math.max(1, Math.ceil(names.length / Math.max(2, Math.floor(W / (Math.max(...names.map((n) => String(n).length)) * 6.6 + 12)))))
  const at = (e) => { const r = ref.current.getBoundingClientRect(); setOn(Math.min(names.length - 1, Math.max(0, Math.floor((e.clientX - r.left - L) / band)))) }
  const runs = (values) => values.reduce((a, v, i) => { if (v === null) a.push([]); else a.at(-1).push([x(i), y(v)]); return a }, [[]]).filter((r) => r.length)
  const path = (run) => run.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`).join('')
  const solid = drawn.filter((s) => !s.soft), thick = Math.min(stack ? 26 : 22, band * .72 / (stack ? 1 : solid.length))
  const column = (a, b, tall, round) => (tall < .5 ? '' : `M${a},${b + tall}V${b + Math.min(round, tall)}q0,${-Math.min(round, tall)} ${round},${-Math.min(round, tall)}H${a + thick - round}q${round},0 ${round},${Math.min(round, tall)}V${b + tall}Z`)
  const key = (e) => { const go = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (go) { e.preventDefault(); setOn((k) => Math.min(names.length - 1, Math.max(0, k === null ? (go > 0 ? 0 : names.length - 1) : k + go))) } else if (e.key === 'Escape') setOn(null) }
  return (
    <figure className="ch">
      {drawn.length > 1 && <ul className="ch-key">{drawn.map((s) => <li key={s.name} className={s.soft ? 'is-soft' : ''} style={{ '--c': `var(--c${s.color})` }}><i />{s.name}</li>)}</ul>}
      <div ref={ref} className="ch-plot" style={{ height }} tabIndex={0} role="img" aria-label={label} onKeyDown={key} onBlur={() => setOn(null)} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setOn(null)}>
        {w > 0 && <svg width={w} height={height} aria-hidden>
          <defs>{solid.map((s) => <linearGradient key={s.name} id={`${id}${s.color}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={`var(--c${s.color})`} stopOpacity=".26" /><stop offset="1" stopColor={`var(--c${s.color})`} stopOpacity="0" /></linearGradient>)}</defs>
          {ticks.map((t) => <g key={t}><line className={t ? 'ch-grid' : 'ch-base'} x1={L} x2={w - R} y1={y(t)} y2={y(t)} /><text x={L - 9} y={y(t) + 4} textAnchor="end">{short(t)}</text></g>)}
          {names.map((n, i) => ((names.length - 1 - i) % every ? null : <text key={i} x={x(i)} y={height - 8} textAnchor="middle">{n}</text>))}
          {on !== null && (kind === 'line' ? <line className="ch-hair" x1={x(on)} x2={x(on)} y1={T} y2={T + H} /> : <rect className="ch-band" x={L + band * on} y={T} width={band} height={H} rx="6" />)}
          {kind === 'line' ? [...drawn].sort((a, b) => !!b.soft - !!a.soft).map((s) => <g key={s.name} style={{ '--c': `var(--c${s.color})` }}>
            {runs(s.values).map((run, i) => <g key={i}>
              {!s.soft && run.length > 1 && <path d={`${path(run)}L${run.at(-1)[0]},${y(0)}L${run[0][0]},${y(0)}Z`} fill={`url(#${id}${s.color})`} />}
              {run.length > 1 && <path className={s.soft ? 'ch-line is-soft' : 'ch-line'} d={path(run)} />}
              {!s.soft && <circle className="ch-dot" cx={run.at(-1)[0]} cy={run.at(-1)[1]} r="4.5" />}
            </g>)}
            {on !== null && s.values[on] !== null && <circle className={s.soft ? 'ch-dot is-soft' : 'ch-dot'} cx={x(on)} cy={y(s.values[on])} r="5" />}
          </g>)
            : names.map((_, i) => { let up = 0; return solid.map((s, k) => {
              const v = s.values[i] || 0, tall = v / max * H, last = !solid.slice(k + 1).some((z) => z.values[i])
              const b = y(up) - tall, a = stack ? x(i) - thick / 2 : x(i) - (thick * solid.length + 2 * (solid.length - 1)) / 2 + k * (thick + 2)
              if (stack) up += v
              return <path key={`${s.name}${i}`} d={column(a, b + (stack && !last ? 2 : 0), Math.max(0, tall - (stack && !last ? 2 : 0)), !stack || last ? Math.min(4, thick / 2) : 0)} fill={`var(--c${s.color})`} />
            }) })}
        </svg>}
        {on !== null && w > 0 && <div className="ch-tip" style={x(on) > w / 2 ? { right: w - x(on) + 14 } : { left: x(on) + 14 }}>
          <b>{full[on]}</b>
          {drawn.map((s) => s.values[on] !== null && <p key={s.name} style={{ '--c': `var(--c${s.color})` }} className={s.soft ? 'is-soft' : ''}><i /><span>{s.name}</span><strong>{show(s.values[on])}{unit}</strong></p>)}
          {stack && <p><i className="is-none" /><span>Together</span><strong>{show(drawn.reduce((a, s) => a + (s.values[on] || 0), 0))}{unit}</strong></p>}
        </div>}
      </div>
    </figure>
  )
}

/** A small line without a scale, for a tile or a row. */
export function Spark({ values, tall = 34 }) {
  if (values.length < 3 || !Math.max(...values)) return <svg className="ch-spark" style={{ height: tall }} aria-hidden />
  const top = Math.max(...values), at = values.map((v, i) => `${(i / (values.length - 1) * 100).toFixed(1)},${(30 - v / top * 27).toFixed(1)}`)
  return <svg className="ch-spark" style={{ height: tall }} viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden><polygon points={`0,32 ${at.join(' ')} 100,32`} /><polyline points={at.join(' ')} /></svg>
}

/** One bar cut into the parts of a whole. */
export function Split({ parts }) {
  const all = parts.reduce((a, p) => a + p.value, 0), some = parts.filter((p) => p.value > 0)
  if (!all) return <p className="ad-none">Nothing counted yet.</p>
  return <div className="ch-split">
    <div aria-hidden>{some.map((p) => <i key={p.name} style={{ flexGrow: p.value, background: `var(--c${p.color})` }} />)}</div>
    <ul>{some.map((p) => <li key={p.name}><i style={{ background: `var(--c${p.color})` }} /><span>{p.name}</span><b>{percent(p.value, all)}</b><small>{num(p.value)}</small></li>)}</ul>
  </div>
}

/** A figure in a ring, for one share of a whole. */
export function Ring({ share, children }) {
  const r = 42, round = 2 * Math.PI * r
  return <div className="ch-ring"><svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={r} /><circle className="is-on" cx="50" cy="50" r={r} strokeDasharray={`${round * Math.min(1, share || 0)} ${round}`} transform="rotate(-90 50 50)" /></svg><div>{children}</div></div>
}

/** states: { TG: { value, name, … } }; pick is told the code of the state under the pointer. */
export function IndiaMap({ states, on, pick, label }) {
  const top = Math.max(...Object.values(states).map((s) => s.value), 1)
  const fill = (code) => (states[code] ? `color-mix(in srgb, var(--c1) ${Math.round(18 + Math.sqrt(states[code].value / top) * 82)}%, var(--surface))` : 'var(--surface-2)')
  return <svg className="ch-india" viewBox={BOX} role="img" aria-label={label} onPointerLeave={() => pick(null)}>
    {Object.entries(SHAPES).sort(([a], [b]) => (a === on) - (b === on)).map(([code, d]) => <path key={code} d={d} fill={fill(code)} className={code === on ? 'is-on' : ''} onPointerEnter={() => pick(code)} onClick={() => pick(code)} />)}
  </svg>
}
