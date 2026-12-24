// The Earth in space, before latitude and longitude: the planets, the lean, the spin, the yearly trip, and why seasons come.
// See world.js for the values. The Earth stands at -90° in June, 0° in September, 90° in December, 180° in March.
const june = [-10, 0, 0], december = [10, 0, 0]
const s = (at, turn, tilt, far, v) => ({ at, turn, tilt, far, pos: -90, year: 1, day: 1, lean: 23.5, big: 1, own: 1, light: .12, spin: .5, face: 0, ...v })
const system = { light: .5, all: 1, belt: 1, path: 1, flow: 1, big: 1 }
const near = { own: 0, big: 2.4, axis: 1, light: .28 }

export const STEPS = [
  {
    title: 'Our place in space', ...s([0, 0, 0], .35, .42, 62, { ...system, pos: -60, tall: 1.4 }),
    text: ['In the middle is the **Sun**, a star. A star makes its own light. Eight planets go round it. They have no light of their own. They only shine back the light of the Sun.', 'The Sun, the planets, their moons and many small rocks together make the **solar system**. We live on one of these small balls.'],
    exam: 'Order from the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.',
    eg: 'To remember: **M**y **V**ery **E**ducated **M**other **J**ust **S**howed **U**s **N**eptune.',
    facts: ['The Sun holds more than **99%** of all the matter in the solar system. Its pull keeps the planets on their paths.', 'All planets go round the Sun in the **same direction**: anticlockwise, if you look from above the north.', 'The farther a planet is, the longer its year. Mercury takes 88 days. Neptune takes about 165 years. UPSC has asked such order questions.', '**Pluto** has been called a dwarf planet since 2006. It has not cleared other bodies from its path.'],
    marks: [{ at: [0, 2.7, 0], text: 'Sun' }, { e: [0, 1.1, 0], text: 'Earth' }, ...['Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'].map((p) => ({ p, text: p }))],
  },
  {
    title: 'Four small, four giant', ...s([3, 0, 2], .72, .32, 41, { ...system, pos: -60, tall: 1.4 }),
    text: ['The four planets near the Sun are small and made of **rock**. The four far away are huge, and have no hard ground to stand on.', 'Why? Near the young Sun it was too hot. Light gases were blown away, and only rock and metal stayed. Far away it was cold, so planets could collect a lot of gas and ice.'],
    exam: 'Inner planets: Mercury, Venus, Earth, Mars. Outer planets: Jupiter, Saturn, Uranus, Neptune. The asteroid belt lies between Mars and Jupiter.',
    eg: 'If the Earth were a cherry tomato, Jupiter would be a large watermelon.',
    facts: ['Inner planets are also called **terrestrial**, which means “like the Earth”. Outer ones are called **Jovian**, “like Jupiter”.', '**Venus** is the hottest planet, not Mercury. Its thick carbon dioxide traps heat.', '**Venus** and **Uranus** turn in the opposite direction to the others. Uranus lies almost on its side.', 'All **four** giants have rings, not only Saturn.', 'Mercury and Venus have no moon. Saturn has the most known moons.'],
    marks: [{ p: 'Mars', text: 'Mars' }, { p: 'Jupiter', text: 'Jupiter' }, { p: 'Saturn', text: 'Saturn' }, { at: [2.6, .1, 14.6], text: 'Asteroid belt' }],
  },
  {
    title: 'The third planet', ...s([-8.6, 0, 1], -.62, .42, 15, { all: 1, path: 1, zone: 1, moon: 1, light: .4 }),
    text: ['The Earth is the third planet from the Sun. Venus, nearer, is too hot. Mars, farther, is too cold. We are in between.', 'In the **green belt**, water can stay liquid. Life needs that. So people call it the **Goldilocks zone**: not too hot, not too cold, just right.'],
    exam: 'The Earth is about 150 million km from the Sun. Sunlight takes a little over 8 minutes to reach us.',
    eg: 'If the Sun suddenly went dark, we would still see it shining for 8 more minutes.',
    facts: ['This distance, 150 million km, is called one **astronomical unit (AU)**.', 'Distance is not everything. Our **air** also keeps us warm. Without greenhouse gases, the Earth would be about **−18°C** on average, not 15°C.', 'By size, the Earth is the **fifth** largest planet. It is the **densest** of all.', 'It has one moon.'],
    marks: [{ e: [0, 1.15, 0], text: 'Earth: just right' }, { p: 'Venus', left: true, text: 'Venus' }, { p: 'Mars', text: 'Mars' }],
  },
  {
    title: 'The Earth leans', track: 'lean', ...s(june, .12, .1, 8, { ...near, angle: 1, spin: 0, day: 1, face: 100, light: .45 }),
    text: ['A spinning top can stand straight or lean. The Earth leans. The line on which it turns is its **axis**. It goes through the North Pole and the South Pole.'],
    stages: [[1.5, 'First, imagine an Earth that stands straight up on its path.'], [23, 'But the real Earth leans to one side.'], [24, 'The lean is 23½°. Remember this number. It makes our seasons.']],
    exam: 'The axis leans 23½° from the straight line. So it makes 66½° with the flat plane of its path.',
    eg: 'The globe in your classroom is fixed at a slant for this reason. 23½ + 66½ = 90.',
    facts: ['Examiners like to swap these two numbers. **23½°** is from the **upright line**. **66½°** is from the **plane of the orbit**.', 'The lean is not fixed for ever. It moves between about 22° and 24½° in some **41,000 years**, and this changes the climate slowly.', 'A big body probably hit the young Earth. It gave us the Moon, and perhaps this lean.', 'Now see where 23½ and 66½ appear again: the **tropics** are at 23½°, and the **polar circles** are at 66½°.'],
    marks: [{ e: [.62, 1.42, 0], when: [23, 99], text: 'Axis' }, { e: [0, 1.52, 0], left: true, text: 'Straight up' }, { e: [.27, 1.3, 0], when: [23, 99], text: '23½°' }, { e: [1.55, 0, .9], text: 'Plane of the path' }],
  },
  {
    title: 'It spins: day and night', track: 'day', ...s(june, .38, .12, 7.6, { ...near, big: 2.4, pin: 1, spin: 0, face: -170, light: .1 }),
    text: ['The Earth turns on its axis like a top. This is **rotation**. The Sun lights only one half at a time. Follow the yellow dot, **India**.'],
    stages: [[.16, 'It is midnight in India. We face away from the Sun.'], [.4, 'India turns towards the light. This is sunrise. The Sun did not rise. We turned to it.'], [.65, 'Noon. India now faces the Sun.'], [1, 'India moves out of the light. This is sunset. Then night again.']],
    exam: 'The Earth rotates from west to east, once in about 24 hours. So the Sun seems to rise in the east.',
    eg: 'From a moving train, trees seem to run backwards. In the same way, the Sun seems to move from east to west.',
    facts: ['The line between the lit half and the dark half is the **circle of illumination**.', 'Rotation gives us **day and night**. It also bends winds and ocean currents (the **Coriolis force**), and helps to make tides.', 'With the stars, one turn takes **23 hours 56 minutes**. With the Sun, 24 hours, because we also move ahead on our path.', 'At the equator the ground moves at about 1,670 km an hour. We do not feel it, because everything moves with us.'],
    marks: [{ ll: [24, 79], text: 'India' }, { e: [1.5, .5, 0], text: 'Light from the Sun' }],
  },
  {
    title: 'It goes round: one year', track: 'year', ...s([0, 0, 0], 0, .5, 31, { ...near, big: 2.1, own: 1, trail: 1, light: .5, tall: 1.55 }),
    text: ['While it spins, the Earth also travels round the Sun. This is **revolution**. One full trip is one **year**.'],
    stages: [[.25, 'June to September. The Earth moves about 30 km every second.'], [.5, 'September to December.'], [.75, 'December to March. In early January we are closest to the Sun.'], [1, 'Back to June. It took 365 days and about 6 hours.']],
    exam: 'One revolution takes about 365¼ days. The extra 6 hours become one full day in 4 years: 29 February.',
    eg: '6 hours × 4 years = 24 hours. So 2024 and 2028 are leap years, with 366 days.',
    facts: ['The path is an **ellipse**, a slightly flat circle. It is so close to a circle that you cannot see the difference here.', '**Perihelion**: closest, about 147 million km, around **3 January**. **Aphelion**: farthest, about 152 million km, around **4 July**.', 'We move **faster** when we are closer to the Sun. This is Kepler’s second law.', 'Years like 1900 and 2100 are not leap years. 2000 was one, because it can be divided by 400.'],
    marks: [{ e: [0, 1.5, 0], when: [-1, .12], text: 'June' }, { e: [0, 1.5, 0], when: [.17, .33], text: 'September' }, { e: [0, 1.5, 0], when: [.42, .58], text: 'December' }, { e: [0, 1.5, 0], when: [.67, .83], text: 'March' }, { e: [0, 1.5, 0], when: [.92, 2], text: 'June again' }, { at: [0, 2.7, 0], text: 'Sun' }],
  },
  {
    title: 'The lean never turns', ...s([0, 0, 0], 0, .42, 30, { ...near, big: 2.3, own: 1, four: 1, light: .5, tall: 1.6 }),
    text: ['This is the most important picture. Look at the four Earths. The axis points the **same way** in all four, always to the right here.', 'So in June the north leans **towards** the Sun. Six months later, on the other side, the same lean points **away** from the Sun. The Earth did not change its lean. It only changed its place.'],
    exam: 'Seasons come from two things together: the lean of the axis, and the revolution round the Sun.',
    eg: 'Walk round a lamp with your head always leaning towards the same wall. On one side of the lamp your head is near it. On the other side it is away from it.',
    facts: ['The axis stays parallel to itself through the year. Books call this the **parallelism of the axis**.', 'North of the Earth, the axis points almost at the **Pole Star**, all year.', 'Rotation alone gives day and night. It does **not** give seasons.'],
    marks: [{ at: [-10, 2.3, 0], text: 'June: towards' }, { at: [0, 2.2, 10], text: 'September' }, { at: [10.6, 2.3, 0], left: true, text: 'December: away' }, { at: [0, 2.2, -10], left: true, text: 'March' }],
  },
  {
    title: 'Why does the lean bring heat?', ...s(june, 1.12, .02, 7.6, { ...near, beam: 1, spin: 0, face: 0, day: 1, light: .4 }),
    text: ['Here are two **equal** beams of sunlight. The upper one falls straight. Its heat stays in a small spot, so that place becomes hot.', 'The lower one falls at a **slant**. The same heat spreads over a much larger spot. So that place stays cool.'],
    exam: 'Straight rays heat a small area strongly. Slanting rays spread the same heat over a larger area.',
    eg: 'Point a torch straight at the floor: a small, bright circle. Now tilt the torch: a long, weak patch. It is the same torch.',
    facts: ['Slanting rays also pass through **more air**, so more heat is lost on the way.', 'In summer the days are also **longer**. So there is more time to heat up. These are the two reasons for summer.', 'In Delhi the noon Sun is about **85°** high on 21 June, almost overhead. On 22 December it is only about **38°** high.'],
    marks: [{ e: [1.03, .13, 0], text: 'Small spot: hot' }, { e: [.68, -.75, 0], text: 'Same light, big spot: cool' }],
  },
  {
    title: 'June: summer in the north', ...s(june, .3, .1, 7.6, { ...near, lines: 1, light: .16, spin: .8 }),
    text: ['In June the north leans towards the Sun. It gets straight rays and long days. So it is **summer** in India, Europe and the USA.', 'At the same time the south leans away. It is **winter** in Australia and South Africa. On the lines, **yellow** is day and **blue** is night. See how much yellow the north has.'],
    exam: 'Around 21 June the Sun is overhead at the Tropic of Cancer (23½° N). This is the summer solstice in the north.',
    eg: 'On 21 June, Delhi has about 14 hours of daylight.',
    facts: ['North of the **Arctic Circle** the Sun does not set. This is the midnight Sun.', 'At the equator day and night are about equal all year.', 'It is summer in the north when the Earth is nearly **farthest** from the Sun. So distance does not make seasons.'],
    marks: [{ e: [.62, 1.42, 0], text: 'North leans to the Sun' }, { e: [1.02, .05, 0], text: 'Sun overhead' }],
  },
  {
    title: 'December: winter in the north', ...s(december, -.3, .1, 7.6, { ...near, pos: -270, lines: 1, light: .16, spin: .8 }),
    text: ['Six months later we are on the other side of the Sun. The light now comes from the left. The axis still leans to the right, so the north leans **away**.', 'Now it is **winter** in India and **summer** in Australia.'],
    exam: 'Around 22 December the Sun is overhead at the Tropic of Capricorn (23½° S). This is the winter solstice in the north.',
    eg: 'Cricket in Australia: the Boxing Day Test, on 26 December, is played in the summer heat.',
    facts: ['North of the Arctic Circle the Sun does not rise. This is the **polar night**.', 'We are **closest** to the Sun in early January, and still it is winter in the north.', 'In March and September neither end leans towards the Sun. Day and night are nearly equal everywhere. This is an **equinox**.'],
    marks: [{ e: [.62, 1.42, 0], text: 'North leans away' }, { e: [-1.02, -.05, 0], left: true, text: 'Sun overhead' }],
  },
  {
    title: 'What if there were no lean?', track: 'year', ...s([0, 0, 0], 0, .5, 31, { ...near, big: 2.1, own: 1, trail: 1, lean: 0, lines: 1, light: .5, tall: 1.55 }),
    text: ['Let us stand the Earth straight up and send it round the Sun again.'],
    stages: [[.33, 'In June, neither end is closer to the light.'], [.66, 'In December, nothing has changed. The light falls in the same way.'], [1, 'Same day length, same Sun at noon, all year. No summer, no winter.']],
    exam: 'Without the lean there would be no seasons. Day and night would be about 12 hours each, everywhere, all year.',
    eg: 'Every day would be like 21 March. The poles would always be cold, and the equator always hot.',
    facts: ['The Sun would always be overhead at the **equator**. So there would be no need for tropics.', 'India’s monsoon depends on the summer heat of the north. Without a lean, there would be **no monsoon** as we know it.', 'Distance from the Sun would still change a little, but far too little to make our seasons.'],
    next: ['Next: latitude, longitude and time', '/geography/latitude-longitude'],
    marks: [{ e: [0, 1.6, 0], text: 'No lean, no seasons' }, { at: [0, 2.7, 0], text: 'Sun' }],
  },
]

export const COMPARE = [
  ['What is it?', 'Turning on its own axis', 'Going round the Sun'], ['Time', 'About 24 hours', 'About 365¼ days'], ['Direction', 'West to east', 'West to east (anticlockwise from above the north)'], ['Speed', 'About 1,670 km an hour at the equator, zero at the poles', 'About 30 km every second'], ['It gives us', 'Day and night, local time, bending of winds', 'The year; with the lean, the seasons'],
]
export const PLANETS = [
  ['Mercury', '88 days', 'Smallest. Fastest round the Sun. No moon.'], ['Venus', '225 days', 'Hottest. Brightest in our sky after the Sun and the Moon. Its day is longer than its year.'], ['Earth', '365¼ days', 'Densest. Liquid water on its surface.'], ['Mars', '687 days', 'Red from iron rust. Has Olympus Mons, the tallest volcano known.'],
  ['Jupiter', '12 years', 'Largest. Has the Great Red Spot, a giant storm. Spins the fastest, in about 10 hours.'], ['Saturn', '29 years', 'Brightest rings. Lighter than water for its size.'], ['Uranus', '84 years', 'Lies on its side. Greenish blue from methane.'], ['Neptune', '165 years', 'Farthest. Very strong winds. Found with the help of mathematics.'],
]
export const TRAPS = [
  ['Summer comes because we are closer to the Sun', 'We are closest in January, when it is winter in India. Summer comes from the **lean**.'],
  ['The axis leans one way in June and the other way in December', 'The axis always points the **same way**. Only our place on the path changes.'],
  ['The axis makes 23½° with the plane of the orbit', 'It makes **66½°** with the plane. 23½° is the angle from the upright line.'],
  ['Rotation causes the seasons', 'Rotation causes day and night. **Revolution with a leaning axis** causes the seasons.'],
  ['Mercury is the hottest planet, as it is nearest', '**Venus** is hotter. Its thick air traps the heat.'],
  ['Only Saturn has rings', 'Jupiter, Uranus and Neptune have them too. They are faint.'],
]
export const CHECK = [
  ['The Earth moves fastest on its path in early January.', true, 'It is closest to the Sun then, and a planet moves faster when it is closer.'],
  ['If the axis did not lean, Delhi would have longer days in June than in December.', false, 'Without a lean, day and night would be about equal all year, everywhere.'],
  ['The Sun seems to move from east to west because the Earth turns from west to east.', true, 'We turn towards the east, so the Sun seems to go the other way.'],
  ['The asteroid belt lies between the Earth and Mars.', false, 'It lies between Mars and Jupiter.'],
  ['When it is summer in India, it is winter in Australia.', true, 'When the north leans towards the Sun, the south leans away.'],
  ['Every year has exactly 365 days and no more.', false, 'One trip takes about 365 days and 6 hours. So we add a day every 4 years.'],
]
export const PYQ = ['2022-A-029', '2019-A-020', '2013-A-014']
