import { Link } from 'react-router-dom'

export default function Essentials() {
  return (
    <div className="page">
      <section className="hero hero--sm">
        <p className="eyebrow">Essentials</p>
        <h1 className="display">Atlas</h1>
        <p className="lede">
          Interactive maps and historical timelines for India and the World.
        </p>
      </section>
      <section className="atlas-grid">
        <Link to="/essentials/maps" className="atlas-card atlas-card--india">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Map</h2>
            <p>India and the World in one map, switched with the India / World tabs inside. India: National Parks, Tiger
              Reserves, Biosphere Reserves and Ramsar sites with boundaries; rivers, lakes, ranges, plateaus, peaks, passes
              and dams; state profiles. World: countries and capitals, seas, gulfs and straits, major rivers and lakes,
              mountain ranges, deserts and plateaus.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/timeline" className="atlas-card atlas-card--timeline">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>Timeline · Ancient &amp; Medieval India</h2>
            <p>Parallel timelines of every kingdom and ruler, region by region, with arrows for invasions, wars, marriage
              alliances, trade and embassies. A layer of events (religion, battles, travellers, coins, pottery, monuments, texts) with an event player, kingdom maps, and every period split into political, economic,
              social, religious and cultural sections.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
      </section>
    </div>
  )
}
