// The steps that are told on the globe. `film(t)` says what the Earth shows at the moment t (see planet.js); places are [latitude, longitude] of today, `piece` is the continent they travel with.
import { line } from './path.js'

const D = Math.PI / 180, PLANET = -400
// the camera over the Earth while the globe opens into a map: keys are [moment, latitude, longitude, height above the ground]. It stays over the same place, whether the ground is round or flat
const over = (flat, keys) => { const way = line(keys); return (t) => { const [la, lo, high] = way(t), roll = 1 - Math.min(.999, flat(t)), a = lo * D * roll, b = la * D * roll, r = 6 / roll; return { at: [PLANET + r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a) - r + 6], turn: a, tilt: b, far: high } } }
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10) } // starts and ends even softer than sm
const on = (lat, lon, o) => ({ at: [PLANET, 0, 0], turn: lon * D, tilt: lat * D, far: 27, tall: 1.28, track: 'go', go: 1, beside: true, ...o })
const look = (lat, lon, far) => ({ turn: lon * D, tilt: lat * D, ...(far ? { far } : {}) })
// the same on the flat map
const map = (lat, lon, far) => ({ x: 6 * lon * D, y: 6 * lat * D, z: 6, turn: 0, tilt: 0, far })
// the plates move on without a stop, at an even speed; they start and end softly
const glide = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))), e = .10; return (x < e ? x * x / (2 * e) : x > 1 - e ? 1 - e - (1 - x) ** 2 / (2 * e) : x - e / 2) / (1 - e) }
const ll = (lat, lon, piece) => ({ ll: [lat, lon], ...(piece ? { piece } : {}) }), from = (a, b = 9) => ({ when: [a, b] })
const point = (where, text, sub, more, o) => ({ ...where, kind: 'point', text, sub, c: '#ff5a4a', more, ...o })
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, mix = (a, b, t) => a + (b - a) * t, span = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)))
const ago = (a) => (a < 1 ? 'Today' : `${Math.round(a / 5) * 5 || 5} million years ago`)

export const APART = '#ffb21a', TOGETHER = '#ff3344', PAST = '#73f2ff'
export const LEGEND = [[APART, 'Move apart'], [TOGETHER, 'Come together'], [PAST, 'Slide past']]

const P = (text, c, ...more) => ({ text, c, more })
export const PLATE_CARDS = {
  PA: P('Pacific Plate', '#2985f2', ['What it carries', 'Almost only **sea floor**. It is the largest plate.'], ['Which way', 'Towards the north-west, up to about 10 cm a year.'], ['At its edges', 'Trenches and volcanoes nearly all round: the **Ring of Fire**.']),
  NA: P('North American Plate', '#f28f33', ['What it carries', 'North America, Greenland and the western half of the North Atlantic floor.'], ['At its edges', 'The **San Andreas Fault** in the west, the Mid-Atlantic Ridge in the east.']),
  SA: P('South American Plate', '#4dc76b', ['What it carries', 'South America and the western half of the South Atlantic floor.'], ['At its edges', 'The Nazca Plate sinks under it. This made the **Andes**.']),
  AF: P('African Plate', '#f2cc40', ['What it carries', 'Africa and the sea floor round it.'], ['Look for', 'It is breaking in two along the **East African Rift Valley**.']),
  SO: P('Somali Plate', '#cc9e26', ['What it is', 'The eastern part of Africa, which is slowly breaking away from the rest.'], ['The border', 'The **East African Rift Valley**. In millions of years a sea may open here.']),
  EU: P('Eurasian Plate', '#9e73eb', ['What it carries', 'Europe and most of Asia.'], ['At its edges', 'India pushes against it: the **Himalayas**. In Iceland it moves away from North America.']),
  IN: P('Indian Plate', '#1ac7b3', ['What it carries', 'India, Pakistan, Sri Lanka and part of the Indian Ocean floor.'], ['Which way', 'North and north-east, about **5 cm** a year.'], ['Exam point', 'NCERT speaks of one **Indo-Australian Plate**. Today many scientists count India and Australia as two plates.']),
  AU: P('Australian Plate', '#eb5c6b', ['What it carries', 'Australia, the south of New Guinea and part of the sea floor round them.'], ['Which way', 'North, about 7 cm a year. It is one of the fastest plates that carry a continent.']),
  AN: P('Antarctic Plate', '#8cbfe0', ['What it carries', 'Antarctica and the sea floor all round it.'], ['Look for', 'Almost all its borders are **ridges**, so it grows.']),
  NZ: P('Nazca Plate', '#d94dbf', ['Where', 'Between the Pacific Plate and South America.'], ['What happens', 'It sinks under South America: **Peru–Chile Trench** and the Andes.']),
  CO: P('Cocos Plate', '#fab38c', ['Where', 'Between Central America and the Pacific Plate.'], ['What happens', 'It sinks under Central America and makes a row of volcanoes there.']),
  CA: P('Caribbean Plate', '#738cff', ['Where', 'Between North and South America. It carries the Caribbean Sea.'], ['Look for', 'The volcanoes of the Lesser Antilles, such as **Mount Pelée**, on its eastern edge.']),
  AR: P('Arabian Plate', '#f578ad', ['What it carries', 'Most of the land of Saudi Arabia and its neighbours.'], ['What happens', 'It moves away from Africa (**Red Sea**) and pushes against Eurasia (**Zagros Mountains**).']),
  PS: P('Philippine Sea Plate', '#59e64d', ['Where', 'East of the Philippines, between Asia and the Pacific Plate.'], ['What happens', 'The Pacific Plate sinks under it: the **Mariana Trench**.']),
  SC: P('Scotia Plate', '#bfd959', ['Where', 'A small plate between South America and Antarctica.']),
  BU: P('Burma Plate', '#f2e699', ['Where', 'A small plate under the Andaman and Nicobar Islands.'], ['What happens', 'The Indian Plate sinks under it: **Barren Island** volcano and the 2004 tsunami.']),
  JF: P('Juan de Fuca Plate', '#99e6e6', ['Where', 'A small plate off the west coast of the USA and Canada.'], ['What happens', 'It sinks under North America and feeds the volcanoes of the Cascades, such as **Mount St. Helens**.']),
}

const drift = (t) => mix(0, 130, sm(.40, .93, t))
const PAN = { age: 200 }
export const DRIFT = [
  {
    title: 'Look at these two coasts', ...on(-4, -14),
    film: (t) => ({ age: drift(t), fix: 'africa', coast: sm(.12, .20, t) * (1 - .75 * sm(.93, 1, t)) }),
    chain: [
      [0, 'This is the Earth today', 'On the left is **South America**. On the right is **Africa**. The wide Atlantic Ocean lies between them.', ll(-10, -20), look(-4, -16, 27.3)],
      [.12, 'Look at the edges', 'The coast of Brazil sticks out. The coast of Africa has a hollow. Do they remind you of **puzzle pieces**?', 'Brazil sticks out', look(-3, -16, 22.9)],
      [.40, 'Let us close the ocean', 'Now we go back in time. The two lands come closer and closer.', ll(-18, -40, 'samerica'), look(-6, -8, 22.9)],
      [.93, 'They fit', 'They fit almost perfectly. The fit is best at the edge of the shallow sea bed, not at the beach.', 'Hollow of Africa', look(-6, 0, 20.7)],
      [1, 'One man asked: why?', 'In 1912 **Alfred Wegener** said: they were once **one** land, and they moved apart. This idea is called **continental drift**.', 'Hollow of Africa', look(-4, 4, 24)],
    ],
    text: ['Maps of the Atlantic show it at once: the two coasts have the same shape. Abraham Ortelius, a map maker, noticed this already in **1596**.', 'In 1912 the German weather scientist **Alfred Wegener** said that the continents had really been together. He called it **continental drift**.'],
    exam: 'The coasts match best at a depth of about 1,000 fathoms (Bullard, 1964), because the real edge of a continent is under the sea.',
    eg: 'Tear a newspaper in two. The edges fit, and the lines of print also run across the tear. The next step looks for that “print”.',
    facts: ['**Ortelius** (1596) was the first to suggest that the continents had been joined.', '**Antonio Pellegrini** drew a map with the lands together.', '**Alfred Wegener** (1912) gave the full theory of continental drift.', '**Bullard** (1964) used a computer to show how well the edges fit.'],
    clock: { name: 'Go back in time', ends: ['Today', '130 million years ago'], say: (t) => ago(drift(t)) },
    marks: [
      point(ll(-7.5, -35, 'samerica'), 'Brazil sticks out', '', [['Look', 'The bulge of Brazil has the same shape as the **Gulf of Guinea** in Africa.'], ['What it proves', 'By itself, not much. It could be chance. So scientists looked for more proof.']], from(.12)),
      point(ll(3.4, 8.6, 'africa'), 'Hollow of Africa', '', [['Name', 'This is the **Gulf of Guinea**.'], ['Exam point', 'The match was tested by computer in 1964 by **Bullard**, at the 1,000-fathom line.']], from(.14)),
      point(ll(-14, -53, 'samerica'), 'South America', '', undefined, from(0, .14)), point(ll(-2, 22, 'africa'), 'Africa', '', undefined, from(0, .14)),
    ],
  },
  {
    title: 'The proof is in the rocks', ...on(-28, 14, { far: 21 }),
    film: (t) => ({ ...PAN, age: mix(130, 200, sm(0, .08, t)), fix: 'africa', proof: [0, sm(.42, .54, t) * (1 - sm(.575, .615, t)), 0, 0], grow: { rock: [span(.015, .13, t), sm(.18, .215, t)], lizard: [span(.195, .355, t), sm(.385, .41, t)], fern: [span(.405, .54, t), sm(.575, .61, t)], ice: [span(.605, .71, t), sm(.795, .835, t), sm(.725, .79, t)], gold: [span(.825, .95, t), 0] } }),
    chain: [
      [0, 'The same rocks on both sides', 'The old rocks of Brazil go on in West Africa, like a line of print across a torn page. They are about 2,000 million years old.', 'Old rocks', look(1, -8, 14.5)],
      [.20, 'The same small animal', '**Mesosaurus** lived in shallow water. It could not swim across an ocean. But its bones are found in Brazil **and** in South Africa.', 'Mesosaurus', look(-31, 6, 12.6)],
      [.40, 'The same plant', '**Glossopteris** was a plant with leaves like a tongue and heavy seeds. The wind could not carry them far. Yet it is found on all these lands, also in **India**.', 'Glossopteris', look(-30, 28, 17)],
      [.60, 'Marks of ice in hot countries', 'Ice sheets leave a special mix of clay and stones: **tillite**. India, Africa and Australia have it. So all of them once lay near the **South Pole**.', 'Tillite in India', look(-44, 30, 19)],
      [.82, 'Gold without a mother rock', 'On the coast of **Ghana** there is gold in the sand, but no rock with gold. The rock is in **Brazil**, just next door at that time.', 'Gold of Ghana', look(9, -9, 11.2)],
      [1, 'So they were together', 'Rocks, animals, plants, ice and gold all tell the same story: these lands were **one**.', ll(-15, 10, 'africa'), look(-24, 14, 25.1)],
    ],
    text: ['A matching shape could be chance. But the rocks, the fossils and the marks of ice match too. This cannot be chance.', 'NCERT gives five proofs: the matching **coasts**, **rocks of the same age** across the ocean, **tillite**, **placer deposits** (gold of Ghana) and **fossils**.'],
    exam: 'Five proofs of continental drift: matching coasts, rocks of the same age, tillite, placer deposits, fossils.',
    eg: 'The **Talcher** beds of Odisha hold this old tillite. India was covered by ice about 300 million years ago.',
    facts: ['**Tillite:** rock made from what glaciers leave behind. In India it lies at the bottom of the **Gondwana** rocks.', 'The Gondwana system of India has matching parts in **six** lands: Africa, Falkland Islands, Madagascar, Antarctica, Australia (and India itself).', '**Mesosaurus** (NCERT): found only in the Southern Cape province of South Africa and in the Iraver formations of Brazil, now 4,800 km apart.', '**Lemurs** live in India, Madagascar and Africa. Some thought of a lost land, “Lemuria”, that joined them.', 'Placer deposit = heavy mineral (gold) collected by water.'],
    marks: [
      point(ll(-5, -40, 'samerica'), 'Old rocks', '', [['What matches', 'A belt of rocks about **2,000 million** years old on the coast of Brazil and in West Africa.'], ['How we know', 'The age of rocks can be measured (radiometric dating).']], from(0, .20)),
      point(ll(-25, -50, 'samerica'), 'Mesosaurus', 'Iraver beds, Brazil', [['What it was', 'A small reptile, about one metre long, that lived in shallow **brackish** (slightly salty) water.'], ['Where NCERT puts it', 'Only two places: the **Southern Cape** province of South Africa and the **Iraver** formations of Brazil.'], ['Today', 'The two places are **4,800 km** apart, with an ocean between them.']], from(.20, .40)),
      point(ll(-32.4, 22.5, 'africa'), 'Southern Cape', 'South Africa', [['What was found', 'The same **Mesosaurus** as in Brazil, in rocks of the same age.'], ['Why it matters', 'It lived in shallow water near the shore. It could not cross an ocean, so the two lands were joined.']], from(.27, .40)),
      point(ll(20, 81, 'india'), 'Glossopteris', '', [['What it was', 'An old plant with leaves shaped like a **tongue**. (Its name means “tongue fern”, but it had seeds, so it was not a true fern.)'], ['Found in', 'India, Africa, Madagascar, South America, Australia, Antarctica.'], ['In India', 'It helped to make our **Gondwana coal**.']], from(.40, .60)),
      point(ll(21.5, 82, 'india'), 'Tillite in India', '', [['What it is', 'Rock made of clay and stones of all sizes, dropped by melting ice.'], ['In India', 'The **Talcher** beds, at the bottom of the Gondwana rocks.'], ['What it proves', 'India once lay near the South Pole.']], from(.60, .82)),
      point(ll(5.5, -1.5, 'africa'), 'Gold of Ghana', '', [['The puzzle', 'Much gold in the sand of the coast, but no rock from which it came.'], ['The answer', 'The rock with gold veins is in **Brazil**. Rivers carried it when the two lands were side by side.'], ['Exam name', '**Placer deposit**.']], from(.82)),
      point(ll(-78, 40, 'antarctica'), 'Antarctica', '', undefined, from(.40, .82)),
    ],
  },
  {
    title: 'Pangaea: all land in one', ...on(12, 14, { far: 25 }),
    film: (t) => ({ age: mix(200, 0, sm(.14, 1, t) * .15 + .85 * Math.max(0, (t - .14) / .86)) }),
    chain: [
      [0, 'All land in one piece', 'About 200 million years ago there was only one huge continent: **Pangaea**. The name means “all Earth”. Round it lay one huge ocean, **Panthalassa**.', 'Pangaea', look(8, 12, 27.3)],
      [.16, 'It breaks in two', 'The north part is **Laurasia**. The south part is **Gondwanaland**. A sea called **Tethys** lies between them in the east.', 'Tethys Sea', look(6, 50, 26.2)],
      [.42, 'India sets out alone', 'India breaks away and begins its long journey to the north.', 'India', look(-14, 48, 25.1)],
      [.58, 'The Atlantic opens', 'South America leaves Africa. Water flows in between: a new **ocean** is born.', ll(-20, -22, 'africa'), look(-4, -8, 26.2)],
      [.78, 'India is almost there', 'The Tethys gets smaller and smaller. Soon India will touch Asia.', 'India', look(12, 62, 26.2)],
      [1, 'The Earth of today', 'And it has not stopped. The continents still move, a few **centimetres** every year.', 'India', look(14, 62, 27.3)],
    ],
    text: ['Pangaea began to break about 200 million years ago. First came two big parts, **Laurasia** in the north and **Gondwanaland** in the south. Then these broke into the continents that we know.'],
    exam: 'Pangaea = all land. Panthalassa = all water. Laurasia (north) and Gondwanaland (south), with the Tethys Sea between them.',
    eg: 'Laurasia: North America, Europe and Asia. Gondwanaland: South America, Africa, Madagascar, **India**, Australia and Antarctica.',
    facts: ['Wegener thought two forces moved the continents: the **pole-fleeing force** (from the spin of the Earth) and the **tidal force** (pull of the Moon and Sun). Both are far too **weak**. This is why his idea was refused at first.', 'He was right that the continents moved, but wrong about **why**. The next steps give the real reason.', 'India was once a neighbour of **Madagascar**, Africa, Antarctica and Australia.'],
    clock: { name: 'Move through time', ends: ['200 million years ago', 'Today'], say: (t) => ago(mix(200, 0, sm(.14, 1, t) * .15 + .85 * Math.max(0, (t - .14) / .86))) },
    marks: [
      point(ll(14, 4, 'africa'), 'Pangaea', '', [['Who named it', 'Alfred Wegener. The word means **all Earth**.'], ['The ocean round it', '**Panthalassa**: all water.']], from(0, .16)),
      point(ll(50, 70, 'eurasia'), 'Laurasia', '', [['What it was', 'The northern part: North America, Europe, Asia.']], from(.14, .42)),
      point(ll(-8, 24, 'africa'), 'Gondwanaland', '', [['What it was', 'The southern part: South America, Africa, Madagascar, India, Australia, Antarctica.'], ['Its name', 'From the **Gondwana** region of central India.']], from(.16, .42)),
      { ...point({ ll: [12, 78] }, 'Tethys Sea', '', [['What it was', 'The sea between Laurasia and Gondwanaland.'], ['What became of it', 'It closed. Its mud and shells were folded up into the **Himalayas**.']], from(.16, .80)) },
      point(ll(21, 78, 'india'), 'India', '', [['The journey', 'From the far south, across the Equator, to Asia.'], ['How fast', 'At its fastest about 15 cm a year. Today about 5 cm a year.']], from(.40)),
      point(ll(-12, -53, 'samerica'), 'South America', '', undefined, from(.56, .8)),
    ],
  },
]

export const SEAFLOOR = {
  title: 'Take the water away', ...on(16, -38, { far: 24 }),
  film: (t) => ({ dry: sm(.03, .34, t) * (1 - sm(.83, .88, t)), cut: span(.87, 1, t) }),
  chain: [
    [0, 'What is under the sea?', 'For a long time people thought that the sea floor was flat and dull. Let us pull the plug.', ll(20, -45), look(16, -40, 27.3)],
    [.14, 'First, a flat shelf', 'Round every continent the sea is shallow. This part is really the drowned **edge of the continent**.', 'Continental shelf', look(38, -62, 15.6), 'Continental shelf'],
    [.36, 'A mountain chain in the middle', 'The longest mountain chain on Earth is under water, with a deep crack along its top.', 'Mid-Atlantic Ridge', look(24, -42, 14.6), 'Mid-ocean ridge'],
    [.50, 'Wide, flat plains', 'On both sides lie deep plains, covered with fine mud. They are the flattest places on Earth.', 'Abyssal plain', look(26, -56, 14.6), 'Abyssal plain'],
    [.64, 'And very deep ditches', 'In the Pacific, long narrow **trenches** run close to the land. The Mariana Trench is about 11 km deep.', 'Mariana Trench', look(17, 143, 15), 'Oceanic trench'],
    [.78, 'Two clues', 'Ridges stand in the **middle** of oceans. Trenches lie at the **edges**. Something is made here, and something is lost there.', 'Peru–Chile Trench', look(-18, -88, 19)],
    [.87, 'Let us cut the Earth open', 'We cut out a piece at the coast of South America, where the **sea floor** meets the **land**. Now you can look at it from the side.', ll(-21, -72.6), look(-20, -72.6, 13.4)],
    [1, 'This is how it looks inside', 'The sea is on the left and the land on the right. Press **Next** to come closer.', null, look(-24, -71, 15.8)],
  ],
  text: ['After the Second World War, ships measured the depth of the oceans with sound. The sea floor turned out to have mountains, plains and trenches.', 'The most surprising find: the rocks of the sea floor are **young**. Nowhere in the big oceans are they older than about 200 million years. Rocks on land can be over 3,000 million years old.'],
  exam: 'Three parts of the ocean floor: continental margins, abyssal plains, mid-ocean ridges.',
  eg: '**Iceland** is a part of the Mid-Atlantic Ridge that stands above the water.',
  facts: ['**Continental margin:** shelf, slope, rise and trench. It is the change from land to deep sea.', '**Abyssal plains** lie between the margins and the ridges. Mud from the land covers them.', '**Mid-ocean ridges** form one connected chain through all oceans. Volcanoes erupt along them.', 'Mud on the sea floor is **thin**. If the floor were as old as the land, the mud would be far thicker.', 'The deepest quakes happen near **trenches**. At ridges the quakes are shallow.'],
  marks: [
    point(ll(43.5, -61), 'Continental shelf', '', [['What it is', 'The shallow, gently sloping edge of a continent, under the sea.'], ['Why it matters', 'Fish, oil and gas. Most of the world’s catch comes from shelves.']], from(.12, .50)),
    point(ll(30, -42), 'Mid-Atlantic Ridge', '', [['What it is', 'An underwater chain of mountains with a deep crack along its top.'], ['How long', 'All ridges together: about **65,000 km**.'], ['What happens', 'Lava comes out here and makes new sea floor.']], from(.34, .64)),
    point(ll(27, -63), 'Abyssal plain', '', [['What it is', 'A very flat part of the deep sea floor, 3 to 6 km down.'], ['Why so flat', 'Fine mud from the land buries the rough rock.']], from(.48, .64)),
    point(ll(13, 144.6), 'Mariana Trench', '', [['How deep', 'About 11 km. Its deepest point is the **Challenger Deep**.'], ['What happens', 'The Pacific Plate sinks here.']], from(.62, .80)),
    point(ll(-23, -71.4), 'Peru–Chile Trench', '', [['What it is', 'The long ditch in front of the Andes, up to 8 km deep.'], ['What happens', 'The Nazca Plate sinks here under South America.']], from(.74, .88)),
    point(ll(20, -157), 'Hawaii', '', [['What it is', 'The tops of huge volcanoes that stand on the sea floor.']], from(.64, .80)),
  ],
}

export const PLATEMAP = {
  title: 'The map of the plates', ...on(12, 60, { far: 25 }), map: true, legend: LEGEND,
  path: over((t) => soft(.012, .115, t), [[0, 4, 14, 21.3], [.010, 4, 14, 21.3], [.115, 6, 12, 46], [.17, 5, 6, 44], [.21, 4, 0, 38], [.49, 4, 0, 38], [.56, -8, -16, 18], [.645, -8, -16, 18], [.71, -18, -80, 17], [.805, -18, -80, 17], [.87, 34, -118, 14], [.955, 34, -118, 14], [1, 4, 0, 38]]),
  film: (t) => ({ flat: soft(.012, .115, t), side: sm(.110, .16, t), borders: sm(.115, .18, t), tint: sm(.17, .25, t), flow: sm(.28, .35, t), move: glide(.31, .97, t) }),
  chain: [
    [0, 'Let us unroll the Earth', 'A globe hides its other side. So we open it into a **flat map**.', ll(4, 14), look(4, 14, 27.3)],
    [.115, 'Where does the ground break?', 'These lines are the borders of the plates. Most earthquakes and volcanoes happen along them.', ll(-25, 70), map(4, 0, 40)],
    [.185, 'Seven big, many small', 'Each colour is one plate. **Click any plate** to learn about it.', 'Indian Plate', map(4, 0, 38), 'Major and minor plates'],
    [.30, 'Whole plates move', 'Now we play the next **12 million years**, slowly. The land rides on its plate. A long arrow means a **fast** plate.', 'Pacific Plate', map(4, 0, 38), 'Plate tectonics'],
    [.49, 'Yellow: moving apart', 'Two plates move away from each other. A gap opens and hot rock fills it: **new sea floor**.', 'Moving apart', map(-8, -16, 18), 'Divergent boundary (constructive)'],
    [.65, 'Red: coming together', 'The sea plate slides **under** South America and is lost. Or two lands collide and fold up.', 'Coming together', map(-18, -80, 17), 'Convergent boundary (destructive)'],
    [.81, 'Blue: sliding past', 'Two plates rub past each other. Nothing is made and nothing is lost, but the ground **shakes**.', 'Sliding past', map(34, -118, 14), 'Transform boundary (conservative)'],
    [1, 'Now explore', 'Click the plates. Can you find the plate that is almost only sea?', 'Pacific Plate', map(4, 0, 38)],
  ],
  text: ['The theory of **plate tectonics** (McKenzie, Parker and Morgan, **1967**) put all these facts together. Continents do not swim through the sea floor. Whole **plates** move, and the continents ride on them.'],
  exam: 'Seven major plates: Pacific, North American, South American, African, Eurasian, Indo-Australian, Antarctic.',
  eg: 'Look at **Iceland**: its west moves with North America, its east with Eurasia.',
  facts: ['Moving apart = **divergent** (constructive). Coming together = **convergent** (destructive). Sliding past = **transform** (conservative).', 'Minor plates to know: **Cocos, Nazca, Arabian, Philippine Sea, Caroline, Fuji, Juan de Fuca**.', 'Slowest: the **Arctic Ridge**, under 2.5 cm a year. Fastest: the **East Pacific Rise** near Easter Island, over 15 cm a year.', 'Speeds were found from the magnetic stripes of the sea floor. Today satellites (**GPS**) measure them.', 'The Earth does not grow: what is made at ridges is lost at trenches.'],
  marks: [
    point(ll(16, 77, 'IN'), 'Indian Plate', '', PLATE_CARDS.IN.more, from(.15, .48)), point(ll(8, -150, 'PA'), 'Pacific Plate', '', PLATE_CARDS.PA.more, from(.15)),
    { ...point(ll(-20, -12, 'SA+AF'), 'Moving apart', '', [['Name', '**Divergent** boundary. The plates grow here.'], ['Example', 'Mid-Atlantic Ridge.']], from(.47, .66)), c: APART }, { ...point(ll(-20, -71, 'SA'), 'Coming together', '', [['Name', '**Convergent** boundary. A plate is used up here.'], ['Example', 'The Peru–Chile Trench and the Andes.']], from(.63, .82)), c: TOGETHER },
    { ...point(ll(35.5, -120, 'NA+PA'), 'Sliding past', '', [['Name', '**Transform** boundary.'], ['Example', 'The San Andreas Fault in California.']], from(.79, .97)), c: PAST },
  ],
}

const trip = (t) => (t < .9 ? mix(140, 0, t / .9) : 0)
export const INDIA = [
  {
    title: 'The long journey of India', ...on(-30, 52, { far: 21 }),
    film: (t) => { const a = trip(t); return { age: a, grow: { lava: a < 67 ? [span(67, 60, a), sm(16, 8, a), .06 + .94 * sm(36, 52, a)] : [0, 0] }, spot: sm(80, 68, a) } },
    chain: [
      [0, 'India starts in the south', 'About 140 million years ago India was part of Gondwanaland. Its neighbours were Africa, Madagascar, Australia and **Antarctica**.', 'India', look(-40, 58, 22.9)],
      [.24, 'It breaks free', 'First India leaves Antarctica and Australia. Later it also leaves **Madagascar**.', 'Madagascar', look(-32, 60, 20.7)],
      [.44, 'A race to the north', 'Now India moves about **15 cm** a year. For a continent this is very fast.', 'India', look(-22, 64, 20.7)],
      [.485, 'It passes over a fire', 'About 66 million years ago India slides over a **hotspot**. Huge floods of lava cover the west: the **Deccan Traps**.', 'Deccan Traps', look(-16, 66, 15.3)],
      [.60, 'It crosses the Equator', 'The sea in front, the **Tethys**, gets smaller. The first touch with Asia comes about 50 million years ago.', 'India', look(4, 74, 19.6)],
      [.76, 'It pushes into Asia', 'India slows down but does not stop. The land in front is folded up into the **Himalayas**.', 'Himalayas', look(22, 80, 16.4)],
      [1, 'And still it moves', 'Today India moves about **5 cm** a year. The Himalayas still rise, and the ground there still shakes.', 'Himalayas', look(20, 80, 18.5)],
    ],
    text: ['India was once a large island south of the Equator. It travelled thousands of kilometres before it met Asia.', 'NCERT: about 140 million years ago India lay as far south as **50° S**. The Tethys Sea lay between India and Asia.'],
    exam: 'Order of events: India leaves Gondwanaland, Deccan Traps (about 66 to 60 million years ago), touch with Asia (about 50 million), rise of the Himalayas.',
    eg: 'The same hotspot still burns. Today it is under the island of **Réunion**, near Mauritius. The Lakshadweep, Maldives and Chagos islands stand on its old track.',
    facts: ['**Deccan Traps:** layer upon layer of basalt over a large part of western India. They weather into **black soil**.', '“Trap” comes from a Swedish word for **stairs**: the hills look like steps.', 'At the time of the lava, India was still **south of the Equator**.', 'The Himalayas began to rise about **40 million** years ago (NCERT).', 'Which lands were next to India? Remember **Madagascar, Africa, Antarctica, Australia**.'],
    clock: { name: 'Move through time', ends: ['140 million years ago', 'Today'], say: (t) => ago(trip(t)) },
    marks: [
      point(ll(22, 79, 'india'), 'India', '', [['Where it was', 'Far south, near Antarctica.'], ['How we know', 'Tiny magnets in old rocks remember how far from the pole they formed (**palaeomagnetism**).']]),
      point(ll(-19, 46.5, 'madagascar'), 'Madagascar', '', [['When they parted', 'About 90 million years ago.']], from(.16, .46)),
      point(ll(-74, 70, 'antarctica'), 'Antarctica', '', undefined, from(0, .28)),
      { ...point(ll(19.5, 75, 'india'), 'Deccan Traps', '', [['What it is', 'Thick floods of basalt lava that came out of long cracks.'], ['When', 'About 66 to 60 million years ago, near the end of the dinosaurs.'], ['Today', '**Black (regur) soil**, good for cotton. Maharashtra, Gujarat, Madhya Pradesh.']], from(.47, .74)), c: '#ff8a1f' },
      { ...point({ ll: [-21, 55.5] }, 'Hotspot', '', [['What it is', 'A place where very hot rock rises from deep below and burns through the plate.'], ['Exam point', 'The hotspot stays. The **plate** moves over it.'], ['Its name', '**Réunion** hotspot.']], from(.42, .60)), c: '#ff8a1f' },
      { ...point({ ll: [22, 80] }, 'Tethys Sea', '', [['What it was', 'The sea between India and Asia.']], from(.28, .58)) },
      point(ll(30.5, 82, 'eurasia'), 'Himalayas', '', [['How', 'India and Asia are both light. Neither sinks, so the rock is folded up.']], from(.72)),
    ],
  },
  {
    title: 'India today: what are its borders?', ...on(16, 80, { far: 15 }), map: true, legend: LEGEND,
    path: over((t) => soft(.012, .12, t), [[0, 16, 80, 13], [.010, 16, 80, 13], [.12, 8, 78, 20], [.18, 8, 78, 20], [.235, 27, 82, 11], [.375, 27, 82, 11], [.435, 11, 92, 10], [.575, 11, 92, 10], [.635, 25, 65, 11], [.775, 25, 65, 11], [.84, 4, 64, 12], [.955, 4, 64, 12], [1, 10, 78, 21]]),
    film: (t) => ({ flat: soft(.012, .12, t), side: sm(.115, .16, t), borders: sm(.10, .17, t), tint: .45 * sm(.10, .17, t), flow: sm(.14, .2, t), move: glide(.17, .97, t) }),
    chain: [
      [0, 'The plate is bigger than India', 'The Indian Plate also carries Sri Lanka, most of Pakistan and a large piece of the Indian Ocean.', 'Indian Plate', map(8, 78, 20)],
      [.18, 'North: it pushes', 'Here India pushes into Asia. Result: the **Himalayas** and many strong earthquakes. We play the next 12 million years.', 'Himalayas', map(27, 82, 11)],
      [.38, 'East: it goes under', 'Near the Andaman Islands the plate **sinks**. Result: Barren Island volcano, and the tsunami of **2004**.', 'Andaman and Nicobar', map(11, 92, 10)],
      [.58, 'West: it slides past', 'In Pakistan and in the Arabian Sea it rubs along its neighbours: Quetta and the **Owen** fault zone.', 'Chaman Fault', map(25, 65, 11)],
      [.78, 'South: it moves apart', 'Here India and Africa move away from each other. New sea floor is made at the **Carlsberg Ridge**.', 'Carlsberg Ridge', map(4, 64, 12)],
      [1, 'All kinds in one plate', 'One plate, and every kind of border. If you know India’s four sides, you know plate tectonics.', 'Indian Plate', map(10, 78, 21)],
    ],
    text: ['NCERT gives the borders of the Indian Plate: the **Himalayas** in the north (continent meets continent), the **Rakinyoma** mountains of Myanmar and the **Java Trench** in the east, the **Kirthar** mountains and the **Makrana** coast in the west, and an **oceanic ridge** towards Antarctica in the south.'],
    exam: 'North: convergent. East: subduction (Andaman, Java Trench). West: transform faults and mountains. South: spreading ridge.',
    eg: 'Quetta 1935, Kashmir 2005, Nepal 2015 and the Sumatra–Andaman quake of 2004 all happened at the edges of this plate.',
    facts: ['**Barren Island** is India’s only active volcano. **Narcondam** is close by.', 'The **Carlsberg Ridge** is part of the Indian Ocean ridge system.', 'NCERT counts India and Australia as one **Indo-Australian Plate**. Newer maps split it in two.', 'Quakes also happen far from the edges, on old cracks inside the plate: **Koyna** 1967, **Latur** 1993, **Bhuj** 2001.'],
    marks: [
      point(ll(17, 78, 'IN'), 'Indian Plate', '', PLATE_CARDS.IN.more), { ...point(ll(28.5, 84, 'EU'), 'Himalayas', '', [['Kind of border', 'Continent meets continent: **convergent**.'], ['Result', 'Fold mountains and strong earthquakes, but almost no volcanoes.']], from(.18)), c: TOGETHER },
      { ...point(ll(10, 92.2, 'BU'), 'Andaman and Nicobar', '', [['Kind of border', 'The Indian Plate sinks under the small **Burma Plate**.'], ['Result', 'Barren Island volcano. The great quake and tsunami of 26 December 2004.']], from(.36)), c: TOGETHER },
      { ...point(ll(30.5, 66.5, 'IN+EU'), 'Chaman Fault', '', [['Kind of border', 'Sliding past: **transform**.'], ['Where', 'Pakistan and Afghanistan, close to Quetta.']], from(.56)), c: PAST }, { ...point(ll(5, 62, 'IN+SO'), 'Carlsberg Ridge', '', [['Kind of border', 'Moving apart: **divergent**.'], ['Result', 'New sea floor in the Arabian Sea and the Indian Ocean.']], from(.76)), c: APART },
    ],
  },
]
