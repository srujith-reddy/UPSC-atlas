// Fuller explanations for the geometry lesson. Format: see ../index.js.

export default {
  tools: {
    pythagoras: {
      why: 'If you walk 6 km north and 8 km east, the straight way back is shorter than 14 km. The two walks and the way back make a triangle with a square corner. In such a triangle, the square of the long side is always the sum of the squares of the other two.',
      steps: [
        'North and east, wall and floor, a pole and the ground: these always meet at a right angle.',
        'Multiples work too: 6-8-10 is 3-4-5 doubled. If you see it, you don’t need to calculate.',
        'The long side is the one opposite the square corner.',
        'It is the same rule with one more direction, the height.',
      ],
      words: [
        'Draw the walk. North and east make a square corner, and the dotted line is what we want.',
        'Square both walks and add: 36 + 64.',
        'This is the square of the distance, so take the root.',
      ],
      more: {
        q: 'A 13 m ladder leans on a wall with its foot 5 m from the wall. How high does it reach?',
        paper: [
          ['h² + 5² = 13²', 'The wall and the ground make the square corner. The ladder is opposite to it, so it is the long side.'],
          ['h² = 169 − 25 = 144', 'We want a short side, so subtract this time.'],
          ['√144 = 12', 'Take the root. This is the 5-12-13 set.'],
          { ans: '12 m' },
        ],
      },
      slip: 'Adding the two sides (6 + 8 = 14). That is the way you walked, not the straight distance.',
      try: {
        q: 'A rectangle is 9 cm by 12 cm. How long is its diagonal?',
        paper: [['9² + 12² = 225', 'The two sides meet at a square corner, so square and add.'], ['√225 = 15', 'Take the root. It is 3-4-5 taken three times.'], { ans: '15 cm' }],
        a: '15 cm.',
      },
    },
    units: {
      why: '1 m is 100 cm. A square metre is 100 cm by 100 cm, which is 10,000 square cm. A cubic metre has three such directions, so it is 1,000,000 cubic cm. That is why you square the factor for areas and cube it for volumes.',
      steps: [
        'Do this first, before you multiply anything.',
        'Don’t use 100 for all three. Use 100 for length, 10,000 for area and 1,000,000 for volume.',
        'These join volume and weight, but only for water. 1 m³ is 1,000 litres.',
      ],
      words: [
        'Litres are easier to turn into weight, so first change m³ to litres.',
        'Half a cubic metre is 500 litres. One litre of water weighs 1 kg, so this is also the weight.',
      ],
      more: {
        q: 'How many tiles of 20 cm × 20 cm cover a floor of 4 m × 3 m?',
        paper: [
          ['4 m = 400 cm,  3 m = 300 cm', 'Use one unit for everything.'],
          ['{400/20} = 20', 'Tiles along the length.'],
          ['{300/20} = 15', 'Tiles along the breadth.'],
          ['20 × 15 = 300', 'Rows × tiles in a row.'],
          { ans: '300 tiles' },
        ],
      },
      slip: 'Changing an area with the length factor. 1 m² is 10,000 cm², not 100 cm².',
      try: {
        q: 'How many litres does a box of 50 cm × 40 cm × 20 cm hold?',
        paper: [['50 × 40 × 20 = 40000', 'The volume in cm³.'], ['{40000/1000} = 40', '1,000 cm³ make 1 litre.'], { ans: '40 litres' }],
        a: '40 litres.',
      },
    },
    volume: {
      why: 'Volume is how much fits inside. The bottom of the tank is an area. Stack that area up to the height, and you have the volume. So for any straight tank it is base area × height, whether the base is a rectangle or a circle.',
      steps: [
        'Box: l × b × h. Cylinder: π × r × r × h.',
        'The size of a tank is given in metres and the use in litres. One of them has to change.',
        'All the water ÷ the water used in a day.',
      ],
      words: [
        'Volume of a box = length × breadth × height.',
        'The use is given in litres, so change m³ to litres: × 1,000.',
        'All the water ÷ the water used each day = days.',
      ],
      more: {
        q: 'A pipe fills 500 litres a minute. How long does it take to fill a tank of 5 m × 4 m × 3 m?',
        paper: [
          ['5 × 4 × 3 = 60', 'The volume of the tank in m³.'],
          ['60 × 1000 = 60000', 'The pipe is in litres, so change the tank to litres too.'],
          ['{60000/500} = 120', 'All the water ÷ the water in a minute.'],
          { ans: '120 minutes' },
        ],
      },
      slip: 'Forgetting × 1,000. Then the answer is a very small fraction of a day, and that is a sign that something is wrong.',
      try: {
        q: 'A tank of 6 m × 5 m × 4 m supplies 40,000 litres a day. How long does it last?',
        paper: [['6 × 5 × 4 = 120', 'Volume in m³.'], ['120 × 1000 = 120000', 'Change to litres.'], ['{120000/40000} = 3', 'Divide by the use in a day.'], { ans: '3 days' }],
        a: '3 days.',
      },
    },
    area: {
      why: 'Take a string of 40 cm and make a rectangle. A thin one, 1 by 19, holds only 19. A square, 10 by 10, holds 100. The closer the sides are to each other, the bigger the area. For a dart, a bigger area is easier to hit, so the chance is the share of the area.',
      steps: [
        'Try a few pairs with the same sum and watch the area grow.',
        'Two big tiles may have enough area but still not fit the shape.',
        'Area grows with the square of the radius. Half the radius is only a quarter of the area.',
      ],
      words: [
        'Draw both circles. The dart is equally likely to land anywhere on the board.',
        'Chance = area we want ÷ whole area. The area of a circle is π × r². π is on top and below, so it cancels.',
        '2² = 4 and 10² = 100.',
      ],
      more: {
        q: 'A rectangle has a perimeter of 24 cm. What is the largest area it can have?',
        paper: [
          ['l + b = 12', 'The perimeter is 2 × (l + b), so half of 24.'],
          ['5 × 7 = 35', 'Try two sides that add to 12.'],
          ['6 × 6 = 36', 'Equal sides give more. This is the largest.'],
          { ans: '36 sq cm' },
        ],
      },
      slip: 'Comparing radii instead of areas. A circle with half the radius has a chance of 1/4, not 1/2.',
      try: {
        q: 'A circle of radius 3 is drawn inside a circle of radius 6. What share of the big circle does it cover?',
        paper: [['{3²/6²} = {9/36}', 'Compare the areas. π cancels, so only the squares of the radii are left.'], ['{9/36} = {1/4}', 'Cut by 9.'], { ans: '{1/4}' }],
        a: 'A quarter.',
      },
    },
    polygon: {
      why: 'From one corner you can draw a line to every other corner. But the lines to the two neighbours are sides, not diagonals, and you can’t join a corner to itself. So each corner gives n − 3 diagonals. Each diagonal has two ends, so it gets counted twice.',
      steps: [
        'Divide by 2 because the line from A to C is the same as the line from C to A.',
        'For equal sides, the corners must be equally far apart along the circle.',
        'Start 1, start 2, and so on, until you come back to a triangle that you already have.',
      ],
      words: [
        'An equilateral triangle cuts the circle into 3 equal parts. So its corners are 12 ÷ 3 = 4 points apart.',
        'Start from point 1 and jump 4 at a time. Then start from 2, from 3 and from 4.',
        'If you start from 5, you get 5, 9 and 1. That is the first triangle again, so stop.',
      ],
      more: {
        q: 'How many diagonals does a hexagon (6 sides) have?',
        paper: [
          ['each corner: 6 − 3 = 3', 'Not to itself and not to its two neighbours.'],
          ['{6 × 3/2} = 9', '6 corners with 3 lines each. Every line has two ends, so divide by 2.'],
          { ans: '9' },
        ],
      },
      slip: 'Forgetting to divide by 2. A square has 2 diagonals, not 4. Use it to test your formula.',
      try: {
        q: '9 points are equally spaced on a circle. How many equilateral triangles can be drawn?',
        paper: [['9 ÷ 3 = 3 points apart', 'The three corners share the circle equally.'], ['1–4–7, 2–5–8, 3–6–9', 'Start from 1, 2 and 3. Starting from 4 repeats the first one.'], { ans: '3 triangles' }],
        a: '3.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'The wall and the ground make a square corner, so this is a right triangle. The ladder is the long side.',
      'Square the two short sides and add.',
      'The root gives the long side.',
    ],
    '1c': [
      'The area of a circle is π × radius × radius. One 7 cancels with the 7 below, and 22 × 7 is left.',
    ],
    '2c': [
      'Length × width × height, and in a cube all three are the same.',
    ],
  },

  why: {
    'csat-2021-A-068': [
      'A cube has all sides equal. Volume = side × side × side.',
      'The answer is in millilitres. First go from m³ to litres.',
      'Then from litres to millilitres: × 1000 again. Six zeros, option (d).',
    ],
    'csat-2024-A-030': [
      'A cubic metre is 100 cm × 100 cm × 100 cm = 1,000,000 cm³. A litre is 1,000 cm³. So 1,000 litres: true.',
      'This is what a metric ton means: true.',
      'A hectare is a square field with sides of 100 m.',
      'Multiply the sides to get its area: true. All three are right, option (d).',
    ],
    'csat-2014-A-068': [
      'Draw it with north up and east to the right. A is the square corner, and the dotted line from B to C is what we want.',
      'The shortest way is the straight line, which is the long side of the triangle. Square the two sides and add: 25 + 144.',
      'Take the root: option (b). It is the 5-12-13 set.',
    ],
    'csat-2018-A-004': [
      'Draw it and join one corner to the others, to see how many lines are really diagonals.',
      'An octagon has 8 corners. A corner can’t be joined to itself, and the lines to its two neighbours are sides. That leaves 5.',
      '8 corners with 5 lines each make 40. But every line has two ends, so it was counted twice. Option (a).',
    ],
    'csat-2016-A-057': [
      'Draw it. The part still standing is 12 m, the ground is 5 m, and the broken part leans from C down to D.',
      'The tree and the ground make a square corner. The broken part is the long side. Square and add: 25 + 144.',
      'Take the root. The broken part is 13 m long.',
      'The broken part was also a part of the tree. So the full height is the standing part plus the broken part: option (b).',
    ],
    'csat-2016-A-050': [
      'The two sides add up to 40, but we don’t know them. “Will not exceed” asks for the largest possible area. So try some pairs.',
      'A long, thin field.',
      'The sides are closer to each other, and the area has grown.',
      'Equal sides give the largest area. So it can never be more than 400: option (a).',
    ],
    'csat-2011-A-043': [
      'Volume of the tank = length × breadth × height.',
      'The use is in litres, so change m³ to litres: × 1000.',
      '4000 people use 150 litres each. This is what the village uses in a day.',
      'All the water ÷ the water used in a day = days: option (b).',
    ],
    'csat-2018-A-058': [
      'An equilateral triangle cuts the circle into 3 equal parts. So its corners are 8 points apart.',
      'Start from point 1 and jump 8 points at a time.',
      'Move the start by one point. This is a new triangle.',
      'Go on in the same way, from 3, 4, 5, 6 and 7.',
      'The start from point 8 is still new.',
      'The start from 9 gives 9, 17 and 1, which is the first triangle again. So there are 8: option (c).',
    ],
    'csat-2018-A-060': [
      'Draw it: three rows with four squares in each. Call the side of a small square s.',
      'The rectangle is 4 squares long and 3 squares high. Its diagonal is the long side of a triangle with sides 3 and 4.',
      'So the diagonal is 5 square-sides long.',
      'The question says the diagonal is 5 cm. So one square has a side of 1 cm.',
      'Area = side × side: option (c).',
    ],
    'csat-2016-A-079': [
      'Draw the target. The red part is the circle in the middle. The other bands don’t matter.',
      'The question gives the diameter of the target, 1 m. The radius is half of it.',
      'Chance = red area ÷ whole area. Both are circles, π × r², so π cancels.',
      '0.2² = 0.04 and 0.5² = 0.25. Four out of 25 is 0.16: option (c).',
    ],
    'csat-2017-A-075': [
      'The two walls and the ceiling are all at right angles. So use the rule with three directions: the squares of the three distances add up to the square of the direct distance.',
      'Put in what is given. The fly is 1 m and 8 m from the walls and 9 m from the corner P.',
      '9² = 81, 1² = 1 and 8² = 64. Take the two known squares away.',
      'Take the root: the fly is 4 m from the ceiling, option (a).',
    ],
    'csat-2016-A-073': [
      'Volume of a cylinder = π × r × r × h. Use 22/7 for π, because the height is 7 and it cancels.',
      'Volume of a box = length × breadth × height. This tank was full.',
      'The water for the upper tank came out of the lower one, so take it away.',
      'The question asks for the portion still filled, so divide by the full tank.',
    ],
  },
}
