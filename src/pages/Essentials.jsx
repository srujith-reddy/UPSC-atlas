import { Link } from 'react-router-dom'

export default function Essentials() {
  return (
    <div className="page">
      <section className="hero hero--sm">
        <p className="eyebrow">Essentials</p>
        <h1 className="display">Atlas</h1>
        <p className="lede">
          Interactive maps built from official and open geodata, with every boundary labelled by its source.
        </p>
      </section>
      <section className="atlas-grid">
        <Link to="/essentials/maps/india" className="atlas-card atlas-card--india">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>India</h2>
            <p>National Parks, Tiger Reserves, Biosphere Reserves and Ramsar sites with boundaries. Rivers, lakes,
              ranges, plateaus, peaks, passes and dams.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
        <Link to="/essentials/maps/world" className="atlas-card atlas-card--world">
          <div className="atlas-card__art" aria-hidden />
          <div className="atlas-card__body">
            <h2>World</h2>
            <p>Countries and capitals, seas, gulfs and straits, major rivers and lakes, mountain ranges, deserts and
              plateaus.</p>
            <span className="pill pill--live">Open</span>
          </div>
        </Link>
      </section>
    </div>
  )
}
