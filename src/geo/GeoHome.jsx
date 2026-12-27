import { Link } from 'react-router-dom'
import './home.css'

// The front page of Geography: one card for each 3D story, in groups.
// a card: [address, title, text, steps, the joke at the end of the card]
const GROUPS = [
  { title: 'The Earth', lead: 'Start here: where we are, how we measure it and what is inside.', cards: [
    ['earth-and-sun', 'The Earth and the Sun', 'Start here. See the planets, why the Earth leans, how it spins and goes round the Sun, and why seasons come.', 11, 'The Earth leans 23½° and still gets more done than my timetable. 😴'],
    ['latitude-longitude', 'Latitude, longitude and time', 'Cut the Earth open, see what the angles mean, then work out time zones, the date line and the seasons.', 20, 'IST is five and a half hours ahead of Greenwich. Indian Stretchable Time is ahead of nobody. ⏰'],
    ['inside-the-earth', 'Inside the Earth', 'Cut the Earth open and meet its layers. Then feel an earthquake, and see how its waves found the liquid core.', 17, 'The deepest hole ever drilled is about 12 km. Still deeper than my revision. 🕳️'],
    ['plates', 'Moving continents and plates', 'See the continents drift, stand in Kenya as the ground splits, and watch how mountains, volcanoes, islands and oceans are made.', 28, 'Plates move a few centimetres a year. So does my syllabus. 🐢'],
  ] },
  { title: 'Rocks and minerals', lead: 'What the ground is made of, and how one rock turns into another.', cards: [
    ['minerals', 'Minerals: why are they all different?', 'Cut a stone open and go down to its atoms. See how minerals form, how to tell them apart, and how ores collect.', 12, 'Diamond is 10 on the hardness scale. Prelims is 11. 💎'],
    ['igneous', 'Igneous rocks: born of fire', 'Watch magma cool inside and outside the Earth. See why grains are big or tiny, why basalt is dark, and how the Deccan was built.', 8, 'Basalt cools down fast. I need three days after an answer key. 🥵'],
    ['sedimentary', 'Sedimentary rocks: made in layers', 'Follow a broken piece from the mountain to the sea. See sand become stone, shells become limestone and a forest become coal.', 20, 'Built slowly, layer by layer, under pressure. So, an aspirant. 📚'],
    ['metamorphic', 'Metamorphic rocks: changed, not melted', 'Begin with clay that becomes a brick. Then take a rock down into heat and pressure. See limestone become marble, and why slate splits into sheets.', 9, 'Heat and pressure changed it, but it never melted. Be like marble. 😎'],
    ['rock-cycle', 'The rock cycle', 'One land with a volcano, a river and a sea. Follow the rock all the way round, and see how any rock can become any other.', 9, 'Goes round and round and never ends. Like “revision starts on Monday”. 🔁'],
  ] },
  { title: 'Volcanoes', lead: 'How magma rises, erupts, or gets stuck on the way.', cards: [
    ['volcano', 'How a volcano works', 'Open a mountain, watch magma form and rise, and see it erupt. With volcanoes to know on the map.', 11, 'Quiet for years, then erupts without warning. Like relatives on result day. 🌋'],
    ['volcano-types', 'Kinds of volcano', 'Shield, composite, cinder cone, lava dome, caldera and fissure. See how runny and sticky lava move.', 17, 'Shield volcanoes are calm and wide. Composite ones have seen the cut-off. 😤'],
    ['magma-bodies', 'Magma below the ground', 'How a batholith, dyke, sill, laccolith, lopolith and phacolith form, and how rain brings them to light.', 11, 'Batholith, laccolith, lopolith. For complaints, please contact the Greeks. 🏛️'],
  ] },
]

// rows of three; a short last row is widened, so that no group ends with a gap
const isWide = (i, n) => (n % 3 === 1 ? i >= n - 4 : n % 3 === 2 && i >= n - 2)

export default function GeoHome() {
  let number = 0
  return (
    <div className="page geo-home">
      <section className="hero hero--sm">
        <h1 className="display">Geography in 3D</h1>
        <p className="lede">See how the Earth works, one step at a time. Turn it, zoom in and press Next. You do not need to know any geography before you start.</p>
      </section>
      {GROUPS.map(({ title: group, lead, cards }) => (
        <section key={group} className="geo-home__group" aria-label={group}>
          <header><h2>{group}</h2><p>{lead}</p></header>
          <div className="geo-home__grid">
            {cards.map(([id, title, text, steps, joke], i) => (
              <Link key={id} to={`/geography/${id}`} className={isWide(i, cards.length) ? 'is-wide' : undefined}>
                <img src={`/geo/cards/${id}.webp`} width="960" height="640" alt="" loading={group === GROUPS[0].title ? undefined : 'lazy'} />
                <div><h3>{++number}. {title}</h3><p>{text}</p><span>{steps} steps, then questions</span><em>{joke}</em></div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <aside className="geo-home__end">
        <h2>End of Claude limit 🤖</h2>
        <p>More chapters were planned. Then the AI got tired before the aspirant did. Your limit has not been reached yet, so back to work. 😅</p>
        <Link className="btn btn--primary" to="/prelims/active-recall/geography">Revise Geography</Link>
      </aside>
    </div>
  )
}
