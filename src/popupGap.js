// One rule for every pop-up that comes by itself (sign-up, support, review): after one has been on screen,
// none of them comes for the next 20 minutes, in any tab. Whatever became due meanwhile waits for its turn.
// Pop-ups the person opens themself are not held back.
export const GAP_MS = 20 * 60_000
const KEY = 'upscatlas.popupAt'

let spare = 0 // private mode can refuse storage
const last = () => { try { return Math.max(spare, Number(localStorage.getItem(KEY)) || 0) } catch { return spare } }

/** A pop-up has just opened or closed: the 20 minutes start again. */
export function popupSeen() {
  spare = Date.now()
  try { localStorage.setItem(KEY, String(spare)) } catch { /* kept in spare */ }
}
/** May a pop-up come now? */
export function popupFree() {
  const since = Date.now() - last()
  return since < 0 || since >= GAP_MS // below 0: the computer's clock was set back
}
