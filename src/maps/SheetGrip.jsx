import { useEffect, useRef } from 'react'

// Phone-only grab handle. It turns the panel it sits in into a bottom sheet: drag it between
// minimised, half and full height, or tap it to minimise / restore. Hidden on wider screens (CSS).
const PHONE = '(max-width: 820px)'

export default function SheetGrip({ label, peek = 96 }) {
  const ref = useRef(null)
  const drag = useRef(null)

  // leaving the phone layout (rotation, resize) hands the size back to the stylesheet
  useEffect(() => {
    const media = window.matchMedia(PHONE)
    const reset = () => {
      const sheet = ref.current?.parentElement
      if (!media.matches && sheet) { sheet.style.height = ''; sheet.style.maxHeight = ''; delete sheet.dataset.sheet }
    }
    media.addEventListener('change', reset)
    return () => media.removeEventListener('change', reset)
  }, [])

  const limits = (sheet) => {
    const parent = sheet.offsetParent
    const box = parent?.getBoundingClientRect()
    // keep the top tools reachable: a full sheet stops below the lowest of them (the Read / Practice
    // switch sits under the region tools), so its handle never hides under the switch
    let reserve = 64
    for (const tool of parent?.querySelectorAll('.mode-switch, .atlas__mobile-tools') ?? []) {
      const r = tool.getBoundingClientRect()
      if (r.height && box) reserve = Math.max(reserve, Math.round(r.bottom - box.top) + 16)
    }
    const room = (box?.height ?? window.innerHeight) - reserve
    return { min: Math.min(peek, room), half: Math.max(peek, Math.round(room * 0.5)), max: room }
  }

  const setHeight = (sheet, h, state) => {
    sheet.style.height = `${h}px`
    sheet.style.maxHeight = 'none'
    if (state) sheet.dataset.sheet = state
  }

  const onPointerDown = (e) => {
    const sheet = ref.current?.parentElement
    if (!sheet) return
    drag.current = { y: e.clientY, h: sheet.getBoundingClientRect().height, moved: 0, t: performance.now() }
    sheet.classList.add('is-dragging')
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    const d = drag.current
    const sheet = ref.current?.parentElement
    if (!d || !sheet) return
    const dy = e.clientY - d.y
    d.moved = Math.max(d.moved, Math.abs(dy))
    const { min, max } = limits(sheet)
    setHeight(sheet, Math.min(max, Math.max(min, d.h - dy)))
  }
  const onPointerUp = (e) => {
    const d = drag.current
    const sheet = ref.current?.parentElement
    drag.current = null
    if (!d || !sheet) return
    sheet.classList.remove('is-dragging')
    const { min, half, max } = limits(sheet)
    const now = sheet.getBoundingClientRect().height
    let target
    if (d.moved < 6) {
      target = now > min + 8 ? min : half // a tap minimises, or restores a minimised sheet
    } else {
      const dy = e.clientY - d.y
      const fast = Math.abs(dy) / Math.max(1, performance.now() - d.t) > 0.5
      const stops = [min, half, max]
      const nearest = stops.reduce((best, s) => (Math.abs(s - now) < Math.abs(best - now) ? s : best), half)
      // a quick flick carries on to the next stop past where it was let go
      if (fast && dy < 0) target = stops.find((s) => s >= now - 4) ?? max
      else if (fast && dy > 0) target = [...stops].reverse().find((s) => s <= now + 4) ?? min
      else target = nearest
    }
    setHeight(sheet, target, target === min ? 'peek' : target === max ? 'full' : 'half')
  }

  const onKeyDown = (e) => {
    const sheet = ref.current?.parentElement
    if (!sheet || !['Enter', ' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    e.preventDefault()
    const { min, half, max } = limits(sheet)
    const now = sheet.getBoundingClientRect().height
    if (e.key === 'ArrowUp') setHeight(sheet, now < half - 4 ? half : max, now < half - 4 ? 'half' : 'full')
    else if (e.key === 'ArrowDown') setHeight(sheet, now > half + 4 ? half : min, now > half + 4 ? 'half' : 'peek')
    else setHeight(sheet, now > min + 8 ? min : half, now > min + 8 ? 'peek' : 'half')
  }

  return (
    <div ref={ref} className="sheet-grip" role="button" tabIndex={0}
      aria-label={`${label}: drag or tap to resize`}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
      onPointerCancel={() => { drag.current = null; ref.current?.parentElement?.classList.remove('is-dragging') }}
      onKeyDown={onKeyDown}>
      <span aria-hidden />
    </div>
  )
}
