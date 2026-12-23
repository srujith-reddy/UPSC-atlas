// Lesson: geometry, area and units. Format: see ./index.js.

export default {
  title: 'Geometry, area and units',
  intro: 'CSAT geometry is light: right-angled triangles, areas and volumes of simple shapes, and changing units (litres, cubic metres, hectares). You need about ten facts. This lesson lists them, with an example for each, and then solves the PYQs.',

  basics: [
    {
      h: 'The right-angled triangle (Pythagoras)',
      text: [
        'In a triangle with a right angle, the longest side (opposite the right angle) is the hypotenuse.',
        'hypotenuse² = side² + other side². Example: sides 3 and 4: 9 + 16 = 25, so the hypotenuse is 5.',
        'Learn these whole-number sets: 3-4-5, 5-12-13, 8-15-17, 7-24-25, and their multiples (6-8-10, 9-12-15).',
        'Any “walk north, then east, how far from the start?” question is this triangle.',
      ],
      check: { q: 'A ladder reaches 12 m up a wall, with its foot 5 m from the wall. How long is it?', a: '5-12-13: 13 m.' },
    },
    {
      h: 'Area and perimeter',
      table: [
        ['Rectangle', 'Area = length × breadth; perimeter = 2 × (length + breadth)'],
        ['Square', 'Area = side²; perimeter = 4 × side'],
        ['Triangle', 'Area = ½ × base × height'],
        ['Circle', 'Area = πr²; circumference = 2πr (π ≈ 22/7 or 3.14)'],
      ],
      text: ['For a fixed perimeter, a square has the biggest area. A rectangle with length + breadth = 40 has the biggest area when both are 20: 400.'],
      check: { q: 'A circle has radius 7 cm. What is its area?', a: '22/7 × 7 × 7 = 154 cm².' },
    },
    {
      h: 'Volume',
      text: [
        'Cuboid (box): length × breadth × height. A tank 2 m × 3 m × 4 m holds 24 m³.',
        'Cube: side³. A cube of side 3 cm has volume 27 cm³.',
        'Cylinder: πr² × height. Radius 2 m, height 7 m: 22/7 × 4 × 7 = 88 m³.',
        'Surface of a cube: 6 faces of side², so 6 × side².',
      ],
      check: { q: 'Volume of a cube of side 10 cm?', a: '10 × 10 × 10 = 1,000 cm³ (which is exactly 1 litre).' },
    },
    {
      h: 'Units you must know',
      table: [
        ['1 m³', '1,000 litres'],
        ['1 litre', '1,000 cm³ = 1,000 ml'],
        ['1 cm³', '1,000 mm³'],
        ['1 hectare', '10,000 m²'],
        ['1 metric ton', '1,000 kg'],
        ['1 litre of water', '1 kg'],
      ],
      text: ['When converting, write the units at every step. Squares and cubes multiply the factor: 1 m = 100 cm, so 1 m² = 10,000 cm² and 1 m³ = 10,00,000 cm³.'],
      check: { q: 'How many litres does a tank of 2 m³ hold?', a: '2 × 1,000 = 2,000 litres.' },
    },
    {
      h: 'Polygons and points on a circle',
      text: [
        'A polygon with n sides has n(n − 3)/2 diagonals. A hexagon (6 sides): 6 × 3 ÷ 2 = 9 diagonals.',
        'Equally spaced points on a circle: an equilateral triangle needs its three points a third of the way round from each other.',
      ],
      check: { q: 'How many diagonals does a pentagon have?', a: '5 × 2 ÷ 2 = 5.' },
    },
  ],

  spot: {
    routine: [
      'Draw a quick sketch. Almost every geometry question is easier with a picture.',
      'Look for a right angle: walls meeting, north and east, a tree and the ground.',
      'For volume or units, write the units at every step.',
      'For “maximum area” with a fixed sum, think square.',
    ],
    cues: [
      ['North then east, ladder and wall, broken tree, distance from walls', 'Pythagoras', 'pythagoras'],
      ['Litres, m³, mm³, hectares', 'Unit conversion', 'units'],
      ['Tank, vessel, cube, cylinder; “how long will the water last”', 'Volume', 'volume'],
      ['“area will not exceed”, “maximum area”, tiles in a floor', 'Area rules', 'area'],
      ['Diagonals of a polygon, points on a circle', 'Polygons and circles', 'polygon'],
      ['“probability of hitting the red region”', 'Ratio of areas', 'area'],
    ],
  },

  tools: [
    {
      id: 'pythagoras', name: 'Pythagoras',
      when: 'Any distance where two directions are at right angles.',
      steps: ['Sketch the right angle.', 'Check if the sides match a known set (3-4-5, 5-12-13, 8-15-17).', 'Otherwise: long side² = side² + side².', 'In 3D (a corner of a room): distance² = x² + y² + z².'],
      eg: 'Walk 6 km north, then 8 km east: 6-8-10, so 10 km from the start.',
    },
    {
      id: 'units', name: 'Unit conversion',
      when: 'Mixed units in volume or weight questions.',
      steps: ['Convert everything to one unit first.', 'For areas, square the factor; for volumes, cube it.', 'Use 1 litre of water = 1 kg = 1,000 cm³.'],
      eg: '0.5 m³ of water = 500 litres = 500 kg.',
    },
    {
      id: 'volume', name: 'Volume',
      when: 'Tanks, vessels, filling and emptying.',
      steps: ['Work out each volume with the right formula.', 'Convert to litres if consumption is in litres.', 'Time it lasts = volume ÷ use per day.'],
      eg: 'A 10 m × 5 m × 2 m tank holds 100 m³ = 1,00,000 litres. At 20,000 litres a day, it lasts 5 days.',
    },
    {
      id: 'area', name: 'Area rules',
      when: 'Area, tiles, maximum area, areas as probability.',
      steps: ['Fixed perimeter (or fixed length + breadth): biggest area when it’s a square.', 'Tiles: area alone gives an upper limit; check that they actually fit.', 'Probability of landing in a region = its area ÷ total area. For circles, that is (r ÷ R)².'],
      eg: 'A dartboard of radius 10, bull’s-eye radius 2: chance = (2/10)² = 0.04.',
    },
    {
      id: 'polygon', name: 'Polygons and circles',
      when: 'Diagonals, triangles from points on a circle.',
      steps: ['Diagonals of an n-sided polygon: n(n − 3) ÷ 2.', 'Equilateral triangles from n equally spaced points: n ÷ 3 (if n divides by 3).', 'Each triangle uses points n/3 apart; count starting points and divide by 3.'],
      eg: '12 points on a circle: equilateral triangles use points 4 apart: 12 ÷ 3 = 4 triangles.',
    },
  ],

  ladder: [
    {
      id: 'csat-2021-A-068', answer: 'd', level: 'Easy', tool: 'units',
      notice: 'A 1 m cube full of water: change m³ to litres to millilitres.',
      steps: ['Volume = 1 × 1 × 1 = 1 m³.', '1 m³ = 1,000 litres.', '1 litre = 1,000 ml, so 1,000 × 1,000 = 10,00,000 ml.'],
      check: 'Count the zeros: six. That matches (d).',
    },
    {
      id: 'csat-2024-A-030', answer: 'd', level: 'Easy', tool: 'units',
      notice: 'Three unit facts. Check each.',
      steps: ['1,000 litres = 1 m³. True.', '1 metric ton = 1,000 kg. True.', '1 hectare = 10,000 m² (a square 100 m by 100 m). True.', 'All three.'],
      check: 'These come up again and again. Learn the unit table.',
    },
    {
      id: 'csat-2014-A-068', answer: 'b', level: 'Easy', tool: 'pythagoras',
      notice: 'North and east are at right angles. 5 and 12: a known set.',
      steps: ['AB = 5 (north), AC = 12 (east).', 'BC is the hypotenuse: 5-12-13.', 'Shortest distance = 13 km.'],
      check: '17 (adding) and 7 (subtracting) are traps. A straight line between B and C is the hypotenuse.',
    },
    {
      id: 'csat-2018-A-004', answer: 'a', level: 'Easy', tool: 'polygon',
      notice: 'Diagonals of an octagon (8 sides): use n(n − 3) ÷ 2.',
      steps: ['n = 8.', '8 × 5 ÷ 2 = 20.'],
      check: 'Why: each corner joins 5 others by diagonals (not itself, not its 2 neighbours). 8 × 5 counts each diagonal twice, so ÷ 2.',
    },
    {
      id: 'csat-2016-A-057', answer: 'b', level: 'Medium', tool: 'pythagoras',
      notice: 'A broken tree: the standing part and the ground make a right angle, and the broken part is the hypotenuse.',
      steps: ['Standing part: 12 m. Distance on the ground: 5 m.', 'Broken part = hypotenuse = 13 m (5-12-13).', 'Original height = 12 + 13 = 25 m.'],
      check: 'The answer is the whole tree, not the broken piece.',
    },
    {
      id: 'csat-2016-A-050', answer: 'a', level: 'Medium', tool: 'area',
      notice: 'Length + breadth fixed at 40: the biggest area is a square.',
      steps: ['Square: 20 × 20 = 400 m².', 'Any other shape gives less: 25 × 15 = 375, 30 × 10 = 300.', 'So the area will not exceed 400.'],
      check: '“Will not exceed” asks for the maximum.',
    },
    {
      id: 'csat-2011-A-043', answer: 'b', level: 'Medium', tool: 'volume',
      notice: 'Tank volume in m³, use in litres: convert and divide.',
      steps: ['Tank: 20 × 15 × 6 = 1,800 m³ = 18,00,000 litres.', 'Daily use: 4,000 × 150 = 6,00,000 litres.', 'Days: 18,00,000 ÷ 6,00,000 = 3.'],
      check: 'Forgetting × 1,000 gives a tiny answer. Always convert m³ to litres.',
    },
    {
      id: 'csat-2018-A-058', answer: 'c', level: 'Medium', tool: 'polygon',
      notice: 'Equilateral triangles from equally spaced points: the points must be a third of the circle apart.',
      steps: ['24 points: a third of the way round is 8 points.', 'Each triangle uses points like 1, 9, 17.', 'Start points 1 to 8 each give a different triangle (start 9 repeats the first).', 'So 24 ÷ 3 = 8.'],
      check: 'Only points exactly 8 apart make equal sides.',
    },
    {
      id: 'csat-2018-A-060', answer: 'c', level: 'Hard', tool: 'pythagoras',
      notice: '3 rows of 4 squares make a rectangle 4 sides long and 3 sides high. Its diagonal is a 3-4-5 triangle.',
      steps: ['Let each square have side s. The rectangle is 4s by 3s.', 'Diagonal = 5s (3-4-5).', '5s = 5 cm, so s = 1 cm.', 'Area of each square = 1 cm².'],
      check: 'Using 25/12 (total area ÷ 12) assumes the rectangle’s area is 25, which is wrong.',
    },
    {
      id: 'csat-2016-A-079', answer: 'c', level: 'Hard', tool: 'area',
      notice: 'Probability of hitting a region = its area ÷ total area. Both are circles.',
      steps: ['Target diameter 1 m, so radius 0.5 m. Red radius 0.2 m.', 'Ratio of areas = (0.2 ÷ 0.5)² = 0.4² = 0.16.'],
      check: '0.4 is the trap: it compares radii, not areas.',
    },
    {
      id: 'csat-2017-A-075', answer: 'a', level: 'Hard', tool: 'pythagoras',
      notice: 'The corner P is where two walls and the ceiling meet at right angles. The distances to the three surfaces work like x, y, z, and the distance to P follows 3D Pythagoras.',
      steps: ['Distance to P² = (distance to wall 1)² + (wall 2)² + (ceiling)².', '81 = 1 + 64 + z².', 'z² = 16, so z = 4 m.'],
      check: 'Think of a box with sides 1, 8 and 4: its long diagonal is √81 = 9 ✓.',
    },
    {
      id: 'csat-2016-A-073', answer: 'a', level: 'Hard', tool: 'volume',
      notice: 'Water moves from a box-shaped tank to a cylinder. Find both volumes.',
      steps: ['Cylinder: 22/7 × 2 × 2 × 7 = 88 m³.', 'Underground tank: 5.5 × 4 × 6 = 132 m³.', 'Left: 132 − 88 = 44 m³.', 'Portion left: 44 ÷ 132 = 1/3.'],
      check: 'With π = 22/7, the 7 cancels neatly. Use 22/7 whenever a 7 appears.',
    },
  ],

  traps: [
    ['Adding sides for a diagonal', 'The straight distance is the hypotenuse, not the sum of the sides.'],
    ['Comparing radii, not areas', 'Area grows with the square of the radius: half the radius is a quarter of the area.'],
    ['Forgetting litres', '1 m³ = 1,000 litres. Missing this gives answers 1,000 times off.'],
    ['Answering the wrong part', 'The broken tree asks for the whole height (12 + 13), not the broken part.'],
  ],
  speed: 'Geometry is light in CSAT: most questions take 45 to 60 seconds if you sketch first and know the unit table.',
}
