// Latitude, longitude and time, in the order of the NCERT Class 11 chapter, in our own words. See world.js for the values.
// ll: [latitude, longitude, height] of a label. turn = longitude in the middle of the view.
const rad = Math.PI / 180
const s = (lon, tilt, far, sun, v) => ({ at: [0, 0, 0], turn: lon * rad, tilt, far, sun, light: .55, cloud: .35, ...v })
const lines = { eq: 1, trop: 1, circ: 1 }

export const STEPS = [
  {
    title: 'Not a perfect ball', ...s(72, .12, 28, 105, { flat: 1, cloud: .8, light: .5 }),
    text: ['From far away the Earth looks like a perfect ball. It is not. It is a little flat at the top and bottom, and a little fat in the middle.', 'Why? It spins. The spin pushes the middle outwards, as a skirt spreads when a dancer turns.'],
    exam: 'The Earth is an oblate spheroid: it bulges at the equator and is flat at the poles.',
    eg: 'Radius at the equator: about 6,378 km. Radius at the poles: about 6,357 km. The gap is only about 21 km.',
    facts: ['We show the flattening much bigger here, so that you can see it.', 'You weigh a tiny bit **more at the poles**, as you are closer to the centre and there is no push from the spin.', 'The top of **Chimborazo** in Ecuador is the point farthest from the Earth’s centre, not Mount Everest. It stands on the bulge.'],
    marks: [{ ll: [-90, 0, 1.2], text: 'Pole: a little flat' }, { ll: [0, 96, 1.01], text: 'Equator: a little fat' }],
  },
  {
    title: 'How do you give an address on a ball?', ...s(72, .28, 28, 105, { par: 1, mer: 1, cloud: .3 }), par: 1, mer: 1,
    text: ['A page has corners, so you can say “third line, second word”. A ball has no corner and no edge. Where do we start counting?', 'The spin helps us. It gives two fixed points: the **North Pole** and the **South Pole**. From them we draw a net of lines over the whole Earth.'],
    exam: 'This net of latitudes and longitudes is called the graticule, or Earth grid.',
    eg: 'The map app on your phone finds you with just two numbers, such as 28.6, 77.2.',
    facts: ['Lines going **across** are parallels of latitude.', 'Lines going **up and down** are meridians of longitude.', 'The lines are imaginary. We only draw them.'],
    marks: [{ ll: [20, 105], text: 'Parallels go across' }, { ll: [-30, 60], text: 'Meridians go pole to pole' }],
  },
  {
    title: 'Latitude is an angle', track: 'lat', ...s(118, .16, 27, 118, { wedge: 1, lat: 28.6, eq: 1, pin: 1, cloud: .25 }),
    text: ['Many students think latitude is a distance. It is an **angle**. Let us cut the Earth open and see.'],
    stages: [[2, 'Stand at the centre of the Earth. Look straight at the equator.'], [27, 'Now slowly raise your eyes to Delhi.'], [28.6, 'You raised them by about 28.6 degrees. So Delhi’s latitude is 28.6° North.']],
    exam: 'Latitude: the angle of a place north or south of the equator, measured at the centre of the Earth.',
    eg: 'Kanniyakumari 8° N. Mumbai 19° N. Delhi 28.6° N. Srinagar 34° N.',
    facts: ['The equator is **0°**. The poles are **90°**. No latitude is more than 90°.', '1° of latitude is about **111 km** on the ground.', 'Near the poles it is slightly **longer** (111.7 km) than at the equator (110.6 km), because the poles are flat.', 'Inside, you see the thin crust, the red mantle and the hot core.'],
    marks: [{ ll: [28.6, 77.2, 1.02], text: 'Delhi' }, { ll: [0, 77.2, 1.01], text: 'Equator, 0°' }, { ll: [14, 77.6, .5], text: '28.6°' }],
  },
  {
    title: 'Parallels: circles that shrink', track: 'par', ...s(72, .42, 28, 100, { par: 1, eq: 1 }), par: 1,
    text: ['Join all the places that have the same latitude. You get a full circle.'],
    stages: [[.1, 'Begin at the equator. It is the longest circle.'], [.9, 'Go north or south. Each circle is smaller than the last.'], [1, 'At the pole, the circle is only a point.']],
    exam: 'Parallels are full circles, always the same distance apart. Only the equator is a great circle.',
    eg: 'The equator is about 40,075 km long. The circle at 60° is only half of that.',
    facts: ['A **great circle** cuts the Earth into two equal halves. It is the shortest way between two places, so long flights follow it.', 'Counting every degree, there are **179 parallels** (NCERT): 89 north, 89 south and the equator. The poles, at 90°, are only points. Count them too and you get 181 values.', 'The equator crosses the Congo river **twice**. The Tropic of Capricorn crosses the Limpopo **twice**. The Mahi in India crosses the Tropic of Cancer **twice**.'],
    marks: [{ ll: [0, 88], text: 'Equator: the longest' }, { ll: [60, 88], text: '60° N: half as long' }],
  },
  {
    title: 'Five lines to know by heart', ...s(78, .16, 28, 90, { ...lines, cloud: .25 }),
    text: ['Five parallels have names, because the Sun decides them.', 'Between the two tropics, the Sun can stand exactly over your head. Beyond the two circles, there are days when it does not set, and days when it does not rise.'],
    exam: 'Tropics at 23½° N and S. Arctic and Antarctic Circles at 66½° N and S. Equator at 0°.',
    eg: 'The Tropic of Cancer passes through 8 Indian states: Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura and Mizoram.',
    facts: ['Why 23½? Because the Earth’s axis leans by **23½°**. And 90 − 23½ = **66½**.', '**Torrid zone**: between the tropics. **Temperate zone**: between tropic and circle. **Frigid zone**: near the poles.', 'Cancer is north, Capricorn is south. Capricorn passes through Australia, South America and southern Africa.'],
    marks: [{ ll: [66.5, 88], text: 'Arctic Circle, 66½° N' }, { ll: [23.5, 96], text: 'Tropic of Cancer, 23½° N' }, { ll: [0, 66], text: 'Equator, 0°' }, { ll: [-23.5, 92], text: 'Tropic of Capricorn, 23½° S' }, { ll: [-66.5, 80], text: 'Antarctic Circle, 66½° S' }],
  },
  {
    title: 'Longitude is an angle too', track: 'lon', ...s(40, .62, 29, 60, { lid: 1, lon: 77.2, prime: 1, cloud: .15, light: .6 }),
    text: ['This time we lift off the top half and look down at the equator. Up and down no longer matter. We only turn.'],
    stages: [[4, 'Start at Greenwich, near London. This is the zero line.'], [74, 'Turn slowly towards the east.'], [77.2, 'After about 77 degrees you face Delhi. So Delhi’s longitude is 77.2° East.']],
    exam: 'Longitude: the angle of a place east or west of the Prime Meridian.',
    eg: 'Mumbai 73° E. Delhi 77° E. Bengaluru 77.6° E. Kolkata 88° E.',
    facts: ['The zero line is a **human choice**. It was agreed in Washington in **1884**. Nature gives us the equator, but not this line.', 'Longitude goes up to **180°** east and 180° west. Both are the same line.', 'Delhi and Bengaluru lie on almost the same longitude. UPSC asked this in 2018.'],
    marks: [{ ll: [0, 0, 1.01], text: 'Prime Meridian, 0°' }, { ll: [0, 77.2, 1.01], text: '77.2° E' }, { ll: [0, 38, .36], text: 'This angle' }],
  },
  {
    title: 'Meridians: half circles that meet', track: 'mer', ...s(40, .6, 28, 60, { mer: 1, prime: 1, eq: 1 }), mer: 1,
    text: ['Join all the places that have the same longitude.'],
    stages: [[.45, 'Each line starts at the North Pole.'], [.6, 'At the equator the lines are farthest from each other: 111 km for one degree.'], [1, 'Then they come closer, and all meet at the South Pole.']],
    exam: 'Meridians are half circles of equal length. They are widest apart at the equator and meet at the poles.',
    eg: 'One degree of longitude is about 111 km at the equator, 79 km at 45°, 56 km at 60°, and zero at the pole.',
    facts: ['There are **360 meridians**, one for each degree.', 'A meridian and the one opposite to it together make a **great circle**.', 'The Prime Meridian passes through the UK, France, Spain, Algeria, Mali, Burkina Faso, Togo and Ghana.'],
    marks: [{ ll: [88, 40, 1.01], text: 'All meet here' }, { ll: [0, 52], text: 'Widest at the equator' }],
  },
  {
    title: 'Two numbers, one place', ...s(77, .42, 22, 70, { par: 1, mer: 1, eq: 1, prime: 1, pin: 1, cloud: .1 }),
    text: ['Latitude alone gives a circle. Longitude alone gives a half circle. Together they cross at **one single point**.', 'Say latitude first, then longitude: 28.6° N, 77.2° E. That is Delhi, and nowhere else.'],
    exam: 'India lies between 8°4′ N and 37°6′ N, and 68°7′ E and 97°25′ E (mainland).',
    eg: 'If you forget N or E, you can land in another country, or in the sea.',
    facts: ['In degrees both spans are nearly equal, about **29 to 30**. But north to south is **3,214 km** and east to west is **2,933 km**, because meridians come closer as we go north.', 'India’s southernmost point is **Indira Point**, at 6°45′ N, in Great Nicobar.', 'Arunachal Pradesh lies on the same latitude as north Rajasthan. UPSC asked this in 2012.', '**0° N, 0° E** is in the sea, in the Gulf of Guinea.'],
    marks: [{ ll: [28.6, 77.2, 1.02], text: 'Delhi: 28.6° N, 77.2° E' }],
  },
  {
    title: 'Ask the Pole Star', ...s(118, .1, 36, 100, { pole: 1, eq: 1, pin: 1, cloud: .15, light: .75 }), at: [0, 2.2, 0],
    text: ['Before phones, how did a sailor find latitude? By looking up at night.', 'The **Pole Star** stands almost exactly over the North Pole. The higher it is in your sky, the farther north you are. The angle is your latitude.'],
    exam: 'In the Northern Hemisphere, the height of the Pole Star above the horizon equals your latitude.',
    eg: 'From Delhi it stands about 28½° high. At the North Pole it is overhead. At the equator it touches the horizon.',
    facts: ['It is so far away that its light comes in **parallel** lines, as you see here.', 'It always shows **north**. If it is on your **left**, you are walking **east**. UPSC asked this in 2012.', 'South of the equator you cannot see it. People there use the **Southern Cross**.', 'By day, the height of the noon Sun is used.'],
    marks: [{ ll: [90, 0, 2], text: 'Pole Star' }, { ll: [28.6, 77.2, 1.02], left: true, text: 'Delhi and its horizon' }],
  },
  {
    title: 'Turning makes the time', track: 'day', ...s(20, 1.12, 28, 60, { day: 1, mer: 1, prime: 1, pin: 1, cloud: .25, light: .25 }), mer: 1,
    text: ['Now we look down from above the North Pole. The Sun shines from one side. Follow the yellow dot, Delhi.'],
    stages: [[.33, 'The Earth turns from west to east. Seen from here, that is anticlockwise.'], [.66, 'Delhi moves out of the light into the night, and then back to morning.'], [1, 'One full turn is 360°. It takes 24 hours.']],
    exam: '360° in 24 hours, so 15° in 1 hour, and 1° in 4 minutes.',
    eg: 'Kolkata is about 11° east of Delhi, so noon comes there about 45 minutes earlier by the Sun.',
    facts: ['East is always **ahead** in time. Remember: **East Gains, West Loses**.', 'Every place on one meridian has noon at the same moment. “Meridian” comes from a Latin word for midday.', 'The Earth spins fastest at the **equator**, about 1,670 km an hour. At the poles the speed is zero. So rockets are launched near the equator, towards the east.'],
    marks: [{ ll: [4, 60, 1.1], still: true, text: 'Noon' }, { ll: [4, 150, 1.1], still: true, text: 'Sunset' }, { ll: [4, -30, 1.1], still: true, text: 'Sunrise' }, { ll: [4, -120, 1.1], still: true, text: 'Midnight' }],
  },
  {
    title: 'One country, one clock', ...s(82, .34, 20, 60, { mer: 1, ist: 1, cloud: .1 }),
    text: ['By the Sun, the clock in Arunachal should be almost **2 hours** ahead of the clock in Gujarat. Imagine train timings then!', 'So India chose one line in the middle, **82½° E**. Its time is the time for all. This is **Indian Standard Time**.'],
    exam: 'IST is the time at 82°30′ E, which passes near Mirzapur (UP). It is 5½ hours ahead of Greenwich.',
    eg: '82.5 × 4 minutes = 330 minutes = 5 hours 30 minutes.',
    facts: ['**Local time**: by the Sun at your place. **Standard time**: one time for the whole country.', 'The line passes through **UP, MP, Chhattisgarh, Odisha and Andhra Pradesh**.', 'Why 82½ and not 82? Countries like a line that divides by **7½**, so that the gap from Greenwich is in full or half hours.', 'Tea gardens in Assam keep their own time, **Bagan time**, one hour ahead.'],
    marks: [{ ll: [12, 82.5], text: '82½° E, near Mirzapur' }, { ll: [23, 69], left: true, text: 'West: Sun comes late' }, { ll: [28, 96], text: 'East: Sun comes early' }],
  },
  {
    title: 'The world in 24 stripes', ...s(20, .2, 28, 20, { zones: 1, prime: 1, cloud: .15, whirl: .8 }),
    text: ['One turn is 24 hours. So we can divide the Earth into 24 stripes, each 15° wide. Every stripe has its own hour.', 'Going east, add one hour for each stripe. Going west, take away one hour.'],
    exam: '24 time zones, each 15° of longitude, counted from Greenwich (GMT, now called UTC).',
    eg: 'When it is 12 noon in London, it is 5:30 in the evening in Delhi and 7 in the morning in New York (in winter).',
    facts: ['Real borders are not straight like this. They bend around countries.', '**Russia** has 11 time zones on its land. **France** has the most of all, 12, when its islands far away are counted.', '**China** is very wide, yet uses only **one** time.'],
    marks: [],
  },
  {
    title: 'Where the date changes', ...s(188, .16, 28, 200, { idl: 1, mer: 1, cloud: .15 }),
    text: ['Go east from Greenwich and you gain 12 hours by 180°. Go west and you lose 12 hours by the same line. So on two sides of one line, the difference is **24 hours**: a whole day.', 'This line, near 180°, is the **International Date Line**.'],
    exam: 'Cross it going west: skip a day. Cross it going east: repeat a day.',
    eg: 'Anadyr in Russia and Nome in the USA are close to each other, but their dates differ. UPSC asked this in 2025.',
    facts: ['It is **not straight**. It bends at the **Bering Strait**, and near **Fiji, Tonga, Samoa and Kiribati**, so that one country does not have two dates.', '**Kiribati** is among the first to see the new year.', 'It passes through sea, not land, in the Pacific Ocean.', '**Careful:** the NCERT Class 11 example gives this rule the other way round. Going **west**, Tuesday becomes Wednesday. Going **east**, Tuesday becomes Monday.', 'We draw the line simply here.'],
    marks: [{ ll: [66, 191], text: 'Bering Strait' }, { ll: [-4, 209], text: 'Kiribati' }, { ll: [12, 166], left: true, text: 'Asian side: a day ahead' }, { ll: [38, 206], text: 'American side' }],
  },
  {
    title: '21 June: the long day', ...s(0, .1, 28, 62, { ...lines, arcs: 1, lean: 23.5, whirl: 1, light: .2, cloud: .3 }),
    text: ['The axis leans. In June, the **north** leans towards the Sun.', 'Look at each line. The **yellow** part is in daylight, and the **blue** part is in night. In the north, yellow is longer. So days are longer than nights.'],
    exam: 'Around 21 June the Sun is overhead at the Tropic of Cancer. It is the longest day in the north (summer solstice).',
    eg: 'Delhi gets about 14 hours of daylight on this day. Kanniyakumari gets a little over 12½.',
    facts: ['North of the **Arctic Circle** the Sun does not set. UPSC asked this in 2019.', 'At the equator, the line is always half and half: about **12 hours** of day, all year.', 'Day length changes because the Earth goes **round the Sun with a leaning axis**. UPSC asked this in 2013.', 'In the south it is winter now.'],
    marks: [{ ll: [66.5, 40], still: true, text: 'Arctic Circle: all day' }, { ll: [23.5, 40], still: true, text: 'Tropic of Cancer: Sun overhead' }, { ll: [-66.5, 10], still: true, text: 'Antarctic Circle: all night' }],
  },
  {
    title: '22 December: the long night', ...s(0, .1, 28, 62, { ...lines, arcs: 1, lean: -23.5, whirl: 1, light: .2, cloud: .3 }),
    text: ['Six months later, the Earth is on the other side of the Sun. The axis still leans the same way in space. So now the north leans **away** from the Sun.', 'See how the yellow and blue parts have changed places.'],
    exam: 'Around 22 December the Sun is overhead at the Tropic of Capricorn. It is the shortest day in the north (winter solstice).',
    eg: 'Christmas comes in winter in India, but in summer in Australia.',
    facts: ['North of the Arctic Circle the Sun does not rise. This is the **polar night**.', 'Seasons do **not** come from distance. The Earth is **closest** to the Sun in early January (**perihelion**) and farthest in early July (**aphelion**).'],
    marks: [{ ll: [66.5, 10], still: true, text: 'Arctic Circle: all night' }, { ll: [-23.5, 40], still: true, text: 'Tropic of Capricorn: Sun overhead' }, { ll: [-66.5, 30], still: true, text: 'Antarctic Circle: all day' }],
  },
  {
    title: 'March and September: equal', ...s(0, .1, 28, 62, { ...lines, arcs: 1, lean: 0, whirl: 1, light: .2, cloud: .3 }),
    text: ['Twice a year, the axis leans neither towards the Sun nor away from it. Light falls equally on both halves.', 'Every line is now half yellow and half blue.'],
    exam: 'On about 21 March and 23 September, day and night are nearly equal all over the Earth. This is an equinox.',
    eg: 'On these days the Sun rises exactly in the east and sets exactly in the west, everywhere.',
    facts: ['The Sun is overhead at the **equator**.', '“Equinox” means equal night. “Solstice” means the Sun stands still.', 'India’s national calendar, the Saka calendar, begins on **22 March** (21 March in a leap year).'],
    marks: [{ ll: [0, 40], still: true, text: 'Equator: Sun overhead' }],
  },
]

export const COMPARE = [
  ['What they are', 'Full circles', 'Half circles'], ['They run', 'East to west, side by side', 'North to south, pole to pole'], ['They show', 'How far north or south', 'How far east or west'], ['Zero line', 'Equator', 'Prime Meridian'],
  ['Largest value', '90° N or S', '180° E or W'], ['Length', 'Longest at the equator, a point at the pole', 'All equal'], ['Gap for 1°', 'About 111 km everywhere', '111 km at the equator, zero at the poles'], ['Great circle?', 'Only the equator', 'Every one, with the one opposite to it'], ['Used for', 'Heat zones, seasons', 'Time, date'],
]
export const SUMS = [
  ['It is 12 noon in Greenwich. What is the time at 90° E?', '90 × 4 = 360 minutes = 6 hours. East is ahead, so it is **6 pm**.'],
  ['It is 12 noon in Greenwich. What is the time at 75° W?', '75 × 4 = 300 minutes = 5 hours. West is behind, so it is **7 am**.'],
  ['It is 10 am in India (82½° E). What is the time at 97½° E?', 'The gap is 15°, which is 1 hour. East is ahead, so it is **11 am**.'],
  ['A ship’s clock shows Greenwich time 4 pm when the Sun is at its highest. Where is the ship?', 'Local time is 12 noon, 4 hours behind. 4 × 15 = 60, and behind means west: **60° W**.'],
]
export const TRAPS = [
  ['Latitude is the distance from the equator', 'It is an **angle** at the centre of the Earth. Distance only follows from it.'],
  ['All latitudes are great circles', 'Only the equator is. The others are smaller.'],
  ['Longitudes are always the same distance apart', 'That is true for parallels. Meridians come closer towards the poles.'],
  ['The date line follows 180° exactly', 'It bends in many places to keep countries on one date.'],
  ['It is summer when the Earth is closer to the Sun', 'The Earth is closest in January. Summer comes from the lean of the axis.'],
  ['On 21 June the longest day is at the equator', 'The day is about 12 hours at the equator all year. In June, the farther north you go, the longer the day.'],
]
export const CHECK = [
  ['One degree of longitude is about 111 km everywhere.', false, 'Only at the equator. It becomes zero at the poles. One degree of latitude is about 111 km everywhere.'],
  ['A place 30° east of you has its noon 2 hours before you.', true, '30 × 4 = 120 minutes = 2 hours. East is ahead.'],
  ['On 21 June the Sun does not set at the Arctic Circle.', true, 'The north leans towards the Sun, so the whole circle stays in light.'],
  ['When you cross the date line going west, you repeat a day.', false, 'Going west, you skip a day. Going east, you repeat one.'],
  ['The height of the Pole Star tells you your longitude.', false, 'It tells you your latitude. For longitude you need time.'],
  ['If the Pole Star is on your left, you are walking east.', true, 'Left is north, so ahead is east.'],
]
export const PYQ = ['2025-A-076', '2025-A-077', '2024-A-015', '2022-A-029', '2019-A-020', '2018-A-029', '2013-A-014', '2012-A-085']
