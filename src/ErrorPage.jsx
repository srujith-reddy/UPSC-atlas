import { useEffect, useState } from 'react'
import { useRouteError } from 'react-router-dom'

// Shown instead of the router's bare "Unexpected Application Error!" page.
// The usual cause is a new deploy: a tab opened earlier asks for page files that no longer exist
// ("Failed to fetch dynamically imported module"). Then the page reloads itself once to pick up the
// new version; if it already tried in the last half-minute, it asks the visitor to reload instead.

const STAMP = 'upscatlas.reloaded-at'
export const isStaleBuild = (err) =>
  /dynamically imported module|importing a module script failed|error loading dynamically imported|chunkloaderror|failed to fetch/i.test(String(err?.message || err || ''))

// reload once per 30 s at most, so a real outage can't loop
export function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem(STAMP) || 0)
    if (Date.now() - last < 30000) return false
    sessionStorage.setItem(STAMP, String(Date.now()))
  } catch { /* private mode: still try once */ }
  window.location.reload()
  return true
}

export default function ErrorPage() {
  const err = useRouteError()
  const stale = isStaleBuild(err)
  const [reloading, setReloading] = useState(false)
  useEffect(() => { if (stale && reloadOnce()) setReloading(true) }, [stale])
  const msg = String(err?.message || err?.statusText || err || '')

  return (
    <main className="errpg" role="alert">
      <div className="errpg__card">
        <div className="errpg__logo" aria-hidden>
          <svg viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#10b981" /><path d="M9 22 L16 8 L23 22 Z" fill="#07090d" /></svg>
        </div>
        {stale ? (
          <>
            <h1>{reloading ? 'Updating UPSCAtlas…' : 'UPSCAtlas has been updated'}</h1>
            <p>{reloading
              ? 'A newer version came out while this tab was open. Loading it now.'
              : 'A newer version came out while this tab was open. Please reload the page to continue; nothing you saved is lost.'}</p>
          </>
        ) : (
          <>
            <h1>Something went wrong</h1>
            <p>This page hit a problem while loading. Please reload; if it keeps happening, go back to the home page and try again. Nothing you saved is lost.</p>
          </>
        )}
        <div className="errpg__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>↻ Reload the page</button>
          <a className="btn" href="/">Go to home</a>
        </div>
        {!stale && msg && (
          <details className="errpg__details">
            <summary>Technical details</summary>
            <code>{msg}</code>
          </details>
        )}
      </div>
    </main>
  )
}
