import { useEffect, useRef } from 'react'

const DISMISSED = 'upscatlas.desktopModeDismissed'

export default function DesktopModePrompt() {
  const dialog = useRef(null)

  useEffect(() => {
    const mobile = navigator.userAgentData?.mobile ||
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
    if (!mobile) return
    try {
      if (sessionStorage.getItem(DISMISSED)) return
    } catch { /* storage may be disabled */ }
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  const rememberDismissal = () => {
    try { sessionStorage.setItem(DISMISSED, '1') } catch { /* storage may be disabled */ }
  }

  return (
    <dialog ref={dialog} className="desktop-mode-prompt" onClose={rememberDismissal}
      aria-labelledby="desktop-mode-title" aria-describedby="desktop-mode-description">
      <h2 id="desktop-mode-title">Turn on desktop mode</h2>
      <p id="desktop-mode-description">Open your browser’s menu and select Desktop site or Request Desktop Website.</p>
      <form method="dialog">
        <button className="btn btn--primary">Continue</button>
      </form>
    </dialog>
  )
}
