// Inside the Earth, in the order of the NCERT Class 11 chapter, in our own words. See world.js for the values.
const rad = Math.PI / 180, M = 140
const earth = (open, lon, tilt, far, v) => ({ at: [0, 0, 0], turn: lon * rad, tilt, far, light: .5, open, ...v })
const slice = (at, turn, tilt, far, v) => ({ at: [600 + at[0], at[1], at[2]], turn, tilt, far, land: 1, tall: 1.5, ...v })
const block = (at, turn, tilt, far, v) => ({ at: [-600 + at[0], at[1], at[2]], turn, tilt, far, land: 1, tall: 1.35, ...v })

const desk = (at, turn, tilt, far, v) => ({ at: [1200 + at[0], at[1], at[2]], turn, tilt, far, land: 1, tall: 1.25, ...v })
// labels
const layer = (where, text, sub, c, o) => ({ ...where, kind: 'layer', text, sub, c, ...o }), line = (where, text, sub, c, o) => ({ ...where, kind: 'line', text, sub, c, ...o }), wave = (where, text, sub, c, o) => ({ ...where, kind: 'wave', text, sub, c, ...o })
const point = (where, text, sub, o) => ({ ...where, kind: 'point', text, sub, c: '#ff5a4a', ...o }), move = (where, text, o) => ({ ...where, kind: 'move', text, ...o }), zone = (where, text, sub, c, o) => ({ ...where, kind: 'zone', text, sub, c, ...o })
const CRUST = '#a98562', MANTLE = '#d8431a', OUTER = '#ffab2e', INNER = '#e9dfc8', MOHO = '#a8ff3a', GUTEN = '#ff4fc0', LEHM = '#c07bff', BASE = '#35dcff', P = '#4cc9ff', S = '#ffd21f', TOP = '#ff7a4a'

export const STEPS = [
  {
    title: 'How deep have we gone?', ...earth(0, 40, .42, 27, { drill: 1 }),
    text: ['The centre of the Earth is about **6,370 km** below your feet. That is like a trip from Delhi to Rome. How much of it have we dug?', 'The deepest hole ever drilled is at **Kola** in Russia. It took about 20 years. It is only **12 km** deep.'],
    exam: 'We know the inside of the Earth mostly from indirect evidence. Nobody can go there.',
    eg: 'If the Earth were an apple, our deepest hole would not even go through the skin.',
    facts: ['**Direct sources**: rocks from mines, drilling projects, and volcanoes.', '**Indirect sources**: temperature, pressure and density rising with depth, **meteorites**, gravity, magnetic field, and above all **earthquake waves**.', 'The deepest gold mines, in South Africa, go 3 to 4 km down. Below that it is too hot to work.', 'Gravity is **more at the poles** and less at the equator. A difference from the expected value is a **gravity anomaly**. It tells us about heavy or light material below.', '**Careful:** NCERT places Kola in the Arctic Ocean. It is on land, on the Kola Peninsula, near the Arctic Ocean.'],
    marks: [point({ ll: [69.4, 30.6, 1.19] }, 'Kola', '12 km deep')],
  },
  {
    title: 'Cut it open', track: 'open', ...earth(110, M - 22, .3, 27, {}),
    text: ['Let us take out a slice, like a slice of a watermelon.'],
    stages: [[50, 'The Earth is not the same all through. It is made of layers.'], [95, 'The thin skin is the crust. The thick part is the mantle.'], [111, 'The bright ball in the middle is the core. Its outer part is liquid. Its inner part is solid.']],
    exam: 'Order from outside: crust, mantle, outer core, inner core. Temperature, pressure and density all rise as you go down.',
    eg: 'Think of a boiled egg. The shell is the crust, the white is the mantle, and the yolk is the core.',
    facts: ['Long ago the young Earth was very hot and partly melted. Heavy iron **sank** to the middle, and light rock **floated** up. This is **differentiation**.', 'The dashed rings are **boundaries**. There the rock changes, and so the speed of earthquake waves jumps. Such a boundary is called a **discontinuity**.', 'By volume: crust about 1%, mantle about 84%, core about 15%.', 'The most common element in the **whole Earth** is **iron**. In the **crust** it is **oxygen**, then silicon. UPSC asked about the crust in 1997.', 'We draw the crust much thicker here. In truth you could not see it at this size.'],
    marks: [layer({ f: [.987, 56, 1] }, 'Crust', 'Thin and solid', CRUST), layer({ f: [.76, 33, 1] }, 'Mantle', 'Solid, flows slowly', MANTLE), layer({ f: [.40, -52, 1] }, 'Outer core', 'Liquid', OUTER), layer({ f: [.12, 10, -1] }, 'Inner core', 'Solid', INNER, { left: true }), line({ f: [.547, 4, 1] }, 'Gutenberg', '2,900 km', GUTEN)],
  },
  {
    title: 'The crust: a thin skin', ...slice([0, -2.4, 0], .22, .2, 34, {}),
    text: ['We live on the crust. Now we go close to it. On the left is the sea. On the right are the Himalayas.', 'Under the sea the crust is thin, about **5 km**. Under the land it is about **30 km**. Under the Himalayas it is as much as **70 km**.'],
    exam: 'Oceanic crust is thin but heavy (basalt). Continental crust is thick but light (granite).',
    eg: 'An iceberg that stands high above the water also goes deep below it. In the same way, a high mountain has a deep “root”.',
    facts: ['The line where the crust ends is the **Moho** (Mohorovičić discontinuity).', 'Old names: **sial** (silica and aluminium) for the continental crust, **sima** (silica and magnesium) for the oceanic crust.', 'The crust is **brittle**. It breaks. That is why earthquakes happen.', 'Because oceanic crust is heavier, it is the one that sinks when two plates meet.'],
    marks: [layer({ s: [-11.8, -2.9] }, 'Oceanic crust', '5 km, basalt', '#3c4650'), layer({ s: [-1.2, -1.2] }, 'Continental crust', '30 km, granite', '#c98a6a'), layer({ s: [9, -6.3] }, 'Under the Himalayas', '70 km', CRUST), line({ s: [-2.2, -4.35] }, 'Moho', 'Bottom of the crust', MOHO, { left: true }), line({ s: [3.0, -3.5] }, 'Conrad', 'Upper and lower crust', '#fff', { wide: true })],
  },
  {
    title: 'The plate and the soft layer', ...slice([0, -4, 0], -.2, .12, 34, { plate: 1, ooze: 1 }),
    text: ['Now look at how **stiff** the rock is, not what it is made of. The crust and the top of the mantle are stuck together. They move as one stiff plate, the **lithosphere** (blue).', 'Below it the rock is hot and weak. It is still solid, but it can flow very slowly. This is the **asthenosphere** (orange).'],
    exam: 'Lithosphere = crust + uppermost mantle, 10 to 200 km thick. Asthenosphere = weak part of the upper mantle, up to about 400 km deep.',
    eg: 'Cold butter on warm honey: the butter is stiff, and it slides slowly on the honey. Plates slide on the asthenosphere like this.',
    facts: ['“Astheno” means **weak**.', 'The asthenosphere is the main source of the **magma** that comes out of volcanoes.', 'The **Moho** lies **inside** the lithosphere. It is not the bottom of it.', 'It is wrong to say that the asthenosphere is liquid. Most of it is solid rock near its melting point.'],
    next: ['See how magma rises from here', '/geography/volcano'],
    marks: [layer({ s: [-10.5, -4.9] }, 'Lithosphere', 'Crust + top of mantle', '#3f9fc9'), layer({ s: [-2, -10.4] }, 'Asthenosphere', 'Weak, flows slowly', '#ff8a2e', { left: true }), line({ s: [-1, -4.35] }, 'Moho', 'Inside the plate', MOHO), line({ s: [4.4, -9] }, 'Base of the plate', '10 to 200 km', BASE)],
  },
  {
    title: 'The mantle: slow, hot rock', ...earth(120, M + 10, .16, 24, { pick: 2, flow: 1 }),
    text: ['The mantle goes from the Moho down to **2,900 km**. It is the largest part of the Earth. It is solid rock, but over millions of years it moves.', 'Hot rock rises slowly, cools near the top, and sinks again. This is **convection**. It helps to move the plates above.'],
    exam: 'The mantle ends at 2,900 km, at the Gutenberg discontinuity. The lower mantle is solid.',
    eg: 'Watch dal boiling in a pot. It rises in the middle and goes down at the sides. The mantle does this too, a few centimetres a year, about as fast as your nails grow.',
    facts: ['It is made of silicate rock with a lot of **iron and magnesium**.', 'Between about 410 and 660 km is the **transition zone**. High pressure packs the minerals more tightly there.', 'Below that is the **lower mantle**.'],
    marks: [move({ f: [.76, 36, 1] }, 'Hot rock rises ↑'), move({ f: [.84, 56, 1] }, 'Cold plate sinks ↓'), line({ f: [.547, -52, 1] }, 'Gutenberg', '2,900 km', GUTEN), layer({ f: [.72, -8, 1] }, 'Lower mantle', 'From about 660 km', MANTLE), layer({ f: [.90, 14, 1] }, 'Transition zone', '410 to 660 km', '#8a2410')],
  },
  {
    title: 'The core: a ball of iron', ...earth(140, M, .1, 14, { pick: 5 }),
    text: ['The core is mostly **iron**, with some **nickel**. So books call it **nife** (Ni + Fe).', 'The **outer core** is liquid metal. The **inner core** is even hotter, more than 5,000°C, and yet it is **solid**. Why? The weight of the whole Earth presses on it. The pressure is so great that the iron cannot melt.'],
    exam: 'Outer core: liquid, 2,900 to 5,150 km. Inner core: solid, 5,150 km to the centre at 6,370 km.',
    eg: 'The centre of the Earth is about as hot as the surface of the Sun.',
    facts: ['The line between outer and inner core is the **Lehmann discontinuity**. Inge Lehmann found it in 1936 from earthquake waves.', 'Order from the top: **Conrad, Moho, Gutenberg, Lehmann**.', 'The whole Earth has a density of 5.5. The rocks of the crust have only about 2.7 to 3. So something very heavy must lie inside. That is the core.', 'UPSC asked in 2009 what the core is mainly made of: **iron**.'],
    marks: [layer({ f: [.40, 34, 1] }, 'Outer core', 'Liquid iron', OUTER), layer({ f: [.1, 4, 1] }, 'Inner core', 'Solid iron', INNER), line({ f: [.1917, -48, -1] }, 'Lehmann', '5,150 km', LEHM, { left: true }), line({ f: [.547, -40, 1] }, 'Gutenberg', '2,900 km', GUTEN)],
  },
  {
    title: 'The core makes a shield', track: 'field', ...earth(0, M, .18, 58, { field: 1, wind: 1, light: .7 }),
    text: ['The liquid iron of the outer core keeps moving. Moving metal makes electricity, and electricity makes a **magnetic field**. So the Earth is a giant magnet.'],
    stages: [[.5, 'The lines of the field come out near one pole and go in near the other.'], [.98, 'The Sun sends out fast charged particles, the solar wind (yellow).'], [1.1, 'The field turns most of them away. It protects our air and our life.']],
    exam: 'The Earth’s magnetic field comes from the moving liquid iron of the outer core. It deflects charged particles from the Sun.',
    eg: 'Some particles come in near the poles and make the sky glow. These are the **auroras**. UPSC asked about this shield in 2012.',
    facts: ['The magnetic poles are **not** at the geographic poles. The magnetic axis leans about 10 to 11° from the axis of rotation, and the poles keep moving.', 'The field has **reversed** many times. North became south. UPSC asked about this in 2018.', 'Rocks at the sea floor keep a record of these reversals. That helped to prove that the sea floor spreads.'],
    marks: [move({ at: [-1.6, 6.4, 1.2] }, 'Magnetic field lines')],
  },
  {
    title: 'Why does the ground shake?', track: 'quake', ...block([0, -2.6, 0], .32, .3, 27, { quake: 1, focus: 1 }),
    text: ['A **fault** is a break in the rock. The two sides want to move in opposite directions. But they are pressed together, so friction holds them.'],
    stages: [[.44, 'The sides push for many years. The fault is locked, so the rock bends.'], [.5, 'The push becomes stronger than the friction. The fault slips suddenly!'], [1, 'The stored energy runs out in all directions as waves. The ground shakes.']],
    exam: 'Focus (hypocentre): the point inside the Earth where the energy is released. Epicentre: the point on the surface just above it.',
    eg: 'Bend a wooden ruler slowly. It bends and bends, and then snaps. Your hand feels the shake.',
    facts: ['The epicentre is the first place on the surface to feel the waves.', 'By depth: **shallow** (0–70 km), **intermediate** (70–300 km), **deep** (300–700 km). Shallow ones do the most damage.', '**Careful:** NCERT says all natural earthquakes take place in the lithosphere, up to 200 km. Deeper ones do happen, inside cold plates that sink into the mantle.', 'Earthquakes can also come from **volcanoes**, **falling mine roofs**, **explosions** and **big reservoirs**. The Koyna earthquake of 1967 is linked to its dam.'],
    marks: [move({ b: [-6.2, -1.6, 4.55] }, 'Pushed up ↑', { when: [.04, .44] }), move({ b: [5.6, -1.7, 4.55] }, 'Pushed down ↓', { when: [.04, .44] }), point({ at: [-601.76, -4.2, 4.6] }, 'Focus', 'Here the rock breaks', { when: [.47, 2], left: true }), point({ at: [-601.76, .4, 4.6] }, 'Epicentre', 'Just above it', { when: [.47, 2] })],
  },
  {
    title: 'The waves race out', track: 'race', ...block([0, -2.4, 0], .22, .3, 27, { race: 27, focus: 1, load: 1, slip: 1 }),
    text: ['All the waves start together at the focus. But they do not run at the same speed. Watch the **station** on the right.'],
    stages: [[10.6, 'The **blue** P wave is the fastest. It reaches the station first.'], [18, 'The **yellow** S wave comes second. It has about 60% of the speed.'], [28, 'When these waves reach the top, they make **orange** surface waves. These run only along the ground and come last. They shake it the most.']],
    exam: 'Order of arrival: P waves, then S waves, then surface waves.',
    eg: 'Lightning and thunder start together, but light comes first. The gap tells you how far away the storm is. The gap between P and S waves tells how far away the earthquake is.',
    facts: ['P and S waves are **body waves**. They start at the **focus** and go through the inside of the Earth in all directions.', 'Surface waves are made when body waves meet the **surface rocks**. They start near the **epicentre**.', 'With the P–S gap at **three stations**, we can find the epicentre.', 'Early warning systems catch the P wave and send an alert before the stronger waves come.', 'P waves run at about 6 km per second in the upper crust, and S waves at about 3.5.'],
    marks: [point({ at: [-601.76, -4.2, 4.6] }, 'Focus', '', { left: true }), point({ b: [7.4, 1, 3.6] }, 'Station', '', { left: true }), wave({ ring: ['p', .97, .22] }, 'P wave', '', P), wave({ ring: ['s', .99, -.12] }, 'S wave', '', S), wave({ ring: ['r'] }, 'Surface wave', '', TOP)],
  },
  {
    title: 'P waves: push and pull', ...block([0, -2.6, 0], .2, .2, 27, { wp: 1 }),
    text: ['Now one wave at a time. The **P wave** pushes and pulls the rock along its own path. Watch the white ball. It only moves **forward and back**, and then it is still again.', 'So the wave travels, but the rock stays in its place. In the **orange** parts the rock is squeezed. In the **blue** parts it is stretched.'],
    exam: 'P waves are the fastest. They pass through solids, liquids and gases.',
    eg: 'Stand in a queue. If the last person pushes, the push runs to the front, but each person only moves a little. Sound travels like this too.',
    facts: ['Rock moves **parallel** to the direction of the wave. Such a wave is called **longitudinal**.', 'Squeezing makes the rock denser for a moment, and stretching makes it less dense.', 'Speed: about 6 km per second in the crust, and up to 13 or 14 deep in the mantle.', 'They are usually weak at the surface. Many people feel only a small jolt.'],
    marks: [move({ at: [-606, 2, 4.3] }, 'The wave goes this way'), wave({ ride: 'p', n: 1, y: -1.2 }, 'Squeezed', '', '#ff8a4a'), wave({ ride: 'p', n: 1.5, y: -5 }, 'Stretched', '', P), move({ b: [2.2, -2.4, 4.7] }, '↔ forward and back')],
  },
  {
    title: 'S waves: up and down', ...block([0, -2.6, 0], .2, .2, 27, { ws: 1 }),
    text: ['The **S wave** is slower, and its waves are closer together. The white ball moves **up and down**, while the wave runs to the right.', 'An S wave has to twist the rock. A liquid cannot be twisted. It just flows. So an S wave **cannot pass through a liquid**. Remember this. It will show us the core.'],
    exam: 'S waves travel only through solids. The rock moves at right angles to the direction of the wave.',
    eg: 'Tie a rope to a door and shake the free end. The wave runs along the rope, but the rope itself only goes up and down.',
    facts: ['Such a wave is called **transverse**. It makes **crests** (high parts) and **troughs** (low parts).', 'S waves have about 60% of the speed of P waves.', 'They do not squeeze the rock. They only change its shape.', 'S waves can also shake the rock from side to side. NCERT describes the up and down movement.'],
    marks: [move({ at: [-606, 2, 4.3] }, 'The wave goes this way'), wave({ ride: 's', n: 1.25, y: -.6 }, 'Crest', '', S), wave({ ride: 's', n: 1.75, y: -5 }, 'Trough', '', S), move({ b: [2.2, -2.4, 4.7] }, '↕ up and down')],
  },
  {
    title: 'Love waves: side to side', ...block([0, -1.6, .4], .34, .72, 26, { wl: 1 }),
    text: ['Now the **surface waves**. There are two kinds. The first is the **Love wave**. Look from above at the road: it bends like a snake. The ground moves only **from side to side**.', 'The three balls show the depth. The top one moves the most. The deepest one hardly moves.'],
    exam: 'Surface waves come last, but they do the most damage. Love waves move the ground from side to side.',
    eg: 'Shake a tablecloth from side to side. The plates on it slide and fall.',
    facts: ['Sideways shaking is very bad for the **foundations** of buildings.', 'Love waves are a little faster than Rayleigh waves.', 'They need a **solid**. They do not travel along the surface of water.', 'Surface waves stay near the top, so deep mines feel much less shaking.'],
    marks: [move({ at: [-606, 2, 4.3] }, 'The wave goes this way'), wave({ ride: 'l', n: 1.25, y: -.05 }, 'Love wave', '', TOP), move({ b: [2.2, -2.9, 4.7] }, 'Deep rock hardly moves')],
  },
  {
    title: 'Rayleigh waves: the ground rolls', ...block([0, -2, 0], .2, .26, 26, { wr: 1 }),
    text: ['The second kind is the **Rayleigh wave**. Watch the white ball at the top. It goes round in a **loop**: up, back, down and forward. So the ground rolls.', 'Lower down the loops are smaller. A little deeper they are almost gone.'],
    exam: 'Rayleigh waves roll the ground. They move it up and down, and forward and back, at the same time.',
    eg: 'A boat rises and falls as a wave at sea passes under it. The ground does nearly the same.',
    facts: ['At the top the rock goes round **backwards**, against the direction of the wave. In a water wave it goes round forwards.', 'Most of the shaking that people feel in a far-away earthquake comes from surface waves.', 'Loose, wet soil shakes more than hard rock. It can even behave like a liquid. This is **liquefaction**.', 'Other effects: landslides, floods from broken dams, fires, and **tsunamis** if the sea floor moves suddenly.'],
    marks: [move({ at: [-606, 2, 4.3] }, 'The wave goes this way'), wave({ ride: 'r', n: 1.25, y: 0 }, 'Rayleigh wave', '', TOP), move({ b: [2.2, -.35, 4.7] }, '↺ round and round'), move({ b: [2.2, -2.9, 4.7] }, 'Deep rock hardly moves')],
  },
  {
    title: 'How we write it down', track: 'pen', ...desk([.4, .3, 0], .04, .16, 21, { pen: .92 }),
    text: ['This is a **seismograph**. A heavy weight hangs on a spring. When the ground shakes, the paper drum shakes with it. But the heavy weight stays almost still. So its pen draws the shaking.'],
    stages: [[.17, 'Before the earthquake the line is almost straight.'], [.40, 'First come small, quick waves: the P waves.'], [.62, 'Then larger ones: the S waves. The gap between P and S tells how far away the earthquake was.'], [1.1, 'Last come the largest and slowest ones: the surface waves.']],
    exam: 'Seismograph = the instrument. Seismogram = the record that it makes.',
    eg: 'Hold a pen still and let a friend shake the paper under it. You get a line like this.',
    facts: ['A longer P–S gap means that the earthquake was **farther away**.', 'The height of the waves (**amplitude**) is used to work out the magnitude.', 'Modern instruments are electronic, but the idea is the same.', 'In India, the **National Centre for Seismology** keeps watch on earthquakes.'],
    marks: [wave({ drum: [.22, 1.0] }, 'P waves', 'First, small', P, { left: true }), wave({ drum: [.45, -1.0] }, 'S waves', 'Second, larger', S, { left: true }), wave({ drum: [.69, 1.45] }, 'Surface waves', 'Last, largest', TOP), point({ desk: [5.1, .75, 1.6] }, 'Heavy weight', 'It stays still')],
  },
  {
    title: 'P waves look inside', track: 'tp', ...earth(180, M, .04, 29, { tp: 21.5, shade: 1, light: .35 }),
    text: ['A big earthquake is like a lamp that lights up the whole Earth. Here it strikes at the top. The dots around the Earth are stations that listen. A dot turns **green** when a wave arrives.'],
    stages: [[14.3, 'The waves bend as they go, because rock gets stiffer with depth. In about 14 minutes they reach a quarter of the way round and more.'], [20, 'Some enter the core. There they slow down and bend sharply.'], [22, 'So a band between 105° and 145° gets no direct P waves. This is the P wave shadow zone.']],
    exam: 'P wave shadow zone: a band from 105° to 145° from the epicentre.',
    eg: 'A glass of water bends light and leaves a dark ring on the table. The core does the same to P waves.',
    facts: ['Up to **105°**, stations record both P and S waves.', 'Beyond **145°**, P waves come again, but S waves do not.', 'Every earthquake has its **own** shadow zone, because the epicentre is different each time.', 'These paths are not drawn by hand. We worked them out from the measured wave speeds inside the Earth. The last waves before 105° are weak. They creep along the edge of the core.', 'Newer books give 103° or 104° to 142°. Go by NCERT unless the options say otherwise.'],
    marks: [point({ sec: [0, 1, 1.03] }, 'Earthquake', ''), wave({ sec: [36, -1, .99] }, 'P waves', '', P, { left: true, when: [7.6, 20] }), zone({ sec: [125, 1, 1.1] }, 'P wave shadow', '105° to 145°', '#b79bff', { when: [20.6, 99] }), line({ sec: [62, 1, .547] }, 'Gutenberg', 'P waves bend here', GUTEN, { when: [0, 20.6] })],
  },
  {
    title: 'S waves find the liquid core', track: 'ts', ...earth(180, M, .04, 29, { ts: 27.5, shade: 1, light: .35 }),
    text: ['Now the same earthquake with S waves. They are slower. Watch what happens when they touch the core.'],
    stages: [[12, 'They bend through the solid mantle, just like P waves.'], [26, 'Those that hit the outer core stop there. S waves cannot pass through a liquid.'], [28, 'So nothing arrives beyond 105°. This huge shadow is how we know that the outer core is liquid.']],
    exam: 'S wave shadow zone: everything beyond 105° from the epicentre. It is much larger than the P wave shadow, a little over 40% of the Earth’s surface (NCERT).',
    eg: 'A doctor uses ultrasound to see inside the body without cutting it. Scientists use earthquakes to see inside the Earth.',
    facts: ['**P shadow** = a band. **S shadow** = a full cap on the far side. Examiners mix up the two.', 'Between 105° and 145°, **neither** P nor S arrives directly.', 'Station at 90°: both. At 120°: neither. At 160°: only P.', 'The dashed ring is the **Gutenberg discontinuity**. This is where S waves stop.'],
    marks: [point({ sec: [0, 1, 1.03] }, 'Earthquake', ''), wave({ sec: [36, -1, .99] }, 'S waves', '', S, { left: true, when: [13, 26] }), zone({ sec: [140, 1, 1.1] }, 'S wave shadow', 'All beyond 105°', '#ff9a55', { when: [26.6, 99] }), line({ sec: [22, 1, .547] }, 'Gutenberg', 'S waves stop here', GUTEN, { when: [8, 99] })],
  },
  {
    title: 'How big, and how bad?', ...block([0, -1.4, 0], .26, .5, 27, { band: 1, focus: 1, load: .5, slip: 1 }),
    text: ['Two different questions. **How big** was the earthquake? That is its **magnitude**: one number, the same for everybody.', '**How bad** was it at your place? That is its **intensity**. It is highest near the epicentre and falls as you go away. So one earthquake has many intensities.'],
    exam: 'Magnitude: Richter scale, energy released. Intensity: Mercalli scale, 1 to 12, damage seen.',
    eg: 'A bulb has one power, say 60 watts. But the light you get depends on how far you sit from it. Power is like magnitude. Light on your book is like intensity.',
    facts: ['One step up on the Richter scale means **10 times** larger waves and about **32 times** more energy. UPSC used this trap in 2006.', 'Scientists now use the **moment magnitude** scale for big earthquakes.', 'NCERT gives the Richter range as 0 to 10. In fact the scale has no fixed upper end. The largest recorded is **9.5**, in Chile in 1960.', 'Earthquakes of 8 and above are rare: about one in 1 to 2 years. Tiny ones happen almost every minute.'],
    next: ['Next: kinds of volcano', '/geography/volcano-types'],
    marks: [zone({ b: [-1.8, .1, 3] }, 'Worst damage', '', '#ff5a4a'), zone({ b: [1.4, .1, 4.1] }, 'Heavy damage', '', '#ff9a3a'), zone({ b: [4.6, .1, 3.9] }, 'Some damage', '', '#ffd94a', { wide: true }), zone({ b: [7.6, .1, -1] }, 'Only felt', '', '#7be07b', { wide: true }), point({ at: [-601.76, -4.2, 4.6] }, 'Focus', '', { left: true })],
  },
]

export const LAYERS = [
  ['Crust', '0 to 5 km (sea), 30 km (land), 70 km (Himalayas)', 'Solid, brittle', 'Light silicate rock: granite, basalt'], ['Mantle', 'Down to 2,900 km', 'Solid, but flows slowly', 'Silicates rich in iron and magnesium'], ['Outer core', '2,900 to 5,150 km', 'Liquid', 'Iron and nickel. Makes the magnetic field'], ['Inner core', '5,150 to 6,370 km', 'Solid, because of pressure', 'Iron and nickel. Hottest and densest'],
]
export const LINES = [
  ['Conrad', 'Upper and lower continental crust', 'Not found everywhere'], ['Moho', 'Crust and mantle', '5 to 70 km'], ['Gutenberg', 'Mantle and outer core', '2,900 km. S waves stop here'], ['Lehmann', 'Outer and inner core', '5,150 km'],
]
export const WAVES = [
  ['Arrival', 'First', 'Second', 'Last'], ['Movement', 'Forward and back', 'At right angles to the wave', 'Side to side, or rolling'], ['Travels through', 'Solid, liquid, gas', 'Only solid', 'Along the surface'], ['Shadow zone', '105° to 145°', 'Beyond 105°', 'None'], ['Damage', 'Little', 'More', 'Most'],
]
export const INDIA = [
  ['Zone V', 'Highest', 'North-east India, Kachchh, Andaman and Nicobar, parts of Kashmir, Himachal, Uttarakhand and north Bihar'], ['Zone IV', 'High', 'Delhi, the rest of the Himalayan states, much of the northern plains, Koyna area'], ['Zone III', 'Moderate', 'Mumbai, Kolkata, Chennai, Kerala'], ['Zone II', 'Low', 'Much of the Deccan, such as Hyderabad and Bengaluru'],
]
export const TRAPS = [
  ['The asthenosphere is liquid', 'It is mostly **solid**, hot and weak. It flows very slowly. The liquid layer is the **outer core**.'],
  ['The lithosphere is the same as the crust', 'It is the crust **and** the uppermost, stiff part of the mantle.'],
  ['The Moho is the bottom of the lithosphere', 'The Moho is the bottom of the **crust**. The lithosphere goes deeper.'],
  ['The inner core is liquid because it is the hottest', 'It is **solid**. The very high pressure stops it from melting.'],
  ['The S wave shadow zone is a band from 105° to 145°', 'That is the **P** wave shadow. The S wave shadow is **everything** beyond 105°.'],
  ['An earthquake has one intensity', 'It has one **magnitude**. Intensity changes from place to place.'],
  ['Oxygen is the most common element of the Earth', 'Only in the **crust**. In the whole Earth it is **iron**.'],
]
export const CHECK = [
  ['A station 120° away from the epicentre receives direct P waves.', false, 'It lies between 105° and 145°, in the shadow zone. It gets neither P nor S directly.'],
  ['The crust under the Himalayas is thicker than under the sea.', true, 'It is about 70 km thick there, and only about 5 km under the sea.'],
  ['S waves cannot pass through the outer core because it is liquid.', true, 'A liquid cannot be twisted, so an S wave stops there.'],
  ['The epicentre is the point where the rock breaks.', false, 'That is the focus. The epicentre is on the surface, just above it.'],
  ['An earthquake of magnitude 7 releases about 32 times more energy than one of magnitude 6.', true, 'The waves are 10 times larger, and the energy is about 32 times more.'],
  ['The magnetic field of the Earth is made in the mantle.', false, 'It is made by the moving liquid iron of the outer core.'],
]
export const PYQ = ['2018-A-057', '2012-A-020']
