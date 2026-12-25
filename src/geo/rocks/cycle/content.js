import { COOL, GREEN, HOT, PALE, ROSE, pt, stepOn } from '../step.js'
import { STEPS as SAND } from '../sedimentary/content.js'
import { X } from './chapter.js'

// Story 5 of the rocks chapter: the rock cycle. In the animation: only NCERT (Class 7 and 11), Active Recall and CSE questions. Extra examples stand in PAGE.
const on = stepOn(X), ALL = { y: -1.9, far: 41, turn: -.16, tilt: .12, tall: 1.2 }
// the same places inside the heap of sand as in the story of sedimentary rocks
const GRAINS = SAND.find((s) => s.scene === 'grains' && s.phase === 0).marks
export const STEPS = [
  {
    title: 'It can begin with fire', ...on('round', ALL), phase: 0,
    caps: ['One land, *cut open*.', 'Below: *melted rock*.', 'Lava *flows out*.', 'It *cools* and gets dark.', 'The first rock: *igneous*.'],
    chain: [
      [0, 'What is a rock?', 'Rock is the hard material that the land is made of. It looks as if it will never change. But it does change, very slowly. To see it, we cut the land open: a volcano, a river, a sea, and all that lies below.', null, { far: 41 }],
      [.13, 'Melted rock below', 'Deep in the Earth it is so hot that rock is liquid. This glowing liquid is **magma**. It is lighter than the rock around it, so it rises.', 'Magma', { far: 27, x: -7.4, y: -1.6 }],
      [.28, 'Some comes out', 'At the top it flows over the ground. Now we call it **lava**.', 'Lava', { far: 17, x: -8.4, y: 5.4, turn: .10, tilt: .62 }],
      [.54, 'It cools', 'The air takes the heat away. Watch the lava: the bright yellow becomes red, and the red becomes black. The liquid is now solid rock. Below the ground the same happens, but much more slowly.', ['Lava rock', 'Granite'], { far: 21, x: -7.6, y: 3.9, turn: .10, tilt: .52 }],
      [.84, 'Igneous rock', 'Rock that was liquid and became solid is **igneous rock**. This is the first family of rocks, so we begin our journey here.', ['Lava rock', 'Granite'], { far: 27, x: -6.4, y: .6 }, 'Igneous rocks are primary rocks'],
    ],
    text: ['We could begin at any other place too. A circle has no first point.'],
    exam: 'Igneous rocks are primary rocks, and other rocks (sedimentary and metamorphic) form from these primary rocks.',
    eg: 'New rock is born in this way today in Iceland and Hawaii.',
    facts: ['The idea of a repeating cycle goes back to **James Hutton**, a Scottish scientist of the 18th century.'],
    marks: [pt([-10.4, -6.2], 'Magma', 'Melted rock', null, HOT), pt([-7.7, 4.85, 5.2], 'Lava', 'Melted rock, outside', null, HOT), pt([-7.7, 4.85, 5.2], 'Lava rock', 'Igneous, outside', null, COOL), pt([-4.6, -2.8], 'Granite', 'Igneous, below', null, ROSE)],
  },
  {
    title: 'Sun, cold and rain make it weak', ...on('breaking', { far: 17, turn: .16, tilt: .10, tall: 1.2 }), phase: 0,
    caps: ['The rock lies *in the open*.', 'Hot day: *it grows a little*.', 'Cold night: *it shrinks*.', 'So it gets *cracks*.', 'Rain goes *into the cracks*.', 'Iron in the rock *rusts*.'],
    chain: [
      [0, 'A piece of igneous rock', 'Our new rock now stands under the open sky. Many things work on it, not only rain. Let us look at them one by one.', 'Igneous rock', { far: 17, y: 1.7 }],
      [.13, 'First: the heat of the day', 'Things grow a very little when they get hot. The outside gets hot first.', null, { far: 14, turn: .06, y: 1.7 }],
      [.33, 'Second: the cold of the night', 'Things shrink when they get cold. This goes on every day and every night.', null, { far: 13, turn: -.06, y: 1.7 }],
      [.47, 'The skin cracks', 'A wire that you bend again and again breaks. The skin of the rock gives way in the same way.', 'Cracks', { far: 9, y: 2.0, x: .3, turn: .02 }, 'Physical weathering'],
      [.60, 'Third: rain', 'Rain carries two gases from the air into the cracks: **carbon dioxide** and **oxygen**.', 'Rain water', { far: 15, y: 2.2 }],
      [.80, 'The minerals change', 'Carbon dioxide makes the water a weak acid that eats some minerals. Oxygen turns iron into rust.', 'Rust', { far: 9.5, y: 2.0, x: -.2, turn: .10 }, 'Chemical weathering'],
    ],
    text: ['Everything that breaks a rock in this way is called an **agent of weathering**.'],
    exam: 'Rocks at the surface are exposed to denudational agents and are broken up into various sizes of fragments.',
    eg: 'Old stone statues in the open slowly lose their sharp lines.',
    facts: ['UPSC (2024): rain weathers rocks **because** it holds carbon dioxide and oxygen.'],
    marks: [pt([1.2, 2.9, 1.6], 'Igneous rock', 'Hard, but not for ever', null, PALE), pt([.4, 2.3, 2.1], 'Cracks', 'Thin at first', null, HOT), pt([-2.6, 4.6, 2], 'Rain water', 'With two gases', null, COOL), pt([-.8, 1.9, 2.3], 'Rust', 'Iron and oxygen', null, HOT)],
  },
  {
    title: 'Ice, roots and wind break it', ...on('breaking', { far: 13, turn: .10, tilt: .10, tall: 1.2 }), phase: 1, joined: true,
    caps: ['Water stays in the *cracks*.', 'As ice, it *pushes*.', 'Roots *push too*.', 'The rock *falls apart*.', 'Wind takes the *dust*.'],
    chain: [
      [0, 'Water waits', 'After the rain, water stays deep in the cracks.', 'Water in the crack', { far: 11, y: 1.7 }],
      [.10, 'Fourth: ice', 'When water freezes it needs more room. It pushes the two sides apart.', null, { far: 9.5, y: 2.1 }],
      [.34, 'Fifth: plants', 'Roots grow into the crack. As they get thicker, they open it more. Animals that dig help too.', 'Roots', { far: 9.5, y: 2.5, x: .1 }],
      [.58, 'It breaks', 'The pieces lose their hold, roll down and lie around the old rock.', 'Pieces', { far: 15, y: 1.2 }],
      [.90, 'Weathering', 'The big rock is now many small pieces. This breaking, in the place where the rock stands, is **weathering**.', null, { far: 18, y: 1.4 }, 'Weathering'],
    ],
    text: ['Heat, cold, rain, ice, plants, animals and wind: all of them work together, and they need a very long time.'],
    exam: 'Weathering breaks rocks where they stand. Erosion carries the pieces away.',
    eg: 'A small plant in a wall can open the bricks in a few years.',
    facts: ['**Weathering** is only one part of the rock cycle. It is not the cycle itself.'],
    marks: [pt([.3, 2.6, 1.7], 'Water in the crack', 'It stays after rain', null, COOL), { ...pt([0, 0, 0], 'Roots', 'They get thicker', null, GREEN), root: true }, pt([3.4, .5, 2.8], 'Pieces', 'The same stone', null, PALE)],
  },
  {
    title: 'A river carries the pieces to the sea', ...on('bed', { far: 20, turn: .10, tilt: .34, tall: 1.2 }),
    caps: ['The river *takes the pieces*.', 'They hit each other and *get round*.', '*Sand* sinks near the coast.', '*Mud* goes far out.'],
    chain: [
      [0, 'On their way', 'Rain washes the pieces into a river. The fast water pushes them along.', 'River', { x: -11, y: 1.5, z: -.4, far: 12, turn: .42, tilt: .24 }],
      [.20, 'Smaller and rounder', 'Follow this stone. On the long way it loses its corners. Big pieces become small ones, and small ones become sand.', 'One stone', { x: -6.6, y: .5, z: .1, far: 8.6, turn: .10, tilt: .52 }, 'Erosion and transport'],
      [.60, 'Sand sinks', 'In the sea the water is slow. The heavy sand sinks first.', 'Sand', { x: 7.6, y: -.6, z: -.6, far: 14, turn: .06, tilt: .42 }],
      [.80, 'Mud sinks last', 'The finest pieces float a long way before they sink. All this loose material is called **sediment**.', 'Mud', { x: 13, y: -.6, z: -2, far: 22, turn: -.40, tilt: .30 }, 'Deposition'],
    ],
    text: ['Wind and moving ice can carry sediment too.'],
    exam: 'Fragments are transported by different agencies and deposited.',
    eg: 'The Ganga and the Brahmaputra carry the Himalaya to the Bay of Bengal, piece by piece.',
    facts: [],
    marks: [pt([-10, 1.5, .2], 'River', 'Fast on the slope', null, COOL), { ...pt([0, 0, 0], 'One stone', 'Watch its corners', null, HOT), hero: true }, pt([7.4, -.9, 1.5], 'Sand', 'Near the coast', null, HOT), pt([16.5, -.1, .5], 'Mud', 'Far from the coast', null, PALE)],
  },
  {
    title: 'Loose sand becomes rock again', ...on('grains', { far: 17, turn: .10, tilt: .12, tall: 1.4 }), phase: 0,
    caps: ['Loose *sand* from the river.', 'The same sand, *much bigger*.', '*Water* in the spaces.', 'New layers *press*.', 'Minerals *glue*.', 'A *sedimentary* rock.'],
    chain: [
      [0, 'Loose sand', 'On the sea floor lies sand. Its grains do not hold each other yet.', 'Loose sand', { x: -9.4, y: 1.4, z: 0, far: 11, turn: .16, tilt: .16 }],
      [.12, 'Now we make the grains big', 'In the glass box we show the same grains much bigger. Between them there are empty spaces.', 'Sand grain', { x: 0, y: 3.2, z: 0, far: 16.5, turn: .16, tilt: .13 }],
      [.33, 'Water comes in', 'Sea water fills the spaces.', 'Water in the spaces', { x: 0, y: 2.2, z: 0, far: 10, turn: .10, tilt: .12 }],
      [.44, 'Pressed', 'New layers settle on top. Their weight pushes the grains together and the water out.', 'New layers', { x: 0, y: 3.5, z: 0, far: 17, turn: .10, tilt: .12 }, 'Compaction'],
      [.65, 'Glued', 'The water leaves a little mineral on the grains. It holds them together like glue.', 'Natural glue', { x: 0, y: 2.2, z: 0, far: 10, turn: .10, tilt: .12 }, 'Cementation'],
      [.84, 'The second family', 'The loose sand is now a hard rock: **sandstone**. A rock made from settled pieces is a **sedimentary rock**.', 'Sandstone', { x: 9.2, y: 1.3, z: 0, far: 10.5, turn: .10, tilt: .15 }, 'Sedimentary rock'],
    ],
    text: ['The pieces can come from **any** rock: igneous, metamorphic, or an older sedimentary rock.'],
    exam: 'Igneous and metamorphic rocks give fragments that become sediments, and sediments become sedimentary rocks.',
    eg: 'Quartz grains of a granite can lie in a sandstone today.',
    facts: [],
    marks: GRAINS,
  },
  {
    title: 'Down into heat and pressure', ...on('round', ALL), phase: 2,
    caps: ['The layers *go down*.', 'Hotter. *Pressed harder*.', 'Bands and folds: *metamorphic*.'],
    chain: [
      [0, 'Down it goes', 'The outer shell of the Earth is made of big pieces called **plates**. They move slowly. Where one goes down below another, it carries the rock deep into the Earth.', 'Sedimentary rock', { far: 29, x: 5, y: -2.4 }],
      [.22, 'It changes', 'Deep down it is hot, and the weight above presses hard. The rock stays solid, but its small crystals grow again in a new form, as clay becomes a brick in a fire.', null, { far: 22, x: 1.4, y: -3.4 }],
      [.70, 'Metamorphic rock', 'The layers are now bent bands of new minerals. A rock that changed while it was solid is a **metamorphic rock**, the third family.', 'Metamorphic rock', { far: 21, x: -.4, y: -3.6 }, 'Metamorphism'],
    ],
    text: ['Igneous rock can go this way as well. It does not have to become sedimentary first.'],
    exam: 'Igneous and sedimentary rocks can turn into metamorphic rocks.',
    eg: 'Limestone that goes down here becomes marble.',
    facts: ['The word for a plate going down below another is **subduction**.'],
    marks: [pt([8.4, -4.1], 'Sedimentary rock', 'On its way down', null, HOT), pt([-.6, -6.0], 'Metamorphic rock', 'Changed, still solid', null, ROSE)],
  },
  {
    title: 'It melts and begins again', ...on('round', ALL), phase: 3,
    caps: ['Deeper still: *it melts*.', 'It is *magma* again.', 'It rises, and the circle *is closed*.'],
    chain: [
      [0, 'Too hot to stay solid', 'Still deeper it is even hotter. Ice melts in your hand, and rock melts here.', null, { far: 26, x: -3, y: -3.6 }],
      [.30, 'Molten magma', 'The old rock is gone. Its material lives on in the magma.', 'Magma', { far: 24, x: -6.4, y: -3.4 }, 'Melting'],
      [.62, 'Up to the surface', 'The magma rises and cools, and becomes igneous rock once more.', 'New igneous rock', { far: 34, x: -4 }, 'The original source of igneous rocks'],
    ],
    text: ['Now you know why igneous rocks can also come from older rocks.'],
    exam: 'Crustal rocks once formed may be carried down into the mantle through subduction. They melt there and turn into molten magma, the original source for igneous rocks.',
    eg: 'Melt an old gold ring and you can make a new one. The gold is the same.',
    facts: ['Not all rock comes this far. Much of it is lifted up again before it melts.'],
    marks: [pt([-10.2, -6.4], 'Magma', 'Melted old rock', null, HOT), pt([-7.6, 3.6, 6.05], 'New igneous rock', 'Born again', null, COOL)],
  },
  {
    title: 'Every rock can become any other', ...on('ways', { y: .7, far: 21, turn: .03, tilt: .40, tall: 1.55 }), roll: true,
    caps: ['Three *families*.', 'Break and settle: *sedimentary*.', 'Heat and pressure: *metamorphic*.', 'Melt and cool: *igneous*.', 'No fixed order. *Many ways*.'],
    chain: [
      [0, 'Igneous, sedimentary, metamorphic', 'You know all three families now. The arrows show what can happen to each.', ['Igneous', 'Sedimentary', 'Metamorphic'], { far: 21 }],
      [.13, 'Blue: it breaks and settles', 'Any rock on the surface can be broken. The pieces make a **sedimentary** rock.', 'Sedimentary', { far: 19 }],
      [.33, 'Orange: heat and pressure', 'Any rock deep below can change without melting. It becomes **metamorphic**.', 'Metamorphic', { far: 19 }],
      [.53, 'Red: it melts and cools', 'Any rock can melt. When the liquid cools, the new rock is **igneous**.', 'Igneous', { far: 19 }],
      [.80, 'There are short cuts', 'Granite can become gneiss without being sand first. Sandstone can melt without a stop between.', ['Igneous', 'Sedimentary', 'Metamorphic'], { far: 21 }, 'The route depends on what happens to the rock'],
    ],
    text: ['To name the new rock, look only at the **last** process: settled, changed while solid, or cooled from liquid.'],
    exam: 'Igneous rocks can be changed into metamorphic rocks. The fragments of igneous and metamorphic rocks can form sedimentary rocks. Sedimentary rocks themselves can turn into fragments.',
    eg: 'One long way: granite, then sand, then sandstone, then quartzite.',
    facts: ['Even a metamorphic rock can change again into another metamorphic rock.'],
    marks: [{ ...pt([.3, 2.4, -3.2], 'Igneous', 'Cooled from liquid', null, ROSE), side: 1 }, { ...pt([5.0, 2.3, 1.7], 'Sedimentary', 'Pieces that settled', null, COOL), side: 1 }, { ...pt([-5.0, 2.3, 1.7], 'Metamorphic', 'Changed while solid', null, HOT), side: -1 }],
  },
  {
    title: 'A circle without an end', ...on('round', ALL), phase: 4,
    caps: ['Now see it *all at once*.', 'Inner *heat* moves plates.', 'Sun and water *break the land*.', 'No beginning, *no end*.'],
    chain: [
      [0, 'The whole way', 'Up as magma, down the river, into the sea, below the ground, and up again.', null, { far: 41 }],
      [.25, 'What drives it from inside', 'The heat of the Earth moves the plates. They lift mountains and pull rock down.', 'Heat of the Earth', { far: 34, x: -3, y: -1.6 }],
      [.50, 'What drives it from outside', 'The heat of the Sun makes wind and rain, and they wear the mountains down.', 'Sun, wind and rain', { far: 34, x: 1, y: 1 }],
      [.80, 'Old rocks do not stay for ever', 'They change into new ones, again and again. This is the **rock cycle**.', ['Igneous', 'Sedimentary', 'Metamorphic'], { far: 41 }, 'Rock cycle'],
    ],
    text: ['Without the inner heat there would be no new mountains, and the land would slowly become flat.'],
    exam: 'Rocks do not remain in their original form for long but may undergo transformation. The rock cycle is a continuous process through which old rocks are transformed into new ones.',
    eg: 'The stone in your hand may have been sand, a mountain and magma before.',
    facts: ['UPSC (2013) asked what changes the surface of the Earth. The answer includes radiation from the Sun, heat inside the Earth, gravity, plate movements, and the rotation and revolution of the Earth.'],
    marks: [pt([-10.2, -6.4], 'Heat of the Earth', 'It drives from below', null, HOT), pt([-1.8, 3.4, 5.6], 'Sun, wind and rain', 'They drive from above', null, COOL), pt([-7.6, 3.6, 6.05], 'Igneous', 'Cooled', null, ROSE), pt([8.6, -3.9], 'Sedimentary', 'Settled', null, COOL), pt([-.2, -6.0], 'Metamorphic', 'Changed', null, HOT)],
  },
]

export const PAGE = {
  world: 'rock-cycle',
  places: {
    title: 'The rock cycle in India', lead: 'These examples go beyond NCERT. Each place shows one part of the circle.', name: 'Where to see each part', head: ['Part of the circle', 'Place', 'What happens there'],
    rows: [
      ['Magma comes out', 'Barren Island, Andaman and Nicobar', 'The only active volcano of India makes new igneous rock.'],
      ['Rock breaks', 'Himalayan rivers', 'Fast rivers cut deep valleys and carry huge amounts of sand and mud.'],
      ['Sediment settles', 'Bengal Fan, Bay of Bengal', 'Mud from the Ganga and the Brahmaputra builds the largest underwater fan of the world.'],
      ['Rock is pressed and heated', 'Below the Himalaya', 'India still pushes into Asia, so rock deep below is changing now.'],
      ['Rock is lifted up', 'High Himalaya', 'Sea fossils lie in rocks that are now kilometres above the sea.'],
    ],
  },
  tables: [
    { title: 'Name the last process, name the rock', name: 'Processes', head: ['What happened last?', 'New rock', 'Key words'], rows: [['Liquid became cool and hard', 'Igneous', 'Cooling, crystals'], ['Pieces settled and were glued', 'Sedimentary', 'Compaction, cementation, layers'], ['Solid rock was heated and pressed', 'Metamorphic', 'Recrystallisation, foliation, banding']] },
    { title: 'Three families side by side', name: 'Comparison', head: ['', 'Igneous', 'Sedimentary', 'Metamorphic'], rows: [['Looks like', 'Crystals that lock together', 'Grains in layers', 'Sheets or wavy bands'], ['Fossils', 'Very rare', 'Common', 'Rare, blurred'], ['Good for', 'Metals, hard building stone', 'Coal, oil, gas, cement, water', 'Marble, slate, gems, graphite'], ['Examples', 'Granite, basalt', 'Sandstone, limestone, coal', 'Marble, quartzite, slate, gneiss']] },
    { title: 'What the cycle gives to life', lead: 'The cycle is not only about stones. Plants need what weathering sets free.', name: 'Links with other subjects', head: ['Link', 'How'], rows: [['Phosphorus cycle', 'Weathering of rocks is the main source of phosphorus for plants (asked in 2021).'], ['Carbon', 'Limestone and coal keep carbon in the ground for a very long time.'], ['Soil', 'Every soil begins with a rock that breaks down.']] },
  ],
  traps: [
    ['The rock cycle always goes igneous, sedimentary, metamorphic.', 'There is **no fixed order**. Igneous rock can become metamorphic directly.'],
    ['Rock cycle and weathering mean the same.', 'Weathering is only **one part** of it.'],
    ['A metamorphic rock cannot change any more.', 'It can break, melt, or change again.'],
    ['The rock cycle began long ago and has now stopped.', 'It never stops. It goes on now, but very slowly.'],
  ],
  check: [
    ['Sedimentary rock can become igneous without a named metamorphic stage.', true, 'It only has to melt and then cool.'],
    ['Granite can become sandstone.', true, 'It breaks into sand, and the sand is pressed and glued.'],
    ['The rock cycle has a fixed starting point.', false, 'It is a circle.'],
    ['Weathering of rocks is the main source of phosphorus in the phosphorus cycle.', true, 'This was asked in 2021.'],
    ['If a rock melts and cools again, it is metamorphic.', false, 'It is igneous.'],
  ],
  pyq: ['2013-A-018', '2021-A-027', '2001-archive-088', '2024-A-007'],
}
