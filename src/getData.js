import { useEffect, useState } from 'react'

// The site's data files (public/data): each is fetched and parsed once per visit, so coming back to a page is instant.
// A flaky network is retried; a file that still fails is forgotten, so the next page that needs it tries again.
const asked = new Map()
const ready = new Map()

// for files that change with each update of the site
export const FRESH = { fresh: true }

export function getData(url, { tries = 3, fresh = false } = {}) {
  if (!asked.has(url)) {
    const load = async () => {
      for (let i = 1; ; i++) {
        try {
          // fresh: check with the server that the browser's stored copy is still the latest
          const response = await fetch(url, fresh ? { cache: 'no-cache' } : undefined)
          if (!response.ok) throw new Error(`${url}: ${response.status}`)
          const data = await response.json()
          ready.set(url, data)
          return data
        } catch (error) {
          if (i >= tries) throw error
          await new Promise((r) => setTimeout(r, 600 * i))
        }
      }
    }
    asked.set(url, load().catch((error) => { asked.delete(url); throw error }))
  }
  return asked.get(url)
}

// [data, failed]: data is there on the first render when the file was already loaded in this visit
export function useData(url, options) {
  const [state, setState] = useState(() => ({ url, data: ready.get(url) ?? null, failed: false }))
  useEffect(() => {
    if (ready.has(url)) { setState((s) => (s.url === url && s.data ? s : { url, data: ready.get(url), failed: false })); return }
    let live = true
    getData(url, options).then((data) => { if (live) setState({ url, data, failed: false }) })
      .catch(() => { if (live) setState({ url, data: null, failed: true }) })
    return () => { live = false }
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps
  return state.url === url ? [state.data, state.failed] : [ready.get(url) ?? null, false]
}
