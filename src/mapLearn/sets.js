import { useEffect, useState } from 'react'

// The lessons of every map layer are built files: public/data/map-learn (scripts/build_map_learn.mjs).
const files = new Map()
const load = (name) => {
  if (!files.has(name)) files.set(name, fetch(`/data/map-learn/${name}.json`).then((r) => { if (!r.ok) throw new Error(name); return r.json() }).catch((e) => { files.delete(name); throw e }))
  return files.get(name)
}

/** A set in the same form as a module of the course: lessons know their module, places their lesson. */
const ready = new Map()
async function loadSet(id) {
  const set = await load(id)
  if (ready.has(id)) return ready.get(id)
  const m = { ...set, title: set.title.replace(/ \([^)]*\)$/, '').replace('State / UT boundaries', 'States and Union Territories') }
  m.lessons = set.lessons.map((x) => {
    const l = { ...x, path: x.id, module: m, built: true }
    const place = (p) => ({ ...p, key: `${l.id}|${p.layer}|${p.name}`, label: p.label || p.name, where: p.where || '', lesson: l })
    l.places = x.places.map(place)
    if (x.others) l.others = x.others.map(place)
    return l
  })
  ready.set(id, m)
  return m
}

function useLoaded(fn, key) {
  const [state, setState] = useState({})
  useEffect(() => {
    if (!key) return
    let here = true
    fn(key).then((value) => here && setState({ key, value }), () => here && setState({ key, failed: true }))
    return () => { here = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return state.key === key ? state : {}
}
export const useIndex = () => useLoaded(load, 'index')
export const usePictures = (region) => useLoaded(load, `pictures-${region}`)
export const useMore = (on) => useLoaded(load, on ? 'first-more' : '')
export const useSet = (id) => useLoaded(loadSet, id)
/** "india.passes.3" and "india.passes-test" belong to "india.passes". */
export const setIdOf = (path) => /^(india|world)\.[\w-]+?(?=\.\d+$|-test$|$)/.exec(path)?.[0] || ''
