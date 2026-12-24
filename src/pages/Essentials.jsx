import { Link } from 'react-router-dom'
import { useLiveVisitors } from '../liveVisitors.js'

export default function Essentials() {
  const live = useLiveVisitors()
  return (
    <div className="page essentials">
      <section className="hero hero--sm">
        <p className="eyebrow">Maps and timelines</p>
        <h1 className="display">Essentials</h1>
        <p className="lede">
          Interactive maps, history and environment timelines, a defence handbook, economy, polity and science step by step, and look-alikes that UPSC swaps.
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
        <Link to="/essentials/economy" className="atlas-card atlas-card--economy">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Economy: what leads to what</h2>
            <p>RBI raises the repo rate, the rupee falls, the monsoon fails: what happens next? 26 changes, step by step and both ways, with the reason for each step, UPSC’s traps and a quick test.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/polity" className="atlas-card atlas-card--polity">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Polity: how it works</h2>
            <p>How does a Bill pass, a judge go, or an Emergency begin? 29 processes, step by step, with the Article, the majority and a real case beside each step. Plus a vote calculator and a quick test.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/science" className="atlas-card atlas-card--science">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Science: how it works</h2>
            <p>How does a vaccine teach the body, a chatbot answer, or a satellite stay up? 37 topics in moving pictures, step by step, with what each can and can’t do, India’s projects, the trap and a quick test.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/look-alikes" className="atlas-card atlas-card--lookalikes">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Look-alikes</h2>
            <p>Money Bill or Finance Bill? El Niño or La Niña? Chaitya or vihara? 52 sets that UPSC swaps, side by side in pictures: bills, writs, temples, LPG and LNG, the colours of hydrogen. With a line to remember, the trap and a quick game.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
      </section>
    </div>
  )
}
