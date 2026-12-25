import { LAND as VALLEY, walk } from './land.js'
import { line as smooth } from './path.js'
import { DRIFT, INDIA, PLATEMAP, SEAFLOOR } from './planet-steps.js'
import { DAL } from './dal.js'
import { GAP, ORDER } from './world.js'

// Plates that meet, and the mountains they make. In every step the picture tells the story: `chain` is [moment, name, sentence, what it points at (the name of a label, or a place), camera];
// a label with `more` opens a card. The notes in `text` and `facts` say the same again, for reading later.
const on = (name, o) => ({ at: [ORDER.indexOf(name) * GAP + (o?.x ?? 0), o?.y ?? -2.9, o?.z ?? 0], turn: .40, tilt: .27, far: 29.5, tall: 1.42, track: 'go', go: 1, ...o })
const layer = (where, text, sub, c, more, o) => ({ ...where, kind: 'layer', text, sub, c, more, ...o }), point = (where, text, sub, more, o) => ({ ...where, kind: 'point', text, sub, c: '#ff5a4a', more, ...o }), move = (where, text, o) => ({ ...where, kind: 'move', text, ...o })
const line = (where, text, sub, more, o) => ({ ...where, kind: 'line', text, sub, c: '#ffd21f', more, ...o })
const OCEAN = '#5b6672', LAND = '#d6a58c', MELT = '#ff8a1f', MANTLE = '#7d9a5c', BED = '#e6cf9c', from = (a, b = 9) => ({ when: [a, b] })

const ASTHENO = [['What it is', 'The **asthenosphere**: hot, weak rock below the plates. It is solid, but it flows very slowly.'], ['Why it matters', 'The stiff plates slide on it.'], ['Exam point', 'It is not a sea of liquid. Only a small part of it is melted.']]

const BLOCKS = [
  {
    title: 'What is a plate?', joined: true, ...on('andes', { go: .10, far: 31 }),
    chain: [[0, 'The ground is not one piece', 'The hard outer skin of the Earth is broken into huge pieces, like the shell of a boiled egg that has cracked.', { p: [0, -1.5] }], [.02, 'Each piece is a plate', 'Each piece is called a **plate**. It is about 100 km thick. It can carry land, or sea floor, or both.', 'A plate that carries land', { x: 1.5, far: 27 }], [.04, 'Under it: hot, soft rock', 'Below the plates the rock is so hot that it is soft. It is not liquid, but it **flows** very slowly.', 'Hot, soft rock', { x: -1, y: -1, far: 25 }], [.07, 'So the plates move', 'On this soft rock the plates slide a few **centimetres a year**. That is as fast as your nails grow.', 'A plate that carries sea', { x: -1, far: 27 }], [.10, 'What if two plates meet?', 'One may go under the other. Or both may crumple up. Volcanoes, islands and mountains are made in this way. Press **Next** to see it.', { p: [-1.6, -1.6] }]],
    text: ['The hard skin is the crust together with the stiff top part of the mantle. Its name is the **lithosphere**. The soft rock below it is the **asthenosphere**.'],
    exam: 'Plate = a piece of the lithosphere. It moves over the asthenosphere.',
    eg: 'India is on the **Indo-Australian Plate**. The Pacific Plate, the largest, is almost all sea floor.',
    facts: ['There are **seven** major plates and many small ones.', 'A plate is thinner under the oceans and thicker under the continents.', 'Three things can happen where plates meet: they come **together**, move **apart**, or slide **past** each other.', 'Heat from inside the Earth keeps them moving.'],
    marks: [
      layer({ p: [6.5, -2.2] }, 'A plate that carries land', '', LAND, [['What it is', 'A **continental** plate. Its crust is mostly granite, which is light.'], ['Example', 'The Eurasian Plate.']], from(.02)),
      layer({ p: [-7.2, -2.6] }, 'A plate that carries sea', '', OCEAN, [['What it is', 'An **oceanic** plate. Its crust is basalt, which is heavy.'], ['Example', 'The Pacific Plate.']], from(.02)),
      layer({ p: [-6.5, -5.7] }, 'Hot, soft rock', '', '#ff7a4a', ASTHENO, from(.04)),
    ],
  },
  {
    title: 'Ocean meets continent', ...on('andes'),
    chain: [[0, 'Two plates come together', 'On the left, a plate with sea on top: thin but **heavy**. On the right, a plate with land on top: thick but **light**.', { p: [-6.5, -1.3] }, { far: 31 }], [.14, 'The heavy one goes under', 'A stone sinks and a cork floats. In the same way, the heavy ocean plate slides down under the light land.', { p: [-1.6, -2.5] }], [.27, 'A very deep ditch in the sea', 'Where the plate bends down, the sea floor becomes very deep. This ditch is called a **trench**.', 'Trench', { x: -1.5, far: 25 }], [.44, 'Water is squeezed out', 'The sinking plate is wet, like a sponge. Deep down it is squeezed, and the water goes up into the hot rock.', 'Water comes out', { x: 1.5, y: -1, far: 20 }], [.56, 'The rock melts', 'Water makes this hot rock melt, as salt makes ice melt. Melted rock under the ground is called **magma**.', 'Rock melts here', { x: 1.5, y: -1, far: 20 }], [.70, 'Magma rises', 'Magma is lighter than solid rock, so it goes up. It collects in a space called a **magma chamber**.', 'Magma chamber', { x: 1.5, y: .3, far: 22 }], [.84, 'It breaks out: a volcano', 'The magma pushes through to the top. Many **volcanoes** stand in a line here.', 'Volcano', { x: 1.2, y: 1, far: 25 }], [1, 'What we got', 'One plate went under. We got a **trench**, **volcanoes** and folded mountains. The **Andes** were made like this.', undefined, { far: 31 }]],
    text: ['An ocean plate is made of **basalt**. It is heavier than a continent, which is mostly **granite**. So when they meet, the ocean plate always sinks. This is called **subduction**.'],
    exam: 'Ocean + continent: a trench, volcanoes and fold mountains. Example: the Andes.',
    eg: 'The **Nazca Plate** sinks under the **South American Plate**. This made the Peru–Chile Trench and the Andes. Aconcagua, Cotopaxi and Ojos del Salado stand here.',
    facts: ['The place where a plate is destroyed is a **convergent** (destructive) boundary.', 'Magma here is thick and sticky (**andesite**, named after the Andes), so the eruptions are violent.', 'Earthquakes start shallow near the trench and get **deeper towards the land**, because they follow the sinking plate.', 'The Cascade Range in the USA was made in the same way.', 'The Andes are the **longest** mountain range on land.'],
    marks: [
      layer({ p: [-9.3, -1.62] }, 'Ocean plate', 'Thin, heavy', OCEAN, [['What it is', 'Ocean crust of **basalt** with stiff mantle rock under it.'], ['Why it sinks', 'It is cold and **heavier** than the continent.'], ['Example', 'The Nazca Plate.']]),
      layer({ p: [8.4, -1.6] }, 'Continent', 'Thick, light', LAND, [['What it is', 'Continental crust, mostly **granite**, about 30 km thick or more.'], ['Why it stays up', 'It is **lighter**, like a cork on water.'], ['Example', 'South America.']]),
      point({ p: [-2.75, -1.75] }, 'Trench', 'Very deep sea', [['What it is', 'A long, narrow, very deep part of the sea floor.'], ['Why it forms', 'The plate bends down here and drags the sea floor with it.'], ['Example', 'The **Peru–Chile Trench**, along the west coast of South America.'], ['Exam point', 'Trenches lie at the **edge** of an ocean, not in its middle. In the middle there are ridges.']], from(.27)),
      point({ p: [.75, -4.35] }, 'Water comes out', 'About 100 km deep', [['What happens', 'The plate soaked up sea water for millions of years. Heat and pressure press it out again.'], ['Why it matters', 'Water **lowers the melting point** of the hot rock above.']], { ...from(.44, .69), left: true }),
      layer({ p: [2.9, -4.75] }, 'Rock melts here', '', MELT, [['What melts', 'Mostly the hot mantle **above** the sinking plate, not the plate itself.'], ['Why', 'The water works like salt on ice: the rock melts at a lower temperature.']], { ...from(.56), wide: true }),
      layer({ p: [2.9, -1.6] }, 'Magma chamber', '', MELT, [['What it is', 'A store of melted rock inside the crust.'], ['Exam point', 'Below the ground it is **magma**. When it comes out it is **lava**.']], { ...from(.70), wide: true }),
      point({ v: [0, .1] }, 'Volcano', '', [['Why here', 'The volcanoes stand in a line, some way in from the trench, above the place where the plate is deep enough to lose its water.'], ['Example', '**Cotopaxi** in Ecuador, **Ojos del Salado** on the border of Chile and Argentina.']], from(.84)),
      layer({ p: [-9.3, -5.7] }, 'Hot, soft rock', '', '#ff7a4a', ASTHENO, { wide: true }),
    ],
  },
  {
    title: 'Why does a volcano form here?', ...on('andes', { x: .4, y: -3.55, turn: -.05, tilt: .10, far: 18, start: .40, tall: 1.2 }),
    chain: [[.40, 'Start with the wet plate', 'This plate was under the sea for millions of years. Its rock is full of **water**.', 'Sinking plate'], [.47, 'It gets squeezed', 'About 100 km down, heat and weight press the water out. It moves up into the rock above.', 'Water goes up', { far: 15, x: .6, y: -.9 }], [.56, 'Hot rock turns to liquid', 'This rock was already very hot, but still solid. Water is the last push it needs. Now it **melts**.', 'Melting zone', { far: 15, x: 1.2, y: -.9 }], [.64, 'It floats up', 'Melted rock is light. It goes up slowly, like bubbles in a thick syrup.', 'Blobs of magma rise', { x: 1, y: .2, far: 16 }], [.72, 'It waits in a chamber', 'It collects inside the crust. More and more comes in, and the **pressure** grows.', 'Magma chamber', { x: 1, y: 1.3, far: 17 }], [.86, 'It bursts out', 'Shake a bottle of soda and open it: the gas throws the drink out. A volcano erupts in the same way.', { v: [0, .1] }, { x: .8, y: 3, far: 21 }], [1, 'Remember this', 'Sinking ocean plate → water → melted rock → **volcano**. Without the first, there is almost never the last.', { v: [0, .1] }, { x: .8, y: 2, far: 24 }]],
    text: ['A volcano needs melted rock. Rock below the plates is hot but solid. It needs a push to melt. Here that push is **water**.'],
    exam: 'At a collision, volcanoes form only where an ocean plate sinks deep enough to give off its water.',
    eg: 'Salt makes ice melt though the day is still cold. In the same way, water makes rock melt though it does not get hotter.',
    facts: ['Rock melts in three ways: **water** is added (sinking plate), **pressure** falls (ridges, rifts), or a very **hot column** rises (hotspots).', 'The first is at work around the Pacific: the **Ring of Fire**. Most of the active volcanoes on land are there.', 'Volcanic gas is mostly **water vapour**.'],
    next: ['See the inside of a volcano', '/geography/volcano'],
    marks: [
      layer({ p: [-.6, -3.75] }, 'Sinking plate', 'Wet and cold', OCEAN, [['What it is', 'The old ocean floor, on its way down.'], ['How fast', 'A few centimetres a year, as fast as your nails grow.']], { left: true }),
      move({ p: [1.15, -4.4] }, 'Water goes up', from(.44, .70)),
      layer({ p: [3.0, -4.8] }, 'Melting zone', '', MELT, [['What happens', 'Water enters hot mantle rock and part of it melts.'], ['Depth', 'About 100 km below the volcanoes.']], from(.56)),
      move({ p: [2.3, -3.2] }, 'Blobs of magma rise', from(.64)),
      layer({ p: [2.95, -1.6] }, 'Magma chamber', '', MELT, [['What happens', 'Magma waits here, cools a little and becomes sticky. Gas builds up.']], from(.72)),
    ],
  },
  {
    title: 'Ocean meets ocean', ...on('mariana', { turn: .36, tilt: .30 }),
    chain: [[0, 'Now both have sea on top', 'Both plates are thin and heavy. So which one will go under?', { p: [0, -1.8] }, { far: 31 }], [.12, 'The older one', 'The older plate has had more time to cool. Cold rock is **heavier**, so it goes down.', 'Older plate', { x: -1.5 }], [.28, 'The deepest places on Earth', 'It goes down steeply and makes a very deep **trench**. In the Mariana Trench, Mount Everest would be fully under water.', 'Trench', { x: -1.5, far: 25 }], [.44, 'The same story again', 'Water comes out, the hot rock above melts, and magma goes up.', { p: [1.15, -4.55] }, { x: .8, y: -.6, far: 22 }], [.66, 'A volcano under the sea', 'Lava comes out on the sea floor and piles up. From a boat you would see nothing yet.', 'Still under water', { x: .8, y: .6, far: 20 }], [.82, 'An island is born', 'The pile grows until its top comes out of the water. That top is an **island**.', 'New island', { x: .8, y: 1, far: 21 }], [1, 'What we got', 'Many such islands stand in a curved line beside the trench. This is an **island arc**. Japan and the Marianas are examples.', 'Island arc', { far: 31, turn: .62, tilt: .40 }]],
    text: ['When two ocean plates meet, the older and colder one sinks. Volcanoes grow on the other plate until they stand above the sea.'],
    exam: 'Ocean + ocean: a very deep trench and a curved line of volcanic islands (island arc).',
    eg: 'The **Pacific Plate** sinks under the **Philippine Sea Plate**: Mariana Trench and Mariana Islands. The Aleutian and Tonga islands formed in this way too.',
    facts: ['The **Mariana Trench** is the deepest place in the oceans, about 11 km. Its deepest point is the **Challenger Deep**.', 'Why a curve? The Earth is round. Push a dent into a ball, and its edge is a curve.', 'In India: **Barren Island** in the Andaman Sea is part of such an arc. The Indian Plate sinks under the small Burma Plate. It is India’s only active volcano.', '**Lakshadweep** is not like this. Its islands are made of **coral**.'],
    marks: [
      layer({ p: [-9.2, -2.25] }, 'Older plate', 'Colder, heavier', OCEAN, [['Why heavier', 'New ocean floor is hot and light. As it gets older it cools, shrinks and becomes heavy.'], ['Example', 'The western Pacific floor is over 150 million years old.']]),
      layer({ p: [8.6, -2.0] }, 'Younger plate', 'Warmer, lighter', '#8a97a5', [['Why it stays up', 'It is younger and warmer, so it floats higher.'], ['Example', 'The Philippine Sea Plate.']]),
      point({ p: [-2.65, -2.35] }, 'Trench', 'The deepest kind', [['Example', '**Mariana Trench**, about 11 km deep. Mount Everest would fit inside it.'], ['Exam point', 'Deepest point: **Challenger Deep**.']], from(.28)),
      layer({ p: [1.15, -4.55] }, 'Rock melts', '', MELT, [['Why', 'Water from the sinking plate lowers the melting point.']], { ...from(.52), wide: true }),
      move({ v: [0, .15] }, 'Still under water', from(.64, .78)),
      point({ v: [0, .15] }, 'New island', '', [['What it is', 'The top of a volcano whose foot stands on the sea floor.'], ['Example', 'Mariana Islands, Aleutian Islands, Tonga.']], from(.82)),
      point({ v: [2, .15] }, 'Island arc', 'A curved line', [['What it is', 'A chain of volcanic islands, side by side with the trench.'], ['Do not mix up', '**Hawaii** is not an island arc. It stands over a **hotspot**, in the middle of a plate.']], { ...from(.93) }),
    ],
  },
  {
    title: 'How an island is born', ...on('mariana', { x: .1, y: -.75, turn: .52, tilt: .34, far: 17, start: .55, tall: 1.2 }),
    chain: [[.55, 'It begins in the dark', 'Far below the waves, hot lava comes out. Cold sea water turns it into hard rock at once.', 'Crater under water'], [.68, 'One layer on another', 'Each time it erupts, a new layer covers the old one. This goes on for thousands of years.', 'Lava and ash'], [.80, 'The top comes out', 'At last the top is above the sea. Now it is an **island**.', 'Crater', { y: .8 }], [.90, 'Steam and ash', 'Hot lava touches the sea, and the water flies up as **steam**.', 'Crater', { y: 1 }], [1, 'Life comes', 'Rain slowly turns rock into soil. Wind and birds bring seeds, and the island turns **green**.', { v: [2, .5] }, { y: .8, far: 19 }]],
    text: ['Most of a volcanic island is hidden. You see only its top.'],
    exam: 'Islands form in five ways: island arc, hotspot, ridge, a broken piece of a continent, or coral.',
    eg: '**Barren Island** rises about 350 m above the sea, but its foot stands more than 2 km below the water.',
    facts: ['**Island arc:** Mariana, Aleutian, Barren Island.', '**Hotspot:** Hawaii, Réunion.', '**Ridge:** Iceland. It also has a hotspot.', '**Broken piece of a continent:** Madagascar, Sri Lanka.', '**Coral:** Lakshadweep, Maldives.', 'UPSC 2018 asked about Barren Island. It lies about 140 km **east of Port Blair** in the Andamans, not of Great Nicobar, and it has erupted several times since 1991.'],
    marks: [
      layer({ p: [1.0, -1.35] }, 'Lava and ash', 'In layers', '#9a5a3c', [['What it is', 'Old eruptions, one above the other. The slope of the layers is the slope of the old volcano.']], from(.66)),
      layer({ p: [1.0, -2.3] }, 'Magma chamber', '', MELT, [['What it does', 'It feeds the volcano from below.']], { left: false }),
      move({ p: [-2.6, 0, 4.4] }, 'Sea level', { left: true }),
      point({ v: [0, .1] }, 'Crater under water', '', undefined, { when: [0, .68] }),
      point({ v: [0, .1] }, 'Crater', '', [['What it is', 'The mouth of the volcano.']], from(.80)),
    ],
  },
  {
    title: 'Continent meets continent', ...on('himalaya', { y: -2.1, far: 33 }),
    chain: [[0, 'Two lands, a sea between', 'On the left is **India**. On the right is **Asia**. Long ago there was a sea between them.', 'Tethys Sea', { far: 34 }], [.12, 'The sea gets smaller', 'The sea floor is heavy, so it goes down under Asia. It pulls India along.', { p: [-1.4, -2.6] }], [.36, 'India comes closer', 'Only a few centimetres in a year. But over millions of years this is thousands of kilometres.', 'India'], [.55, 'They touch', 'The sea is gone. Now land pushes against **land**.', 'Suture', { far: 28 }], [.68, 'Neither goes under', 'Both are thick and light, like two corks. Neither can sink, so the rock **crumples** and piles up.', { p: [1.2, -.6] }, { x: .8, far: 26 }], [.85, 'The highest mountains', 'The pile becomes the **Himalayas**. The land behind is lifted too: the **Tibetan Plateau**, high and flat.', 'Himalayas', { y: .5 }], [1, 'What we got', 'Very high **fold mountains**, and almost no volcanoes. India still pushes, so they still rise, and the ground still shakes.', 'Himalayas']],
    text: ['A continent is too light to sink deep. When two of them meet, the crust can only go **up** (mountains) and **down** (a deep root).'],
    exam: 'Continent + continent: high fold mountains and a plateau, but almost no volcano. Example: the Himalayas.',
    eg: 'Push two carpets against each other on a smooth floor. Neither goes under. Both rise in folds. The **Himalayas**, the **Alps** and the **Urals** formed like this.',
    facts: ['The old sea was the **Tethys**. Its mud and shells are now rock high in the Himalayas.', 'The two plates touched about **50 million** years ago.', 'Newer studies say that **two** plates were sinking here. The next step shows this.', 'India still moves north by about **5 cm** a year.', 'Under the Himalayas the crust is about **70 km** thick, twice the usual.', 'Proof that they are **young**: deep gorges, steep slopes, landslides, U-turn river bends and parallel ranges (UPSC 2012).'],
    marks: [
      layer({ p: [-9.6, -1.3] }, 'India', 'Light granite', LAND, [['What it is', 'The Indian continent, part of the Indo-Australian Plate.'], ['How fast', 'It now moves about 5 cm a year to the north.']]),
      layer({ p: [8.6, -2.0] }, 'Asia', 'Light granite', LAND, [['What it is', 'The Eurasian Plate.']]),
      point({ p: [-4.2, -.35] }, 'Tethys Sea', '', [['What it was', 'A sea between India and Asia.'], ['Where is it now', 'Its floor sank or was folded up. Sea **fossils** are found high in the Himalayas.']], from(0, .40)),
      line({ p: [-1.6, -.75] }, 'Suture', 'Where they joined', [['What it is', 'The line along which two continents are joined.'], ['Example', 'The **Indus–Tsangpo** suture, north of the Himalayas.']], from(.55, .72)),
      point({ g: [1.0, .2, .1] }, 'Himalayas', 'Fold mountains', [['How', 'Beds of rock are folded, cracked and pushed over each other in great slices.'], ['Three ranges', 'From south to north: Shiwalik, Lesser Himalaya, Great Himalaya.']], from(.80)),
      point({ g: [7.6, 1, .1] }, 'Tibetan Plateau', '', [['How', 'Thick crust lifted the whole land behind the mountains.'], ['Fact', 'The highest and largest plateau: “the **roof of the world**”. Its average height is about 4,500 m or more.']], from(.80)),
      layer({ p: [1.0, -2.6] }, 'Double crust', 'About 70 km', LAND, [['Why', 'The crust of India is pushed under the crust of Asia. High mountains need a deep **root**, like an iceberg.']], { ...from(.85), wide: true }),
    ],
  },
  {
    title: 'Himalayas: were there two sinking plates?', ...on('tethys', { y: -2.1, far: 34 }),
    chain: [
      [0, 'Look closer at the old sea', 'The Tethys was wide. Many scientists now think that **two** plates were sinking in it, not one.', 'Tethys Sea', { far: 35 }],
      [.10, 'First sinking plate', 'The sea floor joined to India goes down under a chain of **islands**.', { f: (j) => [j.X1() + 3.2, j.dip(3.2) - .5] }, { x: -1, far: 27 }],
      [.22, 'Second sinking plate', 'Behind the islands, another piece of sea floor goes down under **Asia**.', { f: (j) => [4.2 + 3.2, j.dip(3.2) - .5] }, { x: 1.6, far: 27 }],
      [.36, 'Two plates pull together', 'Like two people pulling one rope. India moves very fast: about **15 cm** a year.', 'India', { far: 33 }],
      [.57, 'First crash: the islands', 'India hits the islands. Their volcanoes go out. One sinking plate is still left.', 'Islands', { far: 27 }],
      [.76, 'Second crash: Asia', 'India and the islands are pushed into **Asia**. The last bit of sea closes.', { f: () => [5.1, -.7] }, { x: 1.6, far: 27 }],
      [1, 'What we got', 'The **Himalayas**. The old islands are caught in the middle: today they are part of **Ladakh**.', 'Himalayas', { x: 1, y: .4, far: 31 }],
    ],
    text: ['Many books show **one** plate sinking under Asia. Newer studies say there were **two**, one behind the other. This is called **double subduction**.', 'It explains two things: why India moved so fast, and why rocks of old islands are found in Ladakh and Kohistan.'],
    exam: 'For Prelims, learn the simple story first: India met Eurasia, the Tethys closed, fold mountains rose. Double subduction is a newer idea and is still **debated**.',
    eg: 'Think of a moving walkway that itself rides on another moving walkway. The two speeds add up.',
    facts: ['**Double subduction:** two ocean plates sink one behind the other, in the same direction.', 'India moved about **15 cm** a year then, and about **5 cm** a year now.', 'The islands are called the **Kohistan–Ladakh arc**. The ocean plate behind them is called the **Kshiroda Plate**.', 'Magnetism locked in Ladakh rocks shows that they formed near the **Equator**, far south of Asia (MIT study, 2020).', 'In this idea the last crash with Asia was about **45 to 40 million** years ago. Other scientists think there was only one crash, about 55 to 60 million years ago.'],
    marks: [
      layer({ f: (j) => [Math.max(-10, j.X1() + j.shove() - 2.2), -1.2] }, 'India', 'Light granite', LAND, [['What it is', 'The Indian continent. The sea floor in front of it pulls it north.']]),
      layer({ p: [9.9, -2.3] }, 'Asia', 'Light granite', LAND, [['What it is', 'The southern edge of the Eurasian Plate. It had its own row of volcanoes.']]),
      point({ f: (j) => [j.X1() - 1.2, -.4] }, 'Tethys Sea', '', [['What it was', 'The sea between India and Asia.'], ['In this idea', 'A chain of islands cut it into two parts.']], from(0, .45)),
      point({ f: (j) => [j.isleX(), j.top(j.isleX(), 4.45) - .5] }, 'Islands', 'Kohistan–Ladakh arc', [['What they were', 'A curved chain of volcanic islands, like Japan or the Marianas today.'], ['Where are they now', 'Squeezed between India and Asia, in **Ladakh** and in **Kohistan** in Pakistan.']], from(.08, .84)),
      layer({ f: (j) => [j.X1() + 3.4, j.dip(3.4) - .5] }, 'First plate', 'Joined to India', OCEAN, [['What it is', 'The sea floor in front of India. It sinks under the islands.']], from(.10, .60)),
      layer({ f: (j) => [4.2 + 3.4, j.dip(3.4) - .5] }, 'Second plate', 'Kshiroda Plate', OCEAN, [['What it is', 'A piece of sea floor that is gone today. It sank under Asia.'], ['Its name', 'From **Kshira Sagara**, the ocean of milk in Indian stories.']], from(.22, .85)),
      point({ g: [4.6, .2, .1] }, 'Himalayas', 'Fold mountains', [['How', 'Beds of rock are folded, cracked and pushed over each other in great slices.']], from(.90)),
    ],
  },
  {
    title: 'Why is there no volcano here?', ...on('himalaya', { x: .2, y: -2.2, turn: -.06, tilt: .12, far: 22, start: .86, tall: 1.25 }),
    chain: [[.86, 'What does a volcano need?', 'It needs a wet ocean plate going down. Here that plate is **used up**.', { u: [-1.4, .5] }], [.91, 'So there is no water', 'Without water, the hot rock below does not melt easily. Very little magma forms.', { p: [1.8, -3.9] }], [.96, 'And the lid is thick', 'The crust here is about **70 km** thick, twice the usual. It is hard for magma to get through.', 'Folded sea beds'], [1, 'Remember this', 'Himalayas: many **earthquakes**, almost no volcano. Andes: both.', 'Thrust fault', { far: 25 }]],
    text: ['Look for the three things a volcano needs here: an ocean plate, its water, and a way up. None of them is left.'],
    exam: 'Himalayas: many earthquakes, almost no volcano. Andes: both.',
    eg: 'While the Tethys was closing there **were** volcanoes on the edge of Asia. The granite of the **Ladakh Range** is their old magma.',
    facts: ['The beds in the picture are cracked by **thrust faults**: one slice of rock is pushed over the next.', 'Three great ones, from north to south: Main **Central** Thrust, Main **Boundary** Thrust, Himalayan **Frontal** Thrust.', 'When a slice slips, the ground shakes. This is why the Himalayas are in earthquake zones IV and V.'],
    marks: [
      layer({ u: [-1.4, .5] }, 'Old ocean plate', 'Used up', OCEAN, [['What happens to it', 'It breaks off and sinks into the mantle.']]),
      line({ p: [-.7, -.2] }, 'Thrust fault', 'Slices pushed over', [['What it is', 'A crack along which one slice of rock is pushed **up and over** another.'], ['In the Himalayas', 'Main Central Thrust, Main Boundary Thrust, Himalayan Frontal Thrust.']]),
      layer({ p: [2.6, -.4] }, 'Folded sea beds', 'With fossils', BED, [['What it is', 'Mud and sand from the floor of the Tethys, now rock.'], ['Proof', '**Ammonites**, old sea animals, are found in Spiti in Himachal Pradesh.']]),
      point({ p: [-1.2, -1.9] }, 'Earthquakes start here', '', [['Why', 'The two plates are locked. Strain grows for years and is let go in seconds.'], ['Example', 'Nepal 2015, Kashmir 2005.']]),
    ],
  },
  {
    title: 'Fold mountains', ...on('fold'),
    chain: [[0, 'Begin with flat layers', 'Sand, mud and shells settle at the bottom of a sea, one layer over another. They slowly become **rock**.', 'Layers of rock', { far: 31 }], [.12, 'Push from both sides', 'Two plates come together and squeeze these layers. Watch the block get narrower.', { p: [-9.0, -2.9] }], [.34, 'The layers bend', 'Push a tablecloth from both ends: it rises in waves. Rock does the same, but very, very slowly.', { bed: [.75, -.9] }, { far: 27 }], [.50, 'Two names to know', 'A bend that goes up is an **anticline** (think of the letter A). A bend that goes down is a **syncline** (think of a sink).', 'Anticline', { x: 1, far: 23 }], [.66, 'Rain and ice cut it', 'As the land rises, rivers and ice cut into it. They shape the sharp **peaks** and deep valleys.', 'Peaks', { y: 1, far: 26 }], [1, 'What we got', 'A push made these mountains, so they are called **fold mountains**. The Himalayas and the Alps are examples.', 'Peaks', { far: 31 }]],
    text: ['Fold mountains form when plates **push** together (compression). The rock is squeezed so slowly that it bends and does not break.'],
    exam: 'Fold mountains = push (compression). Himalayas, Alps, Andes and Rockies are young. Aravallis, Urals and Appalachians are old.',
    eg: 'Push a tablecloth from both ends with your hands. It rises in waves.',
    facts: ['**Anticline:** arch, like the letter A. The **oldest** rock is in its middle.', '**Syncline:** trough, like a sink. The **youngest** rock is in its middle.', 'Oil and gas often collect at the top of an **anticline**.', 'Young fold mountains are **high and sharp**. Old ones are **low and round**.', 'UPSC 2024: the **Alps** are fold mountains and the **Vosges** are block mountains, both in Europe.'],
    marks: [
      layer({ bed: [-8.4, -.5] }, 'Layers of rock', 'Once flat', BED, [['What they are', 'Sandstone, limestone and shale: **sedimentary** rocks.'], ['Proof of the sea', 'Shells of sea animals are found in them.']], from(0, .45)),
      move({ p: [-9.4, -2.9] }, 'Push', from(.10, .7)), move({ p: [9.4, -2.9] }, 'Push', from(.10, .7)),
      point({ bed: [.75, -.9] }, 'Anticline', 'Up-fold', [['Shape', 'An arch: ∩. Both sides slope **away** from the top.'], ['Exam point', 'Oldest rock in the middle. Traps **oil and gas**.']], from(.50)),
      point({ bed: [2.75, -.9] }, 'Syncline', 'Down-fold', [['Shape', 'A trough: ∪. Both sides slope **towards** the middle.'], ['Exam point', 'Youngest rock in the middle.']], from(.52)),
      point({ g: [-3.2, 4.42, .1] }, 'Peaks', 'Cut by rain and ice', [['How', 'The push lifts the land. Water and ice **carve** it. Peaks are what is left standing.']], { ...from(.85), wide: true }),
    ],
  },
  {
    title: 'How far can a fold go?', ...on('folds', { y: -2.6 }),
    chain: [[0, 'A gentle push', 'The fold stands straight up. Both of its sides are the same: a **symmetrical** fold.', 'Upright'], [.30, 'A harder push', 'The fold starts to lean, and one side gets steeper: an **asymmetrical** fold.', 'Leaning'], [.58, 'It falls over', 'Now one side is tucked under the other: an **overturned** fold.', 'Overturned'], [.78, 'It lies down', 'The fold lies almost flat, like a person asleep: a **recumbent** fold.', 'Lying down'], [1, 'It breaks', 'The rock tears, and a big sheet slides over the rest. This sheet is called a **nappe**.', 'Break']],
    text: ['Read the picture from left to right. The push gets stronger, and the folds lean more.'],
    exam: 'Order of growing push: symmetrical, asymmetrical, overturned, recumbent, nappe.',
    eg: 'Nappes were first studied in the **Alps**. The Kashmir and Garhwal Himalayas have them too.',
    facts: ['**Symmetrical:** both sides slope equally.', '**Asymmetrical:** one side is steeper.', '**Overturned:** both sides slope in the **same direction**.', '**Recumbent:** the fold lies on its side.', 'In a nappe, **older** rock can lie on top of **younger** rock.'],
    marks: [
      point({ bed: [-8.2, -1.2] }, 'Upright', 'Symmetrical', [['Look', 'Both sides have the same slope.']]),
      point({ p: [-3.4, -1.6] }, 'Leaning', 'Asymmetrical', [['Look', 'One side is steeper than the other.']], from(.30)),
      point({ p: [1.6, -2.0] }, 'Overturned', '', [['Look', 'One side has gone past vertical and lies under the other.']], from(.58)),
      point({ p: [8.4, -2.6] }, 'Lying down', 'Recumbent', [['Look', 'The layers run nearly flat, one fold above the other.']], from(.78)),
      line({ p: [6.0, -1.75] }, 'Break', 'The upper sheet slides', [['What it is', 'A **thrust fault**. The sheet that slides is called a **nappe**.']], from(.93)),
    ],
  },
  {
    title: 'Block mountains and rift valleys', ...on('block', { y: -2.6 }),
    chain: [[0, 'A hard piece of crust', 'This crust is hard and stiff. It cannot bend like a cloth.', { p: [0, -2.2] }, { far: 31 }], [.12, 'Now pull it', 'This time the plates do not push. They **pull** the crust from both sides.', { p: [8.6, -3.1] }], [.24, 'It cracks', 'Pull a dry biscuit and it breaks. The crust breaks too. A crack where the rock moves is a **fault**.', 'Fault', { far: 26 }], [.40, 'The middle drops', 'The block in the middle has lost its support, so it slides down. This makes a **rift valley**.', 'Rift valley', { far: 25 }], [.62, 'The sides stay high', 'The blocks on both sides stand tall, with steep walls and flat tops. These are **block mountains**.', 'Block mountain', { y: .6, far: 27 }], [.86, 'Two names in exams', 'The high block is called a **horst**. The sunken block is called a **graben**.', 'Block mountain'], [1, 'What we got', 'A pull made both. The river **Narmada** flows in such a valley, and so does the Rhine in Europe.', 'Rift valley', { far: 31 }]],
    text: ['Fold mountains come from a push. Block mountains mostly come from a **pull** (tension). The crust breaks, and whole blocks move up or down.'],
    exam: 'Block mountain = horst. Rift valley = graben. The force is pull (tension), and the rock breaks along faults.',
    eg: 'In Europe the **Rhine** flows in a rift valley. On its two sides stand the **Vosges** and the **Black Forest**. In India the **Narmada** and the **Tapi** flow in rift valleys, and the **Satpura** stands between them.',
    facts: ['Block mountains have **steep sides** and often a **flat top**.', 'The **East African Rift Valley** is the most famous rift on land.', 'The Narmada and the Tapi flow **west**, unlike most big rivers of the peninsula.', 'The Sierra Nevada in the USA is a block that was lifted on one side: a **tilted** block.', '**Careful:** the Vindhyas and the Satpuras are often called block mountains and also residual ones. Old block mountains wear down too.'],
    marks: [
      move({ p: [-8.8, -3.1] }, 'Pull', from(.10, .8)), move({ p: [8.8, -3.1] }, 'Pull', from(.10, .8)),
      line({ p: [-3.3, -3.0] }, 'Fault', 'A long crack', [['What it is', 'A crack along which the rock has **moved**.'], ['This kind', 'A **normal fault**: made by pull. One side slides down.']], from(.26, .85)),
      point({ g: [-4.4, 4.4, .12] }, 'Block mountain', 'Horst', [['What it is', 'A block that stands high between two faults.'], ['Example', 'Vosges and Black Forest in Europe, Satpura in India.']], from(.62)),
      point({ g: [4.4, 4.4, .12] }, 'Block mountain', 'Horst', [['Shape', 'Steep sides and a flat top.']], { ...from(.62), wide: true }),
      point({ g: [0, 2.6, .05] }, 'Rift valley', 'Graben', [['What it is', 'A long block that sank between two faults.'], ['Example', 'Rhine, Narmada, Tapi, East Africa.']], from(.45)),
    ],
  },
  {
    title: 'Dome mountains', ...on('dome', { y: -2.3, tilt: .42 }),
    chain: [[0, 'Flat layers again', 'The land is flat. Far below there is hot **magma**.', { p: [0, -4.6] }], [.14, 'Magma pushes up', 'It wants to come out, but the rock above is too strong.', { p: [0, -4.6] }, { y: -.6, far: 26 }], [.34, 'The land swells', 'So it lifts the layers, like a ball pushed up under a blanket. No volcano forms.', 'Magma', { far: 25 }], [.62, 'It cools down', 'The trapped magma slowly becomes hard rock. This hidden lump is called a **laccolith**.', { p: [0, -3.2] }, { far: 25 }], [.78, 'Rain takes off the top', 'Cut an onion and you see rings. Rain cuts the top here, and the layers show as **rings**.', { g: [0, 4.35, .12] }, { tilt: .62, y: .5 }], [1, 'What we got', 'A round **dome mountain**. The oldest rock is in the middle, because the young layers above it are gone.', 'Oldest rock', { tilt: .55 }]],
    text: ['No volcano here. The magma stays inside and only lifts the land.'],
    exam: 'Dome mountain: magma lifts the layers but does not come out.',
    eg: 'The **Black Hills** and the **Henry Mountains** in the USA are examples.',
    facts: ['A magma body with a flat floor and a round roof is a **laccolith**.', 'Folding needs a push from the **side**. A dome needs a push from **below**.', 'Slow cooling makes **large crystals**, as in granite.'],
    next: ['See all the shapes that magma makes', '/geography/magma-bodies'],
    marks: [
      layer({ p: [0, -3.2] }, 'Magma', 'Cannot get out', MELT, [['What it is', 'Melted rock that pushes between the layers.']], from(.36, .68)),
      layer({ p: [0, -3.2] }, 'Hard igneous rock', 'Laccolith', '#cfc6c2', [['What it is', 'The magma, now cold and solid.'], ['Shape', 'Flat floor, round roof: a **laccolith**.']], from(.80)),
      move({ p: [.9, -5.9] }, 'Magma rises', from(.12, .40)),
      point({ g: [0, 4.35, .12] }, 'Oldest rock', 'In the middle', [['Why', 'Rain has taken away the young layers from the top.']], from(.90)),
    ],
  },
  {
    title: 'Old mountains wear down', ...on('aravalli', { y: -2.4 }),
    chain: [[0, 'Once they were very high', 'Long ago these mountains were young, with sharp peaks and snow.', 'High and sharp'], [.14, 'The push stops', 'The plates no longer push here. So the mountains stop growing.', { p: [-9.2, -2.6] }], [.30, 'Rain never stops', 'Rain, rivers, wind, heat and cold break the rock, a tiny bit every day.', 'Rain carries the rock away'], [.55, 'Soft rock goes first', 'Soft rock is washed away quickly. Hard rock stays longer.', { g: [-1.0, 2, .1] }], [.80, 'Only low hills are left', 'After hundreds of millions of years, the high peaks have become low, **round** hills.', 'Low, round hills'], [1, 'What we got', 'These are **residual mountains**: what remains. The **Aravallis** are an example. The folds below still tell their story.', 'The folds remain']],
    text: ['Every mountain is worn down in the end. When the lifting stops, only the wearing goes on.'],
    exam: 'Residual (relict) mountains are what remains of old high mountains after long erosion.',
    eg: 'The **Aravallis** are among the oldest fold mountains in the world. Their highest peak is **Guru Shikhar**, 1,722 m, at Mount Abu. The hills of the **Eastern Ghats** are also residual.',
    facts: ['Look below the ground: the **folds are still there**. This tells us that the hills were once fold mountains.', 'UPSC 2026 named the **Veliconda** and **Mahendragiri** hills as residual mountains of the Peninsular Block.', 'Young: Himalayas. Old: Aravallis, Urals, Appalachians.', 'The ends of the Aravallis are near **Delhi** and in **Gujarat**.'],
    marks: [
      point({ g: [.75, 4.42, .1] }, 'High and sharp', 'Young', [['Look', 'Peaks, deep valleys, snow.']], from(0, .25)),
      move({ g: [-2.5, 2, .4] }, 'Rain carries the rock away', from(.20, .55)),
      point({ g: [3.0, 4.42, .1] }, 'Low, round hills', 'Old', [['Example', 'The Aravallis in Rajasthan.']], from(.80)),
      layer({ bed: [.75, -1.4] }, 'The folds remain', 'Proof of the past', BED, [['Why it matters', 'The inside tells the history. These hills were once fold mountains.']], from(.55)),
    ],
  },
]

const RIDGE = {
  title: 'Where new sea floor is made', ...on('ridge', { y: -2.6, turn: .44, tilt: .34, far: 29 }),
  chain: [
    [0, 'Inside the mountain chain', 'We cut through a **mid-ocean ridge**. The water is taken away so that you can see. A deep crack runs along the top.', 'Crack', { far: 31 }],
    [.14, 'Hot rock rises', 'Two plates move apart here. Hot rock comes up to fill the gap, and part of it melts.', 'Magma', { far: 23, tilt: .2, y: -2.2 }],
    [.28, 'It becomes new floor', 'Lava comes out, cools in the cold water and turns into hard black rock: **basalt**.', 'New sea floor', { far: 23 }],
    [.42, 'The floor moves away', 'The new rock splits and moves to both sides, like two moving walkways. This is called **sea-floor spreading**.', { p: [4.2, -1.1] }, { far: 28 }],
    [.58, 'Rock with a memory', 'When lava cools, tiny magnets in it point to the north. But north and south of the Earth have **changed places** many times.', 'Magnetic stripes', { far: 27, tilt: .5 }],
    [.78, 'Stripes like a mirror', 'So the floor has stripes. The left side is the **mirror image** of the right side. Both were made at the same crack.', 'Magnetic stripes', { far: 25, tilt: .62, turn: .3 }],
    [1, 'What we learned', 'Young floor lies **near** the ridge, old floor lies **far** from it. The sea floor really moves.', 'Oldest floor here', { far: 30 }],
  ],
  text: ['**Harry Hess** explained it in 1961: lava comes up at the ridge, pushes the old floor aside, and new floor forms. The old floor sinks at the trenches.', 'In 1963 **Vine and Matthews** explained the magnetic stripes. They were the proof that Hess was right.'],
  exam: 'Rocks at equal distance on both sides of a ridge have the same age, the same make-up and the same magnetism.',
  eg: 'You can walk on this crack in **Iceland**. There the ridge stands above the sea.',
  facts: ['**Sea-floor spreading** was proposed by Harry Hess (1961).', 'The rocks near the ridge are the youngest and show **normal** polarity, the same as today.', 'No rock of the big ocean floors is older than about **200 million** years.', 'The Earth does not get bigger: the floor made here is used up at trenches.', 'Earthquakes at ridges are **shallow**.'],
  legend: [['#ff8a2a', 'North as today: arrow up'], ['#2f86ff', 'Swapped: arrow down']],
  marks: [
    point({ g: [0, 1.5, .02] }, 'Crack', 'Rift valley', [['What it is', 'A valley along the top of the ridge, where the two plates part.']], from(0, .30)),
    layer({ p: [0, -2.6] }, 'Magma', '', MELT, [['Why it melts', 'The hot rock rises. There is less weight on it, so part of it melts. **Less pressure = melting.**']], from(.12, .45)),
    layer({ p: [1.7, -1.0] }, 'New sea floor', 'Basalt', OCEAN, [['What it is', 'Basalt that cooled in sea water. It often has round shapes: **pillow lava**.']], from(.26, .58)),
    point({ g: [3.2, 1.2, .02] }, 'Magnetic stripes', '', [['What they are', 'Bands of rock with magnetism that points north, then south, then north again.'], ['Why', 'The magnetic field of the Earth turned round many times while the floor was being made.'], ['Who explained it', '**Vine and Matthews**, 1963.']], from(.56)),
    layer({ p: [9.2, -1.5] }, 'Oldest floor here', 'Far from the ridge', OCEAN, [['Look', 'It is the coldest and heaviest. The mud on it is the thickest, because it had the most time to collect.']], from(.86)),
  ],
}
// a pot of dal first, because everybody has seen one; then the same movement in the mantle
const DAL_STEP = {
  title: 'First, look into a pot of dal', at: [DAL, -.7, 0], turn: .16, tilt: .20, far: 23, tall: 1.2, track: 'go', go: 1,
  film: (t) => { const s = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }; return { fire: s(.05, .13), turn: s(.13, .26), up: s(.22, .32), out: s(.38, .47), down: s(.54, .63), back: s(.66, .73), rock: s(.89, .97) } },
  chain: [
    [0, 'A pot of dal, cut open', 'We cut the pot in two, so that you can see inside. The fire is off. Nothing moves.', { d: [-.45, .1] }, { far: 24 }],
    [.08, 'The fire heats the bottom', 'The dal at the bottom gets hot first. Hot things swell a little, so the hot dal becomes **lighter**.', { d: [0, -.8] }, { far: 19, y: -1.2 }, 'Heat lowers the density'],
    [.22, 'Hot dal rises', 'Light things go up. The hot dal rises in the **middle**.', { d: [0, .1] }, { far: 18 }, 'Rising limb'],
    [.38, 'At the top it spreads', 'It cannot go higher, so it moves to both **sides**. Here it meets the cool air and loses its heat.', { d: [.5, .75] }, { far: 18, y: .5 }],
    [.54, 'Cool dal sinks', 'Cool dal is **heavy** again. It goes down along the wall and comes back to the fire.', { d: [.85, 0] }, { far: 18 }, 'Sinking limb'],
    [.70, 'Round and round', 'Up, sideways, down and back again. As long as there is heat below, this wheel never stops.', { d: [.45, 0] }, { far: 21 }, 'Convection current'],
    [.80, 'Now look at the foam', 'The foam does not swim by itself. The moving dal **carries** it from the middle to the sides.', 'Foam', { far: 17, tilt: .62, y: 1.2 }],
    [1, 'The Earth does the same', 'The dal is the hot rock of the **mantle**. The foam is the **plates**. The fire is the heat inside the Earth.', { d: [0, .1] }, { far: 23 }, 'Mantle convection'],
  ],
  text: ['When heat makes something move in a circle like this, it is called a **convection current**. You see it in dal, in milk, in the air of a room and in the sea.'],
  exam: 'Convection: hot matter becomes lighter and rises, cool matter becomes heavier and sinks.',
  eg: 'A sea breeze is the same wheel, made of air: warm air rises over the hot land, and cool air comes in from the sea.',
  facts: ['Heat travels in three ways: **conduction** (a spoon gets hot), **convection** (dal goes round) and **radiation** (heat of the Sun).', 'One difference: dal is a liquid. The mantle is **solid** rock, which is so hot that it flows very slowly.', 'Another difference: dal goes round in seconds. The mantle needs many millions of years for one round.', 'Plates are also not only passengers. Their cold, heavy edge sinks and helps to turn the wheel (**slab pull**).'],
  marks: [
    point({ d: [.42, 1.06, 1.1 - 3] }, 'Foam', 'Later: the plates', [['In the pot', 'Foam that floats on the dal.'], ['In the Earth', 'The **plates**, which float on hot, soft rock.']], from(.76)),
    point({ d: [0, -1.55, .6] }, 'Fire', '', [['In the pot', 'The gas flame.'], ['In the Earth', 'Heat left from the birth of the Earth, and heat from **radioactive** elements.']], from(.07, .8)),
  ],
}
const MAGMA = {
  title: 'Three kinds of magma', ...on('melts', { y: -1.9, turn: .10, tilt: .20, far: 27 }),
  chain: [
    [0, 'Why are volcanoes so different?', 'Some flow quietly like a river. Some explode like a bomb. The secret is **silica**, the stuff that sand is made of.', { p: [0, -3.0] }, { far: 29 }, 'Silica (SiO₂)'],
    [.08, 'Little silica: runny', 'This magma has only about **50%** silica. It is very hot, about 1,100 °C, and it runs like warm honey.', 'Basaltic magma', { x: -6.2, y: -.4, far: 17 }, 'Basaltic (mafic) magma: low viscosity'],
    [.22, 'A wide, flat volcano', 'The gas gets out easily, so there is no big bang. The lava runs far and makes a low, very wide mountain.', 'Shield volcano', { x: -6, y: 1.2, far: 16, tilt: .32 }, 'Shield volcano'],
    [.37, 'More silica: sticky', 'About **60%** silica. It flows slowly, like thick syrup, and it traps more gas.', 'Andesitic magma', { x: .2, far: 16 }, 'Andesitic (intermediate) magma'],
    [.50, 'A tall, steep volcano', 'First it throws out ash, then slow lava covers the ash. Layer on layer makes a steep **cone**.', 'Composite volcano', { x: .2, y: 2.0, far: 17 }, 'Composite volcano or stratovolcano'],
    [.63, 'Most silica: like toothpaste', 'More than **70%** silica. It is cooler, about 800 °C, and so stiff that it can hardly flow. It blocks its own way out.', 'Rhyolitic magma', { x: 6.2, y: .2, far: 16 }, 'Rhyolitic (felsic) magma: high viscosity'],
    [.76, 'The most violent of all', 'The gas cannot escape. The pressure grows and grows, and then everything **explodes**, like a shaken bottle of soda.', 'Lava dome', { x: 5.6, y: 2.4, far: 20 }, 'Explosive eruption'],
    [1, 'One rule to remember', 'More silica, more sticky, more gas trapped, bigger **explosion**. From left to right: quiet, strong, violent.', 'Composite volcano', { y: .8, far: 30 }, 'Viscosity rises with silica'],
  ],
  text: ['**Viscosity** means how hard it is for a liquid to flow. Honey is more viscous than water. Silica makes long chains inside the melt, and these chains hold it together. So more silica means more viscosity.', 'Heat works the other way: the hotter the magma, the easier it flows.'],
  exam: 'Basaltic → andesitic → rhyolitic: silica, viscosity, gas and violence go **up**; temperature goes **down**.',
  eg: 'Blow through a straw into water: the bubbles come out easily. Blow into thick halwa: nothing, nothing, and then it splashes over you.',
  facts: ['**Basaltic:** born from the mantle, at **ridges**, **hotspots** and rifts. Examples: Hawaii, Iceland. When a lot of it comes out of long cracks, it covers whole regions: the **Deccan Traps**.', '**Andesitic:** typical where an ocean plate **sinks**. Named after the **Andes**.', '**Rhyolitic:** mostly on **continents**, where the thick, silica-rich crust melts too. Examples: **Yellowstone** (USA) and **Toba** (Indonesia).', 'If the same magma cools slowly **below** the ground, it gets another name: basalt → **gabbro**, andesite → **diorite**, rhyolite → **granite**.', 'Older books say **basic** lava for basaltic and **acid** lava for lava with much silica.', 'Real volcanoes can change their magma, so one mountain may have quiet and violent times.'],
  marks: [
    layer({ p: [-6.9, -4.75] }, 'Basaltic magma', 'About 50% silica', '#ffc35a', [['Heat', 'About 1,000 to 1,200 °C.'], ['How it flows', 'Easily: **low viscosity**.'], ['Gas', 'Little, and it escapes.'], ['Rock', '**Basalt**: dark and heavy.'], ['Where', 'Ridges, hotspots, rifts.']], from(.07)),
    layer({ p: [.1, -3.05] }, 'Andesitic magma', 'About 60% silica', '#ff8a1f', [['Heat', 'About 800 to 1,000 °C.'], ['How it flows', 'Slowly: medium viscosity.'], ['Gas', 'More, and part of it is trapped.'], ['Rock', '**Andesite**: grey.'], ['Where', 'Above a sinking ocean plate.']], from(.36)),
    layer({ p: [6.9, -2.3] }, 'Rhyolitic magma', 'More than 70% silica', '#e0502a', [['Heat', 'About 650 to 850 °C.'], ['How it flows', 'Hardly at all: **high viscosity**.'], ['Gas', 'Most of all, and it is trapped.'], ['Rock', '**Rhyolite**: light in colour.'], ['Where', 'Mostly on continents.']], from(.61)),
    point({ g: [-6.9, 4.5, .1] }, 'Shield volcano', 'Quiet', [['Shape', 'Wide and low, like a shield on the ground.'], ['Examples', '**Mauna Loa** and Kilauea (Hawaii).']], from(.20)),
    point({ g: [.1, 4.5, .1] }, 'Composite volcano', 'Strong', [['Shape', 'High and steep, with layers of ash and lava.'], ['Examples', 'Volcanoes of the **Andes**, Merapi (Indonesia).']], from(.48)),
    point({ g: [6.9, 4.5, .15] }, 'Lava dome', 'Violent', [['Shape', 'A short, fat plug of stiff lava in the crater.'], ['After a huge blast', 'The ground can fall in and leave a giant bowl, a **caldera**. Example: Lake **Toba**.']], from(.68)),
  ],
}
const ENGINE = {
  title: 'What pushes the plates?', ...on('engine', { y: -3.1, turn: .22, tilt: .17, far: 28 }),
  chain: [
    [0, 'The Earth is hot inside', 'The inside is hot from its birth, and **radioactive** elements still make heat. This heat must get out.', { p: [-1, -5.2] }, { far: 30 }],
    [.12, 'The same wheel as in the pot', 'Hot rock rises, moves sideways under the plates, cools and sinks. But it moves only a few **centimetres a year**.', 'Slow wheel of hot rock', { far: 25, x: -1 }],
    [.32, 'It rises here', 'Hot rock comes up under the ridge. The plates part, and new floor is made.', 'Ridge', { x: -4, far: 20 }],
    [.50, 'It sinks here', 'The plate is now cold and heavy. It sinks, and like a heavy blanket sliding off a bed it **pulls** the rest behind it. This is the strongest force.', 'Slab pull', { x: 3, far: 20 }],
    [.78, 'And the ridge pushes', 'The ridge is high. The plate slides down from it, like a book on a sloping table.', 'Ridge', { x: -3.4, far: 21 }],
    [1, 'One big machine', 'Made at the ridge, carried across, lost at the trench. This is why the continents move.', 'Slow wheel of hot rock', { far: 29 }],
  ],
  text: ['In the 1930s **Arthur Holmes** said: heat from radioactive elements makes the rock of the mantle move in slow circles. These are called **convection currents**.', 'Wegener did not know this. That is why nobody believed him at first.'],
  exam: 'Convection currents in the mantle (Arthur Holmes, 1930s) move the plates. Sources of heat: radioactive decay and heat left from the birth of the Earth.',
  eg: 'A plate is pushed and pulled from three sides, like a cart: the wheel of hot rock carries it, the ridge pushes from behind and the sinking edge pulls in front.',
  facts: ['The mantle is **solid**, but it flows very slowly, like cold honey.', '**Slab pull:** the sinking plate drags the rest. Scientists think that this is the strongest force today.', '**Ridge push:** the high ridge pushes the plate away from it.', 'NCERT speaks of a mobile rock below the stiff plates that moves in a **circular** way: up, sideways, down, and again.'],
  marks: [
    point({ p: [-1.0, -3.3] }, 'Slow wheel of hot rock', '', [['Name', '**Convection current**.'], ['Who proposed it', '**Arthur Holmes**, in the 1930s.'], ['How fast', 'A few centimetres a year.']], from(.10)),
    point({ g: [-6, 2, .05] }, 'Ridge', 'Plates part', [['What happens', 'New plate is made here.'], ['Ridge push', 'The ridge is higher than the floor round it, so the plate slides away from it.']], from(.26)),
    layer({ p: [6.35, -3.7] }, 'Slab pull', 'Cold and heavy', '#4f9bff', [['What it is', 'The sinking plate is heavy and pulls the rest behind it.'], ['How strong', 'Probably the strongest of all the forces.']], { ...from(.48), left: true }),
    point({ g: [7.6, 4.45, .1] }, 'Volcano', '', undefined, from(.48, .78)),
  ],
}
const RIFT = {
  title: 'Plates move apart: an ocean is born', at: [VALLEY, .42, 4.5], turn: .10, tilt: -.045, far: 1, track: 'go', go: 1, path: walk(smooth),
  chain: [
    [0, 'You are in Africa', 'This is the grassland of Kenya, millions of years ago. The land is whole. Drag to look around. The story waits for you.', null],
    [.06, 'The ground cracks', 'A long crack opens right in front of your feet. Why? The answer lies deep below.', null, , 'Fault'],
    [.135, 'Let us look underneath', 'We cut the land open. On top is the cold, hard **crust**. Under it is stiff rock. At the bottom is rock so hot that it is soft.', 'Hot, soft rock', , 'Crust, lithosphere, asthenosphere'],
    [.225, 'Hot rock rises', 'Hot rock is lighter, so it slowly moves up. It pushes the land above it up, like a swelling.', 'Rising hot rock', , 'Mantle upwelling'],
    [.335, 'The plate is pulled thin', 'The two sides are pulled **away from each other**. The plate between them gets thin, like dough that you stretch.', 'Thin here'],
    [.43, 'The middle drops', 'The two sides keep moving apart, so there is more room between them. The thin plate breaks along slanting cracks, and the **middle slides down** into that room: a **rift valley**.', 'Rift valley', , 'Graben (rift valley)'],
    [.545, 'A volcano grows', 'Under the thin plate some rock melts. This **magma** gathers in a room below and climbs up. Mount **Longonot** is born.', 'Magma chamber', , 'Magma chamber'],
    [.655, 'Now stand here again', 'This is a real place: the edge of the **Great Rift Valley in Kenya**, as it is today. In front of you is **Longonot**.', 'Mount Longonot', , 'East African Rift'],
    [.735, 'Lakes fill the low places', 'To the right lies **Lake Naivasha**. Rift valleys often have lakes and volcanoes on their floor.', 'Lake Naivasha'],
    [.79, 'Later, the sea may come in', 'If the two sides keep moving apart, sea water fills the valley: a long, narrow **sea**, like the Red Sea.', 'Narrow sea'],
    [.86, 'Lava makes new sea floor', 'Look below once more. The plate has parted. Lava comes up in the gap, turns hard and becomes new **sea floor**. Then it parts again.', 'New sea floor', , 'Sea floor spreading'],
    [.948, 'It gets wider and wider', 'New floor is added all the time, only a few **centimetres** a year. That is about as fast as your nails grow. Millions of years go by.', 'Ridge', , 'Divergent boundary'],
    [1, 'An ocean is born', 'The two sides are far apart now: a wide **ocean**, like the Atlantic. The ridge in its middle stands above the water in a few places, like **Iceland**.', 'Part of the ridge', , 'Mid-ocean ridge'],
  ],
  text: ['This is how one continent becomes two. It takes tens of millions of years.', 'The place where plates move apart is called a **divergent** boundary.', 'The valley here is real: its heights and colours come from satellites. The land before it, the sea after it and everything under the ground are our picture. Depths are not to scale.'],
  exam: 'Order: rift valley (East Africa), narrow sea (Red Sea), ocean (Atlantic).',
  eg: 'South America and Africa parted in just this way.',
  facts: ['Divergent = **constructive**: new crust is made.', 'The place where the plates part is a **spreading site**. Best example: the Mid-Atlantic Ridge.', 'Lakes of the African rift valley: **Tanganyika, Malawi (Nyasa), Turkana, Albert, Edward, Naivasha**. Lake **Victoria** lies between the two arms, not in a rift.', 'At **Afar** in Ethiopia three cracks meet: Red Sea, Gulf of Aden, East African Rift.', 'Not every rift becomes an ocean. The **Narmada** and **Tapi** rivers of India flow in old rift valleys.'],
  marks: [
    point({ cut: [-890, -125] }, 'Crust', '', [['What it is', 'The outer, hard skin of the Earth. Under land it is about **30 km** thick on average, under oceans about **5 km**.']], from(.18, .335)),
    point({ cut: [-990, -305] }, 'Stiff mantle', '', [['What it is', 'The cold top of the mantle. With the crust it makes the plate: the **lithosphere**.']], from(.18, .335)),
    point({ cut: [-600, -455] }, 'Hot, soft rock', '', [['What it is', 'The **asthenosphere**. It is solid, but so hot that it flows very slowly.']], from(.17, .235)),
    point({ cut: [-600, -300] }, 'Rising hot rock', '', [['Why it rises', 'Hot rock is lighter than the colder rock around it. This slow turning is **convection**.']], from(.235, .44)),
    point({ cut: [-600, -122] }, 'Thin here', '', [['What happens', 'The plate is stretched, so it gets thin. Hot rock comes nearer to the surface.']], from(.345, .45)),
    point({ cut: [-104, -90], after: 'drop' }, 'Fault', '', [['What it is', 'A break along which rock has moved. Here the block above the slanting crack slid down: a **normal fault**. It happens where rock is pulled.']], from(.46, .56)),
    point({ was: [-400, -200] }, 'The edge was here', '', [['What it shows', 'The dashed lines mark where the two edges stood before. Both sides have moved **away** from them, and the valley is wider now.']], from(.46, .575)),
    point({ cut: [-760, -86], after: 'drop' }, 'Rift valley', '', [['What it is', 'A strip of land that dropped between two faults: a **graben**. A block left standing high between faults is a **horst**.'], ['Examples', 'East African Rift Valley, Rhine Valley, Narmada and Tapi valleys.']], from(.45, .66)),
    point({ cut: [-486, -150], after: 'grow' }, 'Magma chamber', '', [['What it is', 'A room of melted rock. The volcano gets its lava from here.'], ['Why rock melts here', 'The plate is thin, so the weight on the hot rock gets less. With less weight on it, hot rock melts.']], from(.56, .66)),
    point({ ll: [36.447, -.914], up: 4 }, 'Mount Longonot', '', [['What it is', 'A steep volcano with a crater on top. It is dormant: it sleeps, but is not dead.'], ['Others', '**Kilimanjaro** and **Mount Kenya** are also volcanoes of East Africa.']], from(.60, .80)),
    point({ ll: [36.35, -.79], up: 1 }, 'Lake Naivasha', '', [['What it is', 'A **freshwater** lake on the floor of the valley. It is a Ramsar site.'], ['Why a lake', 'Water collects in the low floor of a rift valley.']], from(.69, .80)),
    point({ ll: [36.35, -1.15], up: 3 }, 'Suswa volcano', '', [['Its shape', 'A wide, low volcano. Its top fell in and left a huge round hollow: a **caldera**.']], from(.70, .79)),
    point({ sea: [-20, -170] }, 'Narrow sea', '', [['Example', 'The **Red Sea**, between Africa and Arabia. It still gets wider by about 1 cm a year.']], from(.82, .865)),
    point({ cut: [75, -124, 1] }, 'New sea floor', '', [['What it is', 'Lava that turned hard. It is dark, heavy **basalt**.'], ['Youngest where?', 'In the middle. The farther from the ridge, the **older** the floor.']], from(.905, .958)),
    point({ cut: [0, -110, 1] }, 'Ridge', '', [['What it is', 'The place where the two plates part and lava comes up: the **mid-ocean ridge**.']], from(.905, .958)),
    point({ isle: 1 }, 'Part of the ridge', '', [['What it is', 'The **mid-ocean ridge**, where new floor is made. Most of it is under the water.'], ['Example', '**Iceland** is a part of the Mid-Atlantic Ridge that stands above the sea.']], from(.985)),
  ],
}
const HOTSPOT = {
  title: 'Islands far from any border', ...on('hotspot', { y: -2.4, turn: .30, tilt: .24, far: 29 }),
  chain: [
    [0, 'A puzzle: Hawaii', 'Hawaii has great volcanoes, but it stands in the **middle** of a plate, far from any border. Why?', 'Newest island', { far: 30 }],
    [.12, 'A fire that stays in place', 'A narrow column of very hot rock rises from deep below. It is called a **hotspot**.', 'Hotspot', { x: 2, far: 22, tilt: .12 }],
    [.30, 'It burns through the plate', 'It melts a hole, lava piles up, and at last an **island** stands above the sea.', 'Newest island', { x: 2, far: 22 }],
    [.46, 'But the plate moves on', 'The plate carries the island away from the fire. Its volcano goes out. Then a new one starts behind it.', { p: [-1.0, -2.3] }, { far: 27 }],
    [.70, 'Old islands sink', 'Waves and rain cut the old ones down, and the cooling floor sinks. At last they are under the sea.', 'Old, worn island', { x: -2, far: 24 }],
    [1, 'What we got', 'A **row** of islands: young and active at one end, old and dead at the other. The row shows which way the plate moved.', 'Newest island', { far: 30 }],
  ],
  text: ['There are three ways to get a volcanic island: a sinking plate (**Japan**), a ridge (**Iceland**), or a hotspot (**Hawaii**).'],
  exam: 'The hotspot stays in place. The plate moves over it. The youngest volcano stands above the hotspot.',
  eg: 'Hold a candle still and move a sheet of paper slowly over it. You get a line of burns.',
  facts: ['**Hawaii:** the Big Island in the south-east is the youngest. The islands get older to the north-west.', '**Réunion hotspot:** it made the **Deccan Traps**, and later the base of Lakshadweep, the Maldives and the Chagos islands.', 'Magma here is thin (basalt), so the volcanoes are wide **shields** and the lava flows quietly.', 'The Yellowstone hotspot in the USA lies under a **continent**.'],
  marks: [
    point({ f: (j) => [j.newest(), j.top(j.newest(), 4.45) + .05] }, 'Newest island', 'Active', [['Example', 'The Big Island of Hawaii with **Kilauea** and **Mauna Loa**.'], ['How tall', 'From its foot on the sea floor, **Mauna Kea** is taller than Mount Everest.']], from(.0)),
    layer({ p: [4.7, -5.4] }, 'Hotspot', 'Does not move', MELT, [['What it is', 'A narrow column of very hot rock (**mantle plume**).'], ['Exam point', 'It is not at a plate border.']], from(.10)),
    point({ f: (j) => { const x = 4.6 - j.away(-.06); return [x, j.top(x, 4.45) + .05] } }, 'Old, worn island', 'No longer active', [['What happens', 'It sinks and is cut down by waves. A flat mountain under the sea is called a **guyot**.']], from(.62)),
  ],
}
const SLIDE = {
  title: 'Plates that slide past', ...on('slide', { y: -.5, turn: .5, tilt: .50, far: 29 }),
  chain: [
    [0, 'Two plates side by side', 'The border runs through this land. A road and a river cross it. Watch the **road**.', 'Road', { far: 30 }],
    [.10, 'They want to slide', 'The back plate goes to the right, the front plate to the left. But at the border the rough rocks are **stuck**.', 'Stuck here', { far: 27 }],
    [.26, 'The land bends', 'The plates keep moving, but the edge is stuck. So the land bends, like a ruler that you bend with both hands.', 'Road', { far: 24, x: -2 }],
    [.46, 'Snap: an earthquake', 'The rock breaks loose. In a few seconds the ground jumps by **metres**. The road is cut in two.', 'Road', { far: 22, x: -2 }],
    [.62, 'It starts again', 'The rocks are stuck again, and the land slowly bends for the next quake.', 'Stuck here', { far: 27 }],
    [.79, 'Snap again', 'Many such jumps over millions of years carry the land hundreds of **kilometres**.', 'River', { far: 27, x: 2 }],
    [1, 'What we got', 'Many earthquakes, but **no volcano** and no high mountains. No plate is made and none is lost.', 'Road', { far: 29 }],
  ],
  text: ['This is called a **transform** boundary. The crack between the plates is a **transform fault**.', 'Most transform faults lie under the sea. They cut the mid-ocean ridges into pieces.'],
  exam: 'Transform boundary = conservative: crust is neither made nor destroyed. Shallow earthquakes, no volcanoes.',
  eg: 'The **San Andreas Fault** in California: the Pacific Plate slides past the North American Plate. In 1906 a great quake there destroyed most of San Francisco.',
  facts: ['**San Andreas Fault** (USA) and **North Anatolian Fault** (Türkiye) are the best known on land.', 'In New Zealand: the **Alpine Fault**.', 'Close to India: the **Chaman Fault** in Pakistan and Afghanistan.', 'Transform faults usually stand at a right angle to the mid-ocean ridge.', 'Bending and then snapping back is called **elastic rebound**.'],
  marks: [
    point({ gf: (j) => [-2.3 + j.disp(.6), .6, .04] }, 'Road', '', [['Look', 'It was straight. Now it has a step in it. Fences and roads across the San Andreas Fault look just like this.']]),
    line({ g: [1.4, 0, .05] }, 'Stuck here', 'The fault', [['What it is', 'The **fault**: the crack along which the plates slide.'], ['Why it shakes', 'The longer it is stuck, the more it bends, and the stronger the quake.']], from(.08, .97)),
    point({ gf: (j) => [5.56 + j.disp(1.2), 1.2, .1] }, 'River', '', [['Look', 'Rivers that cross the fault get a sharp bend. This shows how far the land has moved.']], from(.74)),
  ],
}
const quick = (name, o, chain, r) => ({ ...on(name, o), chain, marks: [], ...r })
const R = (sea, land, how) => `${sea}|${land}|${how}`
export const LAB = {
  title: 'Plate Lab: you decide', ...on('andes'), marks: [], chain: [],
  text: ['Choose what each plate carries and how they move. **Guess first**, then watch.'],
  exam: 'Ask three questions: What does each plate carry? How do they move? Which one is heavier?',
  eg: 'In Prelims, a question often gives you the plates and asks for the landform.',
  facts: ['Sea + land, together: trench, volcanoes, fold mountains.', 'Sea + sea, together: trench and island arc.', 'Land + land, together: high fold mountains, no volcano.', 'Apart: rift valley, narrow sea, ocean with a ridge.', 'Past: earthquakes only.'],
  lab: {
    [R('sea', 'land', 'together')]: quick('andes', {}, [[0, 'Sea plate meets land plate', 'Which one is heavier? Which one will go down?', { p: [-6, -1.4] }], [.35, 'The sea plate sinks', 'It is heavier. A deep trench forms.', { p: [-2.7, -1.8] }], [1, 'Trench, volcanoes, fold mountains', 'Like the **Andes**, with the Peru–Chile Trench.', { v: [0, .1] }]]),
    [R('sea', 'sea', 'together')]: quick('mariana', { turn: .36, tilt: .30 }, [[0, 'Sea plate meets sea plate', 'Both are heavy. The **older** one is colder. What will happen?', { p: [0, -1.9] }], [.35, 'The older one sinks', 'It makes a very deep trench.', { p: [-2.65, -2.4] }], [1, 'Trench and island arc', 'Like the **Mariana**, Aleutian and Tonga islands.', { v: [0, .15] }]]),
    [R('land', 'land', 'together')]: quick('himalaya', { y: -2.1, far: 33 }, [[0, 'Land plate meets land plate', 'Both are light. Can one of them sink?', { p: [6, -1] }], [.55, 'Neither can sink', 'So the rock folds and piles up.', { p: [1.2, -.6] }], [1, 'The highest fold mountains', 'Like the **Himalayas** and the **Alps**. Almost no volcano.', { g: [1.0, .2, .1] }]]),
    [R('land', 'land', 'apart')]: quick('rift', { y: -2.3, far: 30, tilt: .32 }, [[0, 'A continent is pulled apart', 'What comes first, a sea or a valley?', { g: [0, 3, .1] }], [.40, 'First a rift valley', 'Like **East Africa** today.', { g: [.2, 2.4, .05] }], [.55, 'Then a narrow sea', 'Like the **Red Sea**.', { p: [.3, -.05] }], [1, 'Then an ocean', 'Like the **Atlantic**, with a ridge in the middle.', { p: [0, -.95] }]]),
    [R('sea', 'sea', 'apart')]: quick('ridge', { y: -2.6, turn: .44, tilt: .36 }, [[0, 'Two sea plates move apart', 'What will fill the gap? (The water is taken away.)', { g: [0, 1.5, .02] }], [.4, 'Lava fills it', 'Hot rock rises and new floor is made.', { p: [0, -2.6] }], [1, 'A mid-ocean ridge', 'Like the **Mid-Atlantic Ridge**. The magnetic stripes are the proof.', { g: [3.2, 1.2, .02] }]]),
    [R('sea', 'land', 'apart')]: quick('rift', { y: -2.3, far: 30, tilt: .32, start: .96 }, [[.96, 'A trick question', 'Where sea floor and land part, there is usually **no** plate border at all.', { p: [-6.4, -.4] }], [1, 'It is one single plate', 'East of Brazil, land and sea floor move together. Such a quiet coast is a **passive margin**. India’s east coast is one too.', { p: [-6.4, -.4] }]]),
    past: quick('slide', { y: -.5, turn: .5, tilt: .50, far: 29 }, [[0, 'Two plates slide past', 'Nothing is pushed up and nothing sinks. So what can happen?', { g: [1.4, 0, .05] }], [.46, 'They get stuck, then jump', 'Each jump is an **earthquake**.', { g: [-2.6, .5, .05] }], [1, 'Earthquakes, no volcano', 'Like the **San Andreas Fault**. Under the sea, such faults cut the ridges into pieces.', { g: [1.4, 0, .05] }]]),
  },
}

// the order of the story
export const STEPS = [...DRIFT, SEAFLOOR, BLOCKS[0], RIDGE, DAL_STEP, ENGINE, PLATEMAP, RIFT, ...BLOCKS.slice(1, 8), HOTSPOT, MAGMA, SLIDE, ...BLOCKS.slice(8), ...INDIA, LAB]

// the names that exams use, under the sentence that explains them in plain words
const TERMS = {
  'The ground is not one piece': 'Lithosphere: crust + stiff top of the mantle', 'Each piece is a plate': 'Tectonic (lithospheric) plate', 'Under it: hot, soft rock': 'Asthenosphere', 'So the plates move': 'Plate tectonics', 'What if two plates meet?': 'Convergent boundary',
  'The heavy one goes under': 'Subduction', 'A very deep ditch in the sea': 'Oceanic trench', 'Water is squeezed out': 'Dehydration of the slab', 'The rock melts': 'Mantle wedge', 'Magma rises': 'Magma chamber', 'It breaks out: a volcano': 'Volcanic arc',
  'It gets squeezed': 'Subduction zone', 'Hot rock turns to liquid': 'Partial melting (flux melting)', 'It floats up': 'Buoyancy',
  'The older one': 'Density increases with age', 'The deepest places on Earth': 'Challenger Deep, Mariana Trench', 'A volcano under the sea': 'Submarine volcano, seamount', 'An island is born': 'Volcanic island', 
  'It begins in the dark': 'Pillow lava',
  'Two lands, a sea between': 'Tethys Sea', 'They touch': 'Continental collision', 'Neither goes under': 'Crustal shortening', 'The highest mountains': 'Fold mountains, Tibetan Plateau',
  'First sinking plate': 'Intra-oceanic subduction', 'Second crash: Asia': 'Suture zone (Indus–Tsangpo)', 'And the lid is thick': 'Crustal thickening',
  'Begin with flat layers': 'Sedimentary strata', 'Push from both sides': 'Compression', 'The layers bend': 'Folding', 'Two names to know': 'Anticline and syncline', 'Rain and ice cut it': 'Erosion',
  'A gentle push': 'Symmetrical fold', 'A harder push': 'Asymmetrical fold', 'It falls over': 'Overturned fold', 'It lies down': 'Recumbent fold', 'It breaks': 'Nappe (overthrust)',
  'Now pull it': 'Tension', 'It cracks': 'Normal fault', 'The sides stay high': 'Fault scarp', 'Two names in exams': 'Horst and graben',
  'The land swells': 'Laccolith', 'Rain never stops': 'Weathering and denudation', 'Soft rock goes first': 'Differential erosion', 'Only low hills are left': 'Residual (relict) mountains',
  'Hot rock rises': 'Decompression melting', 'It becomes new floor': 'Basalt', 'The floor moves away': 'Sea-floor spreading (Harry Hess)', 'Rock with a memory': 'Palaeomagnetism', 'Stripes like a mirror': 'Magnetic striping, magnetic reversals',
  'The Earth is hot inside': 'Radioactive decay, primordial heat', 'The same wheel as in the pot': 'Mantle convection (Arthur Holmes)', 'It rises here': 'Divergent boundary', 'It sinks here': 'Slab pull', 'And the ridge pushes': 'Ridge push',
  'The land is pushed up': 'Doming, crustal thinning', 'It cracks, the middle drops': 'Rift valley (graben)', 'We have this today': 'East African Rift', 'Real sea floor': 'Oceanic crust, spreading centre',
  'A fire that stays in place': 'Hotspot, mantle plume', 'But the plate moves on': 'Hotspot track', 'Old islands sink': 'Seamount, guyot',
  'They want to slide': 'Transform boundary', 'The land bends': 'Elastic strain', 'Snap: an earthquake': 'Elastic rebound',
}
for (const s of STEPS) for (const c of s.lab ? [] : s.chain ?? []) if (TERMS[c[1]] && !c[5]) { c[4] ??= {}; c[5] = TERMS[c[1]] }
export const MAGMAS = [['Silica', 'About 50%', 'About 60%', 'More than 70%'], ['Heat', '1,000–1,200 °C', '800–1,000 °C', '650–850 °C'], ['Flow (viscosity)', 'Runny (low)', 'Sticky (medium)', 'Very stiff (high)'], ['Gas', 'Little', 'More', 'Most'], ['Eruption', 'Quiet', 'Strong', 'Most violent'], ['Mountain', 'Shield, lava plateau', 'Composite cone', 'Lava dome, caldera'], ['Where', 'Ridge, hotspot, rift', 'Above a sinking plate', 'Mostly on continents'], ['Rock on top / below', 'Basalt / gabbro', 'Andesite / diorite', 'Rhyolite / granite'], ['Examples', 'Hawaii, Deccan Traps', 'Andes, Merapi', 'Yellowstone, Toba']]
export const MEET = [['Land parts', 'None', 'Rift valley, then a narrow sea', 'Yes', 'East Africa, Red Sea'], ['Sea floor parts', 'None: new floor is made', 'Mid-ocean ridge', 'Yes, mostly under water', 'Mid-Atlantic Ridge, Iceland'], ['Plates slide past', 'None', 'Long fault, earthquakes', 'No', 'San Andreas Fault'], ['Ocean + continent', 'Ocean plate (heavier)', 'Trench, volcanic and fold mountains', 'Yes, on the land', 'Andes, Cascades'], ['Ocean + ocean', 'Older, colder plate', 'Very deep trench, island arc', 'Yes, as islands', 'Mariana, Aleutian, Barren Island'], ['Continent + continent', 'Neither sinks deep', 'High fold mountains, plateau', 'Almost none', 'Himalayas, Alps, Urals']]
export const KINDS = [['Fold', 'Push from the sides', 'Layers bend', 'Himalayas, Alps, Andes, Rockies; old: Aravallis, Urals, Appalachians'], ['Block', 'Mostly pull', 'Crust breaks, blocks move', 'Vosges, Black Forest, Satpura'], ['Volcanic', 'Magma comes out', 'Lava and ash pile up', 'Fuji, Kilimanjaro, Barren Island'], ['Dome', 'Magma lifts from below', 'Magma stays inside', 'Black Hills, Henry Mountains'], ['Residual', 'Rain, wind, rivers', 'Old mountains wear down', 'Aravallis, Eastern Ghats']]
export const TRAPS = [['Wegener explained correctly what moves the continents.', 'He named the pole-fleeing force and the tidal force. Both are too weak. Convection currents came from **Arthur Holmes**.'], ['The oldest rocks lie at the mid-ocean ridge.', 'The **youngest** rocks lie there. The floor gets older away from the ridge.'], ['Hawaii lies on a plate border.', 'It lies in the middle of the Pacific Plate, over a **hotspot**.'], ['Continents float through the sea floor.', 'Whole **plates** move. The continents only ride on them.'], ['The Himalayas have volcanoes because plates collide there.', 'Volcanoes need a sinking **ocean** plate. Two continents make fold mountains.'], ['All islands near a trench are coral islands.', 'Islands beside a trench are mostly **volcanic**: an island arc.'], ['The Alps are block mountains.', 'The **Alps** are fold mountains. The **Vosges** are block mountains. UPSC 2024 changed them round.'], ['Hawaii is an island arc.', 'Hawaii stands over a **hotspot**, far from any plate edge.'], ['The sinking plate itself melts and makes the magma.', 'Mostly not. Its **water** melts the hot rock above it.'], ['Rift valleys are made by a push.', 'They are made by a **pull**. The middle block drops.']]
export const CHECK = [
  ['Gondwanaland was the northern part of Pangaea.', false, 'It was the southern part. The northern part was Laurasia.'],
  ['Rocks at equal distance on both sides of a mid-ocean ridge have the same age.', true, 'Both were made at the ridge at the same time and then moved apart.'],
  ['At a transform boundary new crust is made.', false, 'Crust is neither made nor lost there. The plates only slide past.'],
  ['The gold on the coast of Ghana came from rocks in Brazil.', true, 'The two lands were joined. This is one of the proofs of continental drift.'],
  ['When an ocean plate meets a continent, the ocean plate sinks.', true, 'It is made of heavy basalt. The continent is light granite.'],
  ['The Himalayas have many active volcanoes, because two plates collide there.', false, 'Both plates are continents. No wet ocean plate sinks there now, so almost no magma forms.'],
  ['When two ocean plates meet, the older one sinks.', true, 'The older plate is colder and so it is heavier.'],
  ['An anticline is a down-fold.', false, 'It is an up-fold, like the letter A. The down-fold is a syncline.'],
  ['The Narmada flows in a rift valley.', true, 'So does the Tapi. The Satpura stands between the two.'],
  ['The Aravallis are young fold mountains.', false, 'They are very old fold mountains, now worn down to residual hills.'],
]
export const PYQ = ['2025-A-025', '2018-A-057', '2014-A-013', '2013-A-015', '2024-A-010', '2012-A-048', '2018-A-085', '2026-A-034', '2013-A-018']
