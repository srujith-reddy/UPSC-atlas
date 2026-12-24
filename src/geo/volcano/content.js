// The story of the volcano, one step at a time. at, turn, tilt, far: where the camera looks and from where.
// open, fill, gas, erupt, steam, flow: see world.js. dark: 0 day, 1 deep underground. marks: labels pinned to a place [x, y, z].
// exam: the one line to remember. eg: real examples. facts: what Prelims can ask.
const FRONT = 0.785
export const STEPS = [
  {
    title: 'A mountain with a door',
    text: ['From far away, this looks like any other mountain. But it has an opening at the top, and that opening leads deep into the Earth.', 'A **volcano** is an opening in the ground through which melted rock, ash and gas come out.'],
    exam: 'Volcano = the opening. The mountain is only what piles up around it.',
    eg: 'Mount Fuji in Japan, Etna in Italy, Barren Island in India.',
    facts: ['What comes out: gases, liquid lava, and solid pieces such as ash and rock.', 'It can be on land or under the sea. Most of the Earth’s eruptions happen on the sea floor.', 'Not every volcano is a mountain. Lava can also pour out of a long crack: a **fissure**.'],
    at: [0, -0.6, 0], turn: FRONT, tilt: 0.36, far: 34, steam: 1, fill: 0.7,
    marks: [{ at: [0, 5.6, 0], text: 'The opening' }],
  },
  {
    title: 'Let us open it',
    text: ['We lift out one piece, like a slice of cake. Now you can see the inside.', 'The Earth’s hard outer skin is the **crust**. Near the top, it often has layers of sand, mud and lime that turned to stone. Below them lies older, harder rock.'],
    exam: 'Go deeper and it gets hotter. In the crust, by about 25–30 °C for every kilometre.',
    eg: 'The Kolar gold mines went more than 3 km down, and the rock there was too hot to touch for long.',
    facts: ['Crust under land: about 35 km thick on average, up to about 70 km under the Himalayas.', 'Crust under the sea: only about 5–10 km thick, and made mostly of basalt.', 'The crust and the hard top of the mantle together are the **lithosphere**. It is broken into plates.'],
    at: [0, -1.8, 0], turn: FRONT, tilt: 0.24, far: 34, open: 1,
    marks: [{ at: [6.5, -0.5, 0], text: 'Layered rock' }, { at: [7.6, -4, 0], text: 'Older, harder rock' }, { at: [0, -8.3, 7], text: 'Very hot rock' }],
  },
  {
    title: 'Why does rock melt?',
    text: ['Below the crust is the **mantle**. It is very hot, but it is mostly solid, because the weight above keeps it squeezed.', 'It melts in two main ways. The squeeze gets less, when hot rock moves up. Or water gets in and makes melting easier, when a sea plate sinks below another plate.'],
    exam: 'Magma does not come from the Earth’s core. It forms in the upper mantle and the crust.',
    eg: 'Iceland (plates pull apart), Japan (one plate sinks), Hawaii (a hot spot).',
    facts: ['Below the plates is the **asthenosphere**, a weak, soft layer. Magma often starts near here.', 'Only a small part of the rock melts, not all of it.', 'Three places where this happens: plates pulling apart, one plate sinking, and hot spots.'],
    at: [0.6, -6.6, 0.6], turn: FRONT, tilt: 0.16, far: 15, open: 1, dark: 0.8,
    marks: [{ at: [3.6, -8, 0], text: 'Rock begins to melt here' }],
  },
  {
    title: 'A pool of melted rock',
    text: ['Melted rock under the ground is called **magma**. It is lighter than the solid rock around it, so it slowly rises.', 'It collects in a big pocket called the **magma chamber**. Think of it as the volcano’s fuel tank.'],
    exam: 'Under the ground: magma. On the ground: lava.',
    eg: 'The chamber under Yellowstone, in the USA, is one of the largest known.',
    facts: ['Magma is melted rock, crystals and gas, all mixed together.', 'The more **silica** in it, the stickier it is.', 'If a chamber empties quickly, the ground above can fall in. That makes a **caldera**.'],
    at: [0.8, -4.6, 0.8], turn: FRONT, tilt: 0.12, far: 20, open: 1, fill: 0.355, dark: 0.75,
    marks: [{ at: [0, -5.3, 2.4], text: 'Magma chamber' }],
  },
  {
    title: 'Gas starts to push',
    text: ['Magma has gas hidden in it, like a closed bottle of soda. Deep down, the weight above keeps the gas in.', 'When magma rises, the weight gets less. The gas comes out as bubbles. The bubbles grow, and they push.'],
    exam: 'The main gas is water vapour. Then come carbon dioxide and sulphur dioxide.',
    eg: 'Open a shaken bottle of soda: the gas rushes out and carries the drink with it.',
    facts: ['Order to remember: water vapour, then carbon dioxide, then sulphur dioxide.', 'Small amounts of nitrogen, hydrogen sulphide, hydrogen chloride and others also come out.', 'More gas and stickier magma mean a more violent eruption.'],
    at: [0.9, -5.4, 0.9], turn: FRONT, tilt: 0.05, far: 10.5, open: 1, fill: 0.44, gas: 1, dark: 0.85,
    marks: [{ at: [1.3, -5.9, 0], text: 'Bubbles of gas' }],
  },
  {
    title: 'Up the pipe',
    text: ['The push breaks the rock above, and magma climbs through a **pipe**.', 'The mouth of the pipe is the **vent**. The bowl around it is the **crater**. Some magma finds a side way out, and makes a **side vent**.'],
    exam: 'Vent = the hole. Crater = the bowl around the hole.',
    eg: 'Etna has hundreds of small cones on its sides, made by side vents.',
    facts: ['A small cone on the side of a big volcano is a **parasitic cone**.', 'A crater is made mostly by material thrown out. A **caldera** is much bigger and is made by collapse.', 'A crater or caldera can fill with water and become a lake: Lake Toba, Crater Lake.'],
    at: [0, 0.2, 0], turn: FRONT, tilt: 0.14, far: 24, open: 1, fill: 0.84, gas: 0.6, dark: 0.45, steam: 1,
    marks: [{ at: [0, 2.7, 0], text: 'Pipe' }, { at: [0, 5, 0], text: 'Crater' }, { at: [0, 0.62, 3.45], text: 'Side vent' }],
  },
  {
    title: 'It erupts!',
    text: ['The gas wins. Lava, ash and gas burst out together, and the ash can rise many kilometres.', 'Pieces of rock and ash thrown out like this are called **pyroclasts**. The word means “broken by fire”.'],
    exam: 'Sticky magma holds its gas, so it explodes. Runny magma lets gas go, so it flows quietly.',
    eg: 'Pinatubo in the Philippines (1991), Vesuvius in Italy (79 CE), Krakatau in Indonesia (1883).',
    facts: ['Pieces by size: **ash** (below 2 mm), **lapilli** (2–64 mm), **bombs and blocks** (above 64 mm).', 'A **pyroclastic flow** is a very fast, burning-hot cloud of gas, ash and rock. It is the deadliest part.', 'A **lahar** is a mudflow of ash and water. It can come long after the eruption.', 'Sulphur dioxide high in the air makes tiny drops that reflect sunlight. Pinatubo cooled the Earth by about 0.5 °C for a while.'],
    at: [0, 2.6, 0], turn: FRONT, tilt: 0.15, far: 38, open: 1, fill: 0.84, gas: 0.8, erupt: 1, steam: 1, flow: 0.25, dark: 0.32,
    marks: [{ at: [-0.6, 9.6, 0], text: 'Ash and gas' }, { at: [0, 5.6, 0], text: 'Lava' }],
  },
  {
    title: 'Lava runs down',
    text: ['Now the melted rock is out in the open, so we call it **lava**. It follows the valleys on the slope, just like water.', 'Its skin cools first and turns dark. Below that skin, it still glows and moves.'],
    exam: 'Little silica: thin lava, runs far. Much silica: sticky lava, piles up near the vent.',
    eg: 'Kilauea in Hawaii has runny lava that flows a long way.',
    facts: ['**Basaltic lava**: little silica, about 1,000–1,200 °C, runny. It makes wide, gentle slopes.', '**Rhyolitic lava**: much silica, cooler, very sticky. It makes steep domes.', 'Lava cools fast, so its crystals are tiny. **Basalt** is the most common lava rock.', 'Basalt can crack into six-sided columns as it cools.'],
    at: [1, 1.5, 1], turn: 1.0, tilt: 0.4, far: 19, open: 0, fill: 0.84, erupt: 0.45, steam: 1, flow: 1, dark: 0.12,
    marks: [{ at: [2.6, 1.9, 1.7], text: 'Lava in a valley' }],
  },
  {
    title: 'How the mountain grew',
    text: ['Look at the bands inside. Dark bands are old lava. Pale bands are old ash. Every eruption added a new coat.', 'A tall volcano built like this is a **composite volcano**, or **stratovolcano**.'],
    exam: 'Composite volcano: layers of lava and ash, steep sides. Mount Fuji is one.',
    eg: 'Fuji (Japan), Mayon (Philippines), Cotopaxi (Ecuador), Barren Island (India).',
    facts: ['Composite volcanoes are common where one plate sinks below another.', 'Hardened ash becomes a rock called **tuff**.', 'Rock made from cooled magma or lava is **igneous** rock.'],
    at: [0, 2.2, 0], turn: FRONT, tilt: 0.1, far: 15, open: 1, fill: 0.7, steam: 1,
    marks: [{ at: [1.75, 2.1, 0], text: 'Old lava' }, { at: [0, 1.7, 1.75], text: 'Old ash' }],
  },
  {
    title: 'Magma that got stuck',
    text: ['Some magma never gets out. It cools slowly below the ground and turns to hard rock.', 'A **sill** lies flat between layers. A **dyke** cuts across them. A **laccolith** pushes the layers up like a dome. The biggest body of all is a **batholith**.'],
    exam: 'Sill: with the layers. Dyke: across the layers. Slow cooling gives big crystals, as in granite.',
    next: ['See how each one forms', '/geography/magma-bodies'],
    eg: 'The Ranchi plateau has large areas of granite that cooled deep below and came up as the land wore away.',
    facts: ['Rock that cooled deep below is **plutonic** (granite). Rock that cooled on top is **volcanic** (basalt).', '**Lopolith**: a saucer shape. **Phacolith**: a wavy lens in folded rock.', 'We can see these bodies only after rain and rivers remove the rock above.'],
    at: [0.4, -3.2, 0.4], turn: FRONT, tilt: 0.1, far: 24, open: 1, fill: 0.96, dark: 0.55, steam: 1,
    marks: [{ at: [3.2, -2, 0], text: 'Sill' }, { at: [5.9, -2.7, 0], text: 'Laccolith' }, { at: [0, -4, 6.3], text: 'Dyke' }],
  },
  {
    title: 'Quiet again. For now.',
    text: ['When the gas is spent, the eruption stops. Rain and roots slowly break the ash and lava into soil that crops love. That is why people live near volcanoes.', 'Turn the mountain with your finger or mouse and look around. Then scroll down for India, the types and the PYQs.'],
    exam: 'Active: has erupted in recent history. Dormant: asleep, but can wake. Extinct: not expected to erupt again.',
    eg: 'The slopes of Etna and Vesuvius, and the island of Java, are full of farms.',
    facts: ['Good side: rich soil, minerals, heat for electricity, new land, tourism.', 'After-signs: **geysers** and **hot springs** (hot water), **fumaroles** (gas and steam).', 'Barren Island is active. Narcondam is dormant.'],
    at: [0, -0.4, 0], turn: 0.25, tilt: 0.3, far: 33, open: 0, fill: 0.6, steam: 0.7, flow: 0,
    marks: [],
  },
]

export const SHAPES = [
  { id: 'shield', name: 'Shield volcano', like: 'A shield lying on the ground', lava: 'Thin and runny (basalt)', erupts: 'Mostly quiet', eg: 'Mauna Loa, Hawaii' },
  { id: 'strato', name: 'Composite volcano', like: 'A tall, steep cone', lava: 'Sticky, in layers with ash', erupts: 'Often explosive', eg: 'Mount Fuji, Japan. Barren Island, India' },
  { id: 'cinder', name: 'Cinder cone', like: 'A small, steep heap', lava: 'Lumps thrown up, which fall around the vent', erupts: 'Short bursts', eg: 'Parícutin, Mexico' },
  { id: 'caldera', name: 'Caldera', like: 'A giant bowl, often with a lake', lava: 'The chamber empties and the top falls in', erupts: 'The most violent of all', eg: 'Toba, Indonesia' },
]

export const PLACES = [
  { name: 'Where plates push together', text: 'One plate sinks below the other. Water from it helps the rock above to melt.', eg: 'The Pacific Ring of Fire, with more than half of the world’s volcanoes of the last 12,000 years', art: 'push' },
  { name: 'Where plates pull apart', text: 'A gap opens. Hot rock rises, the squeeze gets less, and it melts.', eg: 'The Mid-Atlantic Ridge and Iceland. The East African Rift', art: 'pull' },
  { name: 'Over a hot spot', text: 'Very hot rock rises in one place, far from any plate edge. The plate moves over it, so a line of volcanoes forms.', eg: 'Hawaii. Réunion', art: 'spot' },
]

export const INDIA = [
  ['Barren Island', 'Andaman Sea, about 135 km north-east of Port Blair. The only confirmed active volcano in the Indian subcontinent. A composite volcano. It sent up ash in January 2026.'],
  ['Narcondam', 'Also in the Andaman Sea, to the north. A dormant volcano. Home of the Narcondam hornbill.'],
  ['Baratang mud volcano', 'Also in the Andamans. It throws out mud, water and gas, not lava. It erupted in October 2025 after about 20 quiet years.'],
  ['Deccan Traps', 'About 66 million years ago, lava poured out of long cracks and covered much of west and central India, sheet over sheet. This is a **fissure eruption**. The rock is basalt. “Trap” comes from a word for steps, because the hills look like stairs.'],
  ['Black soil', 'That basalt slowly broke down into black cotton soil (regur).'],
  ['St Mary’s Islands', 'Off Malpe in Karnataka. Old lava, mostly rhyolite and dacite, cooled into tall columns here. A National Geological Monument.'],
]

export const TRAPS = [
  ['Barren Island is near Great Nicobar', 'No. It lies near Middle Andaman, north-east of Port Blair. UPSC used this in 2018.'],
  ['Lonar Lake is a volcanic crater', 'No. A space rock hit the Deccan basalt and made it. It is an impact crater.'],
  ['The Himalayas have many volcanoes', 'No. Two thick pieces of land push together there. No sea plate is sinking now to feed volcanoes.'],
  ['Magma comes from the Earth’s core', 'No. It forms in the upper mantle and the crust.'],
  ['The mantle is a sea of liquid', 'No. It is mostly solid rock that moves very slowly.'],
  ['Crater and caldera are the same', 'No. A caldera is much bigger, and it forms when the top falls in.'],
]

// name, longitude, latitude, country, kind, what to remember
export const FAMOUS = [
  ['Barren Island', 93.86, 12.28, 'India', 'Active', 'The only confirmed active volcano in the Indian subcontinent.'],
  ['Fuji', 138.73, 35.36, 'Japan', 'Active', 'Japan’s highest peak. A composite volcano. Last erupted in 1707.'],
  ['Mayon', 123.69, 13.26, 'Philippines', 'Active', 'Known for its almost perfect cone.'],
  ['Pinatubo', 120.35, 15.13, 'Philippines', 'Active', 'Its 1991 eruption cooled the Earth by about 0.5 °C for a while.'],
  ['Krakatau', 105.42, -6.1, 'Indonesia', 'Active', 'In the Sunda Strait, between Java and Sumatra. The 1883 eruption made huge tsunamis.'],
  ['Tambora', 118, -8.25, 'Indonesia', 'Active', 'The 1815 eruption led to the “year without a summer” in 1816.'],
  ['Toba', 98.83, 2.68, 'Indonesia', 'Caldera', 'A giant caldera on Sumatra, now a lake. It had a super-eruption about 74,000 years ago.'],
  ['Etna', 15, 37.75, 'Italy', 'Active', 'On the island of Sicily. One of the most active volcanoes in the world.'],
  ['Vesuvius', 14.43, 40.82, 'Italy', 'Active', 'Buried the Roman city of Pompeii in 79 CE.'],
  ['Stromboli', 15.21, 38.79, 'Italy', 'Active', 'Called the “Lighthouse of the Mediterranean”, because it erupts so often.'],
  ['Eyjafjallajökull', -19.62, 63.63, 'Iceland', 'Active', 'Its ash stopped flights over Europe in 2010.'],
  ['Hayli Gubbi', 40.72, 13.5, 'Ethiopia', 'Active', 'Its first eruption on record came on 23 November 2025. In the Afar region, where plates pull apart.'],
  ['Kilimanjaro', 37.35, -3.07, 'Tanzania', 'Dormant', 'Africa’s highest mountain.'],
  ['Nyiragongo', 29.25, -1.52, 'DR Congo', 'Active', 'Known for its lava lake and very fast lava. In the western branch of the East African Rift.'],
  ['Piton de la Fournaise', 55.71, -21.24, 'Réunion (France)', 'Active', 'Over the hot spot that is linked with the Deccan Traps.'],
  ['Mauna Loa', -155.61, 19.48, 'Hawaii, USA', 'Active', 'The largest active volcano on Earth. A shield volcano over a hot spot.'],
  ['Mount St Helens', -122.19, 46.2, 'USA', 'Active', 'In 1980 its side blew out.'],
  ['Parícutin', -102.25, 19.49, 'Mexico', 'Extinct', 'A cinder cone that began in a farmer’s field in 1943.'],
  ['Tungurahua', -78.44, -1.47, 'Ecuador', 'Active', 'Its area became a UNESCO Global Geopark in 2025. UPSC asked this in 2026.'],
  ['Cotopaxi', -78.44, -0.68, 'Ecuador', 'Active', 'One of the highest active volcanoes. Its snow can make deadly mudflows.'],
  ['Ojos del Salado', -68.54, -27.11, 'Chile and Argentina', 'Highest', 'The highest volcano on Earth, about 6,890 m.'],
]

export const NOTES = [
  { title: 'Three kinds of magma', head: ['', 'Basaltic', 'Andesitic', 'Rhyolitic'], rows: [
    ['Silica', 'Low, about 45–52%', 'Middle, about 52–63%', 'High, above about 69%'],
    ['Heat', 'Hottest, about 1,000–1,200 °C', 'In between', 'Coolest, often 700–900 °C'],
    ['Flow', 'Runny', 'In between', 'Very sticky'],
    ['Gas', 'Little', 'In between', 'Much'],
    ['Eruption', 'Mostly quiet', 'Often explosive', 'Can be very violent'],
    ['Found at', 'Mid-ocean ridges, hot spots under the sea', 'Where a sea plate sinks, like the Andes', 'Inside continents, like Yellowstone'],
  ] },
  { title: 'Eruptions, from calm to violent', head: ['Type', 'What happens', 'Named after'], rows: [
    ['Hawaiian', 'Runny lava flows and small fountains', 'Hawaii'],
    ['Strombolian', 'Small bursts, again and again', 'Stromboli, Italy'],
    ['Vulcanian', 'Short, strong blasts with dark ash', 'Vulcano, Italy'],
    ['Peléan', 'Burning clouds rush down the slope', 'Mount Pelée, Martinique'],
    ['Plinian', 'A huge column of ash, tens of km high', 'Pliny, who described Vesuvius in 79 CE'],
  ] },
  { title: 'Words that look alike', head: ['Word', 'Meaning'], rows: [
    ['Geyser', 'Hot water and steam shoot up from time to time. Old Faithful, USA'],
    ['Hot spring', 'Hot water flows out gently. Manikaran, Himachal Pradesh'],
    ['Fumarole', 'A hole that gives out only gas and steam'],
    ['Mud volcano', 'Mud and gas come out, not lava. Baratang, Andamans'],
    ['Lahar', 'A mudflow of ash and water'],
    ['Pyroclastic flow', 'A burning cloud of gas, ash and rock, moving very fast'],
  ] },
  { title: 'What volcanoes do to us', head: ['Good', 'Bad'], rows: [
    ['Rich soil, like the black soil of the Deccan', 'Lava, ash and hot clouds destroy villages'],
    ['Heat for electricity, as in Iceland', 'Ash stops flights and harms lungs'],
    ['Minerals. Diamonds come up in kimberlite pipes', 'Eruptions near the sea can start tsunamis'],
    ['New land, like the Hawaiian islands', 'Sulphur dioxide can cool the Earth for a year or two'],
  ] },
]

export const PYQ = ['2026-A-031', '2024-A-003', '2021-A-064', '2018-A-085', '2014-A-019']

export const CHECK = [
  ['Nitrogen compounds and sulphur compounds can both come out of a volcano.', true, 'Ash, broken rock, nitrogen compounds and sulphur compounds all come out. UPSC asked this in 2024.'],
  ['A dyke lies flat between two layers of rock.', false, 'That is a sill. A dyke cuts across the layers.'],
  ['Sticky magma is more likely to explode than runny magma.', true, 'Gas cannot escape easily from sticky magma, so the pressure builds up.'],
  ['The Deccan Traps were formed by one tall volcano that exploded.', false, 'Lava came quietly out of long cracks and spread in sheets: a fissure eruption.'],
  ['Barren Island volcano has been inactive since 1991.', false, 'It has erupted many times since then. Ash was seen in January 2026.'],
]
