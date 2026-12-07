import { useCallback, useEffect, useRef, useState } from 'react'

// On-screen countdown timer, opened with /timer (or /timer 25 for 25 minutes).
// Scroll the hour, minute and second wheels to set the time, then Start.
// The panel can be dragged by its header and shrunk to a small pill; a running timer survives a page reload.

const ITEM = 36 // px, height of one wheel row
const STORE = 'atlas-timer'
const PRESETS = [5, 10, 15, 25, 45, 60]
const pad = (n) => String(n).padStart(2, '0')
const split = (s) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
const fmt = (s) => { const [h, m, x] = split(Math.max(0, Math.ceil(s))); return h ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}` }

function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {} } catch { return {} } }

function Wheel({ value, max, label, onChange, disabled }) {
  const ref = useRef(null)
  const settle = useRef(0)
  const latest = useRef({ value, onChange })
  latest.current = { value, onChange }
  const first = useRef(true)
  const auto = useRef(false) // a scroll we started ourselves (wheel step, preset): not a choice
  const items = Array.from({ length: max + 1 }, (_, i) => i)
  // keep the scroll position in step with the value (presets, /timer 25, reset)
  useEffect(() => {
    const el = ref.current
    if (el && Math.round(el.scrollTop / ITEM) !== value) {
      auto.current = true
      el.scrollTo({ top: value * ITEM, behavior: first.current ? 'auto' : 'smooth' })
    }
    first.current = false
  }, [value])
  // one wheel notch = one step (a trackpad adds up its small deltas); wraps around 59 -> 00
  useEffect(() => {
    const el = ref.current
    let acc = 0
    function onWheel(e) {
      e.preventDefault()
      acc += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY
      if (Math.abs(acc) < 30) return
      const step = Math.sign(acc)
      acc = 0
      const { value: v, onChange: set } = latest.current
      set((v + step + max + 1) % (max + 1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [max])
  function onScroll() {
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const el = ref.current
      const { value: cur, onChange: set } = latest.current
      if (auto.current) { auto.current = false; if (Math.abs(el.scrollTop - cur * ITEM) > 2) el.scrollTo({ top: cur * ITEM }); return }
      const v = Math.max(0, Math.min(max, Math.round(el.scrollTop / ITEM)))
      if (v !== cur) set(v)
      else if (Math.abs(el.scrollTop - v * ITEM) > 2) el.scrollTo({ top: v * ITEM, behavior: 'smooth' })
    }, 80)
  }
  function onKey(e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); onChange(value === 0 ? max : value - 1) }
    if (e.key === 'ArrowDown') { e.preventDefault(); onChange(value === max ? 0 : value + 1) }
  }
  return (
    <div className={`timer__wheelbox ${disabled ? 'is-off' : ''}`}>
      <div className="timer__wheel" ref={ref} onScroll={onScroll} tabIndex={0} onKeyDown={onKey}
        role="spinbutton" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div style={{ height: ITEM * 2 }} />
        {items.map((i) => (
          <div key={i} className={`timer__item ${i === value ? 'is-on' : ''}`} onClick={() => onChange(i)}>{pad(i)}</div>
        ))}
        <div style={{ height: ITEM * 2 }} />
      </div>
      <span className="timer__unit">{label}</span>
    </div>
  )
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ;[0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.frequency.value = 880; o.type = 'sine'
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t)
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.28)
      o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3)
    })
    setTimeout(() => ctx.close(), 1500)
  } catch { /* no audio */ }
}

export default function Timer() {
  const saved = useRef(load()).current
  const [open, setOpen] = useState(!!saved.open)
  const [mini, setMini] = useState(!!saved.mini)
  const [hms, setHms] = useState(saved.hms || [0, 25, 0])
  const [total, setTotal] = useState(saved.total || 0) // seconds of the run that was started
  const [endAt, setEndAt] = useState(saved.endAt || null) // ms timestamp while running
  const [left, setLeft] = useState(saved.left ?? null) // seconds left while paused or set
  const [done, setDone] = useState(false)
  const [pos, setPos] = useState(saved.pos || null)
  const [now, setNow] = useState(Date.now())
  const panel = useRef(null)

  const running = !!endAt
  const remaining = running ? Math.max(0, (endAt - now) / 1000) : left
  const active = running || left != null // a run exists (running or paused)
  const chosen = hms[0] * 3600 + hms[1] * 60 + hms[2]

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify({ open, mini, hms, total, endAt, left, pos }))
  }, [open, mini, hms, total, endAt, left, pos])

  // tick
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [running])

  // finished
  useEffect(() => {
    if (running && endAt - now <= 0) {
      setEndAt(null); setLeft(null); setDone(true); setOpen(true); setMini(false); beep()
    }
  }, [running, endAt, now])

  // show the time left in the tab title while a run exists
  useEffect(() => {
    if (!active) return
    const base = document.title.replace(/^⏱ \S+ · /, '')
    document.title = `⏱ ${fmt(remaining)} · ${base}`
    return () => { document.title = document.title.replace(/^⏱ \S+ · /, '') }
  }, [active, remaining])

  const start = useCallback((secs) => {
    const s = secs ?? (left != null ? left : chosen)
    if (!s) return
    if (left == null) setTotal(s)
    setDone(false); setLeft(null); setNow(Date.now()); setEndAt(Date.now() + s * 1000)
  }, [left, chosen])
  const pause = () => { setLeft(remaining); setEndAt(null) }
  const reset = () => { setEndAt(null); setLeft(null); setDone(false) }
  const addMin = () => {
    if (running) { setEndAt(endAt + 60000); setTotal(total + 60) } else if (left != null) { setLeft(left + 60); setTotal(total + 60) }
  }

  // /timer, /timer 25, /timer 1:30:00
  useEffect(() => {
    function onTimer(e) {
      const d = e.detail || {}
      setOpen(true); setMini(false)
      if (d.seconds != null && !running) {
        setHms(split(d.seconds)); setLeft(null); setDone(false)
        if (d.start) start(d.seconds)
      }
    }
    window.addEventListener('atlas:timer', onTimer)
    return () => window.removeEventListener('atlas:timer', onTimer)
  }, [running, start])

  // keyboard while the panel has focus: Space start/pause, Esc shrink
  function onKey(e) {
    if (e.target.closest('.timer__wheel') && e.key !== ' ') return
    if (e.key === ' ') { e.preventDefault(); running ? pause() : start() }
    if (e.key === 'Escape') setMini(true)
  }

  // dragging by the header
  function onDown(e) {
    if (e.button !== 0 || e.target.closest('button')) return
    const r = panel.current.getBoundingClientRect()
    const dx = e.clientX - r.left; const dy = e.clientY - r.top
    function move(ev) {
      const x = Math.max(4, Math.min(window.innerWidth - r.width - 4, ev.clientX - dx))
      const y = Math.max(4, Math.min(window.innerHeight - r.height - 4, ev.clientY - dy))
      setPos({ x, y })
    }
    function up() { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
  }

  if (!open) return null
  const style = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined
  const frac = active && total ? remaining / total : 1
  const R = 54; const C = 2 * Math.PI * R

  if (mini) {
    return (
      <div className={`timer timer--mini ${done ? 'is-done' : ''}`} style={style} ref={panel} onPointerDown={onDown}>
        <button className="timer__minitime" onClick={() => setMini(false)} title="Open the timer">
          <span className={`timer__dot ${running ? 'is-run' : ''}`} />
          {done ? 'Time up' : active ? fmt(remaining) : fmt(chosen)}
        </button>
        {active && <button className="timer__ico" onClick={running ? pause : () => start()} title={running ? 'Pause' : 'Resume'}>{running ? '❚❚' : '▶'}</button>}
        <button className="timer__ico" onClick={() => { reset(); setOpen(false) }} title="Close the timer">✕</button>
      </div>
    )
  }

  return (
    <div className={`timer ${done ? 'is-done' : ''}`} style={style} ref={panel} onKeyDown={onKey} role="dialog" aria-label="Timer">
      <div className="timer__head" onPointerDown={onDown}>
        <span className="timer__title">Timer</span>
        <span className="timer__grip" aria-hidden>⋮⋮</span>
        <button className="timer__ico" onClick={() => setMini(true)} title="Shrink (Esc)">–</button>
        <button className="timer__ico" onClick={() => { reset(); setOpen(false) }} title="Close the timer">✕</button>
      </div>

      {active || done ? (
        <div className="timer__run">
          <svg className="timer__ring" viewBox="0 0 128 128" aria-hidden>
            <circle cx="64" cy="64" r={R} className="timer__track" />
            <circle cx="64" cy="64" r={R} className="timer__arc" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} />
          </svg>
          <div className="timer__clock">
            <div className="timer__big">{done ? '00:00' : fmt(remaining)}</div>
            <div className="timer__sub">{done ? 'Time up' : running ? `of ${fmt(total)}` : 'Paused'}</div>
          </div>
        </div>
      ) : (
        <>
          <div className="timer__wheels">
            <div className="timer__band" aria-hidden />
            <Wheel value={hms[0]} max={23} label="hr" onChange={(v) => setHms((h) => [v, h[1], h[2]])} />
            <span className="timer__colon">:</span>
            <Wheel value={hms[1]} max={59} label="min" onChange={(v) => setHms((h) => [h[0], v, h[2]])} />
            <span className="timer__colon">:</span>
            <Wheel value={hms[2]} max={59} label="sec" onChange={(v) => setHms((h) => [h[0], h[1], v])} />
          </div>
          <div className="timer__presets">
            {PRESETS.map((m) => (
              <button key={m} className={`timer__preset ${chosen === m * 60 ? 'is-on' : ''}`} onClick={() => setHms(split(m * 60))}>{m}m</button>
            ))}
          </div>
        </>
      )}

      <div className="timer__btns">
        {done ? (
          <>
            <button className="timer__btn" onClick={reset}>Set new time</button>
            <button className="timer__btn timer__btn--go" onClick={() => start(total)}>Restart</button>
          </>
        ) : active ? (
          <>
            <button className="timer__btn" onClick={reset}>Reset</button>
            <button className="timer__btn" onClick={addMin}>+1 min</button>
            {running
              ? <button className="timer__btn timer__btn--go" onClick={pause}>Pause</button>
              : <button className="timer__btn timer__btn--go" onClick={() => start()}>Resume</button>}
          </>
        ) : (
          <button className="timer__btn timer__btn--go timer__btn--wide" onClick={() => start()} disabled={!chosen}>
            Start {chosen ? fmt(chosen) : ''}
          </button>
        )}
      </div>
    </div>
  )
}
