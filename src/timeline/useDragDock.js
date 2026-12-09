import { useCallback, useEffect, useRef, useState } from 'react'

// Lets a floating toolbar be dragged by a handle inside its parent, and remembers where it was left.
// Returns props for the toolbar and for its handle. Double-click the handle to put it back.
export function useDragDock(key, label = 'Move these controls (drag, or arrow keys). Double-click to reset.') {
  const ref = useRef(null)
  const drag = useRef(null)
  const [pos, setPos] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
  })

  // keep it inside the parent (resizes, rotation, a smaller screen than last time)
  const clamp = useCallback((p) => {
    const el = ref.current
    const box = el?.offsetParent
    if (!p || !el || !box) return p
    const maxX = Math.max(0, box.clientWidth - el.offsetWidth - 4)
    const maxY = Math.max(0, box.clientHeight - el.offsetHeight - 4)
    return { x: Math.min(maxX, Math.max(4, p.x)), y: Math.min(maxY, Math.max(4, p.y)) }
  }, [])

  useEffect(() => {
    if (!pos) return
    const fit = () => setPos((p) => {
      const c = clamp(p)
      return c && (c.x !== p.x || c.y !== p.y) ? c : p
    })
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [pos == null, clamp]) // eslint-disable-line react-hooks/exhaustive-deps

  const onPointerDown = (e) => {
    const el = ref.current
    if (!el || e.button > 0) return
    e.preventDefault()
    e.stopPropagation()
    drag.current = { sx: e.clientX, sy: e.clientY, x: el.offsetLeft, y: el.offsetTop }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    setPos(clamp({ x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy }))
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    setPos((p) => { if (p) localStorage.setItem(key, JSON.stringify(p)); return p })
  }
  const reset = () => { localStorage.removeItem(key); setPos(null) }
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 40 : 10
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (!mv || !ref.current) return
    e.preventDefault()
    const el = ref.current
    const n = clamp({ x: el.offsetLeft + mv[0], y: el.offsetTop + mv[1] })
    localStorage.setItem(key, JSON.stringify(n))
    setPos(n)
  }

  return {
    dockProps: { ref, style: pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined },
    handleProps: {
      role: 'button', tabIndex: 0, 'aria-label': label,
      title: 'Drag to move · double-click to reset',
      onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onDoubleClick: reset, onKeyDown,
    },
  }
}
