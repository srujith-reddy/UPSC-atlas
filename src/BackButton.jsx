import { useNavigate } from 'react-router-dom'

// Goes to the page you came from; on a page opened from a link, to the page above it.
export default function BackButton({ pathname }) {
  const navigate = useNavigate()
  const goBack = () => {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1)
    else navigate(pathname.replace(/\/[^/]+\/?$/, '') || '/')
  }
  return (
    <button type="button" className="backbtn" onClick={goBack} aria-label="Go back" title="Back">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 18l-6-6 6-6" />
      </svg>
      <span>Back</span>
    </button>
  )
}
