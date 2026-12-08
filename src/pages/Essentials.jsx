import { Link } from 'react-router-dom'

export default function Essentials() {
  return (
    <div className="page essentials">
      <section className="hero hero--sm">
        <p className="eyebrow">Essentials</p>
        <h1 className="display">Atlas</h1>
        <p className="lede">
          Interactive maps and historical timelines for India and the World.
        </p>
      </section>
      <section className="atlas-grid">
        <Link to="/essentials/maps" className="atlas-card atlas-card--india">
          <div className="atlas-card__art" aria-hidden>
            <svg className="atlas-card__outline" viewBox="0 0 160 68" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M7 14l10-5 13 1 6-4 13 2 8 7-7 5-4 7-8 2-2 6-8-3-1-5-7-2-3-6-8-1z M36 34l10-2 12 5 4 7-6 6-2 7-7 8-5-7-2-8-5-7z M53 6l8-3 10 4-3 8-8 3-4-4z M70 20l4-8 12 1 8-8 11 4 12-2 11 3 11-2 14 5-7 6-9-1-4 6-6 2-5 8-6-5-6 2-5 9-7-2-2-8-8-4-9 1z M74 27l11 1 7 6 7 2-5 10-5 2-4 10-8-5-2-8-6-7z M110 33l6 4 4 5-2 4-6-6z M130 45l10-5 6 4 3 8-3 6-13 1-7-5z M150 58l5-2-2 8-4 2z M100 48l2 3-2 7-2-4z" />
            </svg>
          </div>
          <div className="atlas-card__body">
            <h2>Map</h2>
            <p>Explore India’s state profiles, rivers, passes and protected areas. Switch to World for countries, rivers, lakes and landforms.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/timeline" className="atlas-card atlas-card--timeline">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Timeline · Ancient &amp; Medieval India</h2>
            <p>Explore kingdoms, rulers and events in Political and Detailed timelines, with kingdom maps and study notes.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
      </section>
    </div>
  )
}
