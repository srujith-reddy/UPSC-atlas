import { Link } from 'react-router-dom'

export default function EssentialsGames() {
  return (
    <div className="page">
      <section className="hero hero--sm">
        <p className="eyebrow"><Link to="/essentials">Essentials</Link></p>
        <h1 className="display">Games</h1>
      </section>
      <section className="module-list" aria-label="Available games">
        <Link to="/essentials/maps/india/game" className="module module--live">
          <span>Map Game · India</span><span className="pill pill--live">Play</span>
        </Link>
        <Link to="/essentials/maps/world/game" className="module module--live">
          <span>Map Game · World</span><span className="pill pill--live">Play</span>
        </Link>
        <Link to="/essentials/games/polity" className="module module--live">
          <span>Polity Recall</span><span className="pill pill--live">Play</span>
        </Link>
      </section>
    </div>
  )
}
