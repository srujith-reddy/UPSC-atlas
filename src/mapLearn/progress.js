import { useState, useSyncExternalStore } from 'react'

// Finished lessons and module tests, kept on this device: { 'seas-arabia': { at, right, of } }
const KEY = 'upscatlas.mapLearn'
// lessons left part of the way: { path: { seed, before, at, right, of, far } }, far from 0 to 1; gone when the lesson is finished
const HALF = 'upscatlas.mapLearnHalf'
const listeners = new Set()
let cache = null, half = null
const read = (key = KEY) => { try { return JSON.parse(localStorage.getItem(key)) || {} } catch { return {} } }
const get = () => (cache ??= read())
export function saveDone(path, right, of) {
  cache = { ...read(), [path]: { at: Date.now(), right, of } }
  try { localStorage.setItem(KEY, JSON.stringify(cache)) } catch { /* private mode: kept until the page closes */ }
  saveHalf(path, null)
}
export const getHalf = () => (half ??= read(HALF))
export function saveHalf(path, value) {
  const { [path]: _, ...rest } = { ...getHalf(), ...read(HALF) }
  half = value ? { ...rest, [path]: value } : rest
  try { localStorage.setItem(HALF, JSON.stringify(half)) } catch { /* private mode */ }
  listeners.forEach((f) => f())
}
const subscribe = (f) => {
  const other = (e) => { if (e.key === KEY || e.key === HALF) { cache = null; half = null; f() } }
  listeners.add(f); window.addEventListener('storage', other)
  return () => { listeners.delete(f); window.removeEventListener('storage', other) }
}
export const useDone = () => useSyncExternalStore(subscribe, get)
export const useHalf = () => useSyncExternalStore(subscribe, getHalf)

// whether helping rivers, ranges and seas are drawn; remembered on this device
export function useHelp() {
  const [on, setOn] = useState(() => { try { return localStorage.getItem('upscatlas.mapLearnHelp') !== 'off' } catch { return true } })
  return [on, (v) => { setOn(v); try { localStorage.setItem('upscatlas.mapLearnHelp', v ? 'on' : 'off') } catch { /* private mode */ } }]
}
