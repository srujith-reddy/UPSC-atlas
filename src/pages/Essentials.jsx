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
        <Link to="/essentials/modern-history" className="atlas-card atlas-card--modern">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Timeline · Modern India</h2>
            <p>1498 to 1950, year by year: Governors-General, wars, treaties, Acts, revolts, reformers, press, education, associations, Congress sessions and the freedom struggle, each with what led to what.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/environment" className="atlas-card atlas-card--env">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Environment &amp; Climate Conventions</h2>
            <p>From 1945 to COP31: every summit, treaty and COP on a timeline and a flowchart showing what led to what, plus every convention in one table.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/defence" className="atlas-card atlas-card--defence">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Defence Technology</h2>
            <p>Missiles, air defence, aircraft, radar, drones, warship projects, DRDO labs, partnerships and arms control: dense reference tables with every PYQ and 2024–26 current affairs.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/practice" className="atlas-card atlas-card--practice">
          <div className="atlas-card__art" aria-hidden>
            <span className="pq-art">
              <span className="pq-art__q" />
              <span className="pq-art__opt" /><span className="pq-art__opt is-ok" />
              <span className="pq-art__opt" /><span className="pq-art__opt" />
            </span>
          </div>
          <div className="atlas-card__body">
            <h2>Practice</h2>
            <p>Timed map games for India and the World, and Polity Recall for every Article, Amendment, Part and Schedule.</p>
            <span className="pill pill--live">Play</span>
          </div>
        </Link>
      </section>
    </div>
  )
}
