import { useEffect, useState } from 'react'

// How much of each practice topic has been covered: which items have been asked in a round and which were answered
// right at least once. Kept in this browser. Keys: `map:<region>:<layerId>` and `polity:<module>:<chapterId>`.
// { [key]: { total, asked: [item], right: [item] } }

const KEY = 'upscatlas.practice.coverage.v1'
const EVENT = 'upscatlas:coverage'

function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
function write(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVENT))
}

export function recordAsked(key, item, correct) {
  const all = read()
  const c = all[key] || { total: 0, asked: [], right: [] }
  if (!c.asked.includes(item)) c.asked.push(item)
  if (correct && !c.right.includes(item)) c.right.push(item)
  all[key] = c
  write(all)
}

// remember how many items a topic has (map layers are only counted once their features load)
export function setTotal(key, total) {
  const all = read()
  if (all[key]?.total === total) return
  all[key] = { asked: [], right: [], ...all[key], total }
  write(all)
}

export function useCoverage() {
  const [v, setV] = useState(read)
  useEffect(() => {
    const on = () => setV(read())
    window.addEventListener(EVENT, on)
    window.addEventListener('storage', on)
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener('storage', on) }
  }, [])
  return v
}

// sum over several keys: { total, asked, right } counts (asked capped at total)
export function sumCoverage(cov, keys, totals = {}) {
  let total = 0, asked = 0, right = 0
  for (const k of keys) {
    const c = cov[k]
    const t = totals[k] ?? c?.total ?? 0
    total += t
    asked += Math.min(c?.asked.length || 0, t || Infinity)
    right += Math.min(c?.right.length || 0, t || Infinity)
  }
  return { total, asked, right }
}

export function CoverageBar({ c, label = 'asked', compact }) {
  if (!c.total) return null
  const pa = Math.round((c.asked / c.total) * 100), pr = Math.round((c.right / c.total) * 100)
  return (
    <span className={`cov${compact ? ' cov--compact' : ''}`} title={`${c.asked} of ${c.total} ${label} · ${c.right} answered right`}>
      <span className="cov__bar" aria-hidden><i className="cov__asked" style={{ width: `${pa}%` }} /><i className="cov__right" style={{ width: `${pr}%` }} /></span>
      <span className="cov__txt">{compact ? `${c.asked}/${c.total}` : <><b>{c.asked}</b> of {c.total} {label} · <b>{c.right}</b> right</>}</span>
    </span>
  )
}
