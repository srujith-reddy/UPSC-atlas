import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const positions = new Map()

export function useRouteScroll(scope, container) {
  const { key, pathname, state } = useLocation()
  const navigation = useNavigationType()
  const previous = useRef(null)
  const entry = `${scope}:${key}`

  useLayoutEffect(() => {
    const element = container ? container.current : document.scrollingElement
    if (!element) return
    const target = container ? element : window
    const prior = previous.current
    previous.current = { entry, pathname }
    const saved = navigation === 'POP' ? positions.get(entry) : undefined
    // a page's own URL updates keep the scroll: replaces, and pushes marked { keepScroll } (a sheet opened over the page)
    const keepPosition = (navigation === 'REPLACE' || (navigation === 'PUSH' && state?.keepScroll)) && prior?.pathname === pathname
    let observer
    let timeout
    let pending = false

    const save = () => {
      if (pending) return
      positions.set(entry, element.scrollTop)
      if (positions.size > 250) positions.delete(positions.keys().next().value)
    }
    const stop = () => {
      pending = false
      observer?.disconnect()
      clearTimeout(timeout)
    }
    const restore = () => {
      target.scrollTo({ top: saved, behavior: 'instant' })
      if (Math.abs(element.scrollTop - saved) <= 1) stop()
    }

    if (saved !== undefined) {
      pending = true
      restore()
      if (pending) {
        // A lazy page or a question bank can grow after the history entry renders.
        observer = new ResizeObserver(restore)
        const content = container ? element.firstElementChild : document.querySelector('.main')
        observer.observe(content ?? element)
        timeout = setTimeout(stop, 3000)
      }
    } else if (!keepPosition && prior?.entry !== entry) {
      target.scrollTo({ top: 0, behavior: 'instant' })
    }

    save()
    target.addEventListener('scroll', save, { passive: true })
    target.addEventListener('pointerdown', stop)
    target.addEventListener('wheel', stop, { passive: true })
    target.addEventListener('keydown', stop)
    return () => {
      stop()
      target.removeEventListener('scroll', save)
      target.removeEventListener('pointerdown', stop)
      target.removeEventListener('wheel', stop)
      target.removeEventListener('keydown', stop)
    }
  }, [container, entry, navigation, pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  return navigation === 'POP' && positions.has(entry)
}

const views = new Map()

export function useHistoryView(scope, initial, keepOnReplace = false) {
  const { key, state } = useLocation()
  const navigation = useNavigationType()
  const entry = `${scope}:${key}`
  const [view, setView] = useState(() => ({ entry, value: views.get(entry) ?? initial }))
  if (view.entry !== entry) {
    setView({
      entry,
      // the page's own URL updates carry the view over: replaces, and sheets pushed over the page ({ keepScroll })
      value: views.get(entry) ?? (keepOnReplace && (navigation === 'REPLACE' || (navigation === 'PUSH' && state?.keepScroll)) ? view.value : initial),
    })
  }
  useLayoutEffect(() => {
    views.set(view.entry, view.value)
    if (views.size > 250) views.delete(views.keys().next().value)
  }, [view])
  const update = (next) => setView((current) => ({
    entry,
    value: typeof next === 'function' ? next(current.value) : next,
  }))
  return [view.value, update]
}
