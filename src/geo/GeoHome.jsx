import { Link } from 'react-router-dom'
import './home.css'

// The front page of Geography: one card for each 3D story.
const STORIES = [
  ['earth-and-sun', 'The Earth and the Sun', 'Start here. See the planets, why the Earth leans, how it spins and goes round the Sun, and why seasons come.', 11],
  ['latitude-longitude', 'Latitude, longitude and time', 'Cut the Earth open, see what the angles mean, then work out time zones, the date line and the seasons.', 20],
  ['inside-the-earth', 'Inside the Earth', 'Cut the Earth open and meet its layers. Then feel an earthquake, and see how its waves found the liquid core.', 17],
  ['plates', 'Moving continents and plates', 'See the continents drift, stand in Kenya as the ground splits, and watch how mountains, volcanoes, islands and oceans are made.', 28],
  ['atmosphere', 'Layers of the atmosphere', 'Climb from rain clouds to the aurora. Follow the air as it thins and discover why temperature changes direction three times.', 12],
  ['volcano', 'How a volcano works', 'Open a mountain, watch magma form and rise, and see it erupt. With volcanoes to know on the map.', 11],
  ['volcano-types', 'Kinds of volcano', 'Shield, composite, cinder cone, lava dome, caldera and fissure. See how runny and sticky lava move.', 17],
  ['magma-bodies', 'Magma below the ground', 'How a batholith, dyke, sill, laccolith, lopolith and phacolith form, and how rain brings them to light.', 11],
]
export default function GeoHome() {
  return (
    <div className="page geo-home">
      <section className="hero hero--sm">
        <h1 className="display">Geography in 3D</h1>
        <p className="lede">See how the Earth works, one step at a time. Turn it, zoom in and press Next. You do not need to know any geography before you start.</p>
      </section>
      <section className="geo-home__grid">
        {STORIES.map(([id, title, text, steps]) => (
          <Link key={id} to={`/geography/${id}`}>
            <img src={`/geo/cards/${id}.webp`} width="960" height="640" alt="" />
            <div><h2>{title}</h2><p>{text}</p><span>{steps} steps, then questions to test yourself</span></div>
          </Link>
        ))}
      </section>
    </div>
  )
}
