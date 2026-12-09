import { Link } from 'react-router-dom'
import { useLiveVisitors } from '../liveVisitors.js'

export default function Essentials() {
  const live = useLiveVisitors()
  return (
    <div className="page essentials">
      <section className="hero hero--sm">
        <p className="eyebrow">Essentials</p>
        <h1 className="display">Atlas</h1>
        <p className="lede">
          Interactive maps and historical timelines for India and the World.
        </p>
        {live > 0 && (
          <p className="live-count" aria-live="polite">
            <span className="live-count__dot" aria-hidden />
            {live.toLocaleString('en-IN')} {live === 1 ? 'person' : 'people'} on UPSCAtlas now
          </p>
        )}
      </section>
      <section className="atlas-grid">
        <Link to="/essentials/maps" className="atlas-card atlas-card--india">
          <div className="atlas-card__art" aria-hidden>
            <img className="atlas-card__outline" src="/art/essentials-world.svg" alt="" />
          </div>
          <div className="atlas-card__body">
            <h2>Map</h2>
            <p>Explore India’s state profiles, rivers, passes and protected areas. Switch to World for countries, oceans, seas, straits, rivers, lakes and landforms.</p>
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
      <section className="module-list essentials__games" aria-label="Games">
        <Link to="/essentials/games" className="module module--live">
          <span>Games</span><span className="pill pill--live">Play</span>
        </Link>
      </section>
    </div>
  )
}
