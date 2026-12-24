// Fuller explanations for the relations and directions lesson. Format: see ../index.js.

export default {
  tools: {
    totals: {
      why: 'It doesn’t matter in which order you walk. If you go 8 km north and later 4 km south, you are 4 km north of the start, whatever you did in between. So count the up-down moves together and the left-right moves together.',
      steps: [
        'Draw an arrow for each move. Facing North, right is East. Facing South, right is West.',
        'North and South cancel each other. So do East and West.',
        'The two totals meet at a right angle, so use Pythagoras.',
      ],
      words: [
        'Draw the walk with north up. The dotted line is the straight way back.',
        'North and South cancel. 4 km North is left.',
        'There is only one move East, and nothing to the West.',
        'The two totals are at right angles. 25 is the square of the distance, so the distance is 5.',
      ],
      more: {
        q: 'Walk 10 km East, 6 km North, 2 km West. How far are you from the start?',
        paper: [
          { path: [['E', 10, '10'], ['N', 6, '6'], ['W', 2, '2']], join: '10 km', why: 'Draw each move.' },
          ['East: 10 − 2 = 8', 'The last move takes back 2 of the 10.'],
          ['North: 6', 'Only one move.'],
          ['8² + 6² = 100', 'The square of the distance. The root is 10.'],
          { ans: '10 km' },
        ],
      },
      slip: 'Adding all the distances. That is how far you walked, not how far you are.',
      try: {
        q: 'Walk 5 km South, 12 km West. How far are you from the start?',
        paper: [['5² + 12² = 169', 'The two moves are at right angles.'], ['√169 = 13', 'Take the root.'], { ans: '13 km' }],
        a: '13 km.',
      },
    },
    degrees: {
      why: 'A compass is a clock face with 360°. Give each direction its number, and turning becomes adding or taking away. This is much safer than turning your head or the page.',
      steps: [
        'Start from North and go clockwise, like a clock.',
        'Clockwise is right, anticlockwise is left.',
        'If you go past 360, take 360 away. If you go below 0, add 360.',
      ],
      words: [
        'West is three quarters of the way round, 270°. Anticlockwise goes against the clock, so we will subtract.',
        '180° is half way round, which is South.',
      ],
      more: {
        q: 'You face North-East and turn 135° clockwise, then 90° anticlockwise. Which way do you face?',
        paper: [
          ['NE = 45°', 'Half way between North (0°) and East (90°).'],
          ['45 + 135 = 180', 'Clockwise, so add.'],
          ['180 − 90 = 90', 'Anticlockwise, so take away.'],
          { ans: '90° = East' },
        ],
      },
      slip: 'Mixing up left and right when facing South. With angles this can’t happen.',
      try: {
        q: 'You face South and turn 45° clockwise. Which way do you face?',
        paper: [['180 + 45 = 225', 'South is 180°. Clockwise adds.'], { ans: '225° = South-West' }],
        a: 'South-West.',
      },
    },
    backwards: {
      why: 'There are only four directions to start in, and the options give them to you. So don’t solve it, just try. Each trial is a small sketch of a few seconds.',
      steps: [
        'Begin with any option.',
        'Turn carefully at each corner. Always ask: “which way am I facing now?”',
        'Stop at the first one that fits.',
      ],
      words: [
        'Try both. Starting North, a right turn is East, and Ravi ends up and to the right: North-East ✓. Starting East, a right turn is South, and he ends down and to the right: South-East ✗.',
      ],
      more: {
        q: 'Meena walks 10 m, turns left and walks 10 m. She is now South-East of the start. Which way did she start?',
        paper: [
          { row: [['Start East:', { path: [['E', 10, '10'], ['N', 10, '10']] }, 'NE ✗'], ['Start South:', { path: [['S', 10, '10'], ['E', 10, '10']] }, 'SE ✓']], why: 'Facing East, left is North. Facing South, left is East. Only the second ends in the South-East.' },
          { ans: 'South' },
        ],
      },
      slip: 'Turning the wrong way when facing down the page. Facing South, your left hand points East.',
      try: {
        q: 'A man walks, turns right, and now faces West. Which way did he start?',
        paper: [['South → right → West ✓', 'Undo the right turn: a left turn from West is South.'], { ans: 'South' }],
        a: 'South.',
      },
    },
    triples: {
      why: 'Two moves at right angles and the straight way back make a triangle with a square corner. A few such triangles have whole numbers on all three sides, and the exam uses them again and again.',
      steps: [
        'Divide both sides by the same number and see if 3-4, 5-12 or 8-15 comes out.',
        'You can always go back to the full sum.',
      ],
      words: [
        'Draw both places from O. North and East make a square corner at O.',
        'Square the two distances and add.',
        'Take the root. Shortcut: 9 and 12 are 3 × 3 and 3 × 4, so the long side is 3 × 5.',
      ],
      more: {
        q: 'Ship A is 16 km South of a port and ship B is 30 km West of it. How far apart are they?',
        paper: [
          ['16 = 2 × 8,  30 = 2 × 15', 'Divide both by 2: it is the 8-15-17 set.'],
          ['2 × 17 = 34', 'Double the long side too.'],
          { ans: '34 km' },
        ],
      },
      slip: 'Using a triple when the angle is not 90°. North and North-East, for example, don’t make a square corner.',
      try: {
        q: 'Go 24 km North and then 10 km East. How far are you from the start?',
        paper: [['10 = 2 × 5,  24 = 2 × 12', 'The 5-12-13 set, doubled.'], ['2 × 13 = 26', 'The long side.'], { ans: '26 km' }],
        a: '26 km.',
      },
    },
    tree: {
      why: 'Words like “brother’s wife’s mother” are hard to hold in the head. In a tree, parents are always above, children below, and a couple is side by side. Once everybody is in place, any relation can be read with a finger.',
      steps: [
        'Grandparents at the top, then parents, then children.',
        'Use a square for a man, a circle for a woman, and a dotted shape if nobody has told you.',
        'Walk from one person to the other along the lines, and say each step aloud.',
      ],
      words: [
        'A and B are on one line, because they are brother and brother or sister. C is their father, one line above. D is C’s wife, next to him.',
        'A square is a man and a circle is a woman. B is dotted, because nobody told us. D is a woman, and she is the wife of B’s father, so she is B’s mother.',
      ],
      more: {
        q: 'M is N’s sister. N is K’s father. How is M related to K?',
        paper: [
          ['M – N on one line, K below N', 'M and N share parents. K is N’s child.'],
          ['M is a woman', '“Sister” tells us so.'],
          ['K’s father’s sister', 'Walk from K up to N and then across to M.'],
          { ans: 'M is K’s aunt' },
        ],
      },
      slip: 'Guessing a gender. “A is B’s brother” tells you about A. It says nothing about B.',
      try: {
        q: 'P is Q’s son. R is Q’s father. How is R related to P?',
        paper: [['R above Q above P', 'Two lines up from P.'], ['R is a man', '“Father” says so.'], { ans: 'R is P’s grandfather' }],
        a: 'Grandfather.',
      },
    },
    decode: {
      why: 'The symbols are just short names for sentences. If you try to think with the symbols, you will mix up who is the father and who is the son. Turn each one into plain words first, and then it is an ordinary family question.',
      steps: [
        'Keep the order. “A × B” talks about A first.',
        'People who come in two sentences join the two parts of the tree.',
        'Answer in the direction that the question asks. “How is P related to R” is not “how is R related to P”.',
      ],
      words: [
        'Say the first pair in plain words.',
        'Say the second pair. Q is in both, so Q joins them.',
        'Draw it: P above Q, and Q above R. P is two lines above R, and P is a man.',
      ],
      more: {
        q: 'A $ B means A is B’s sister. A # B means A is B’s mother. In X $ Y # Z, how is X related to Z?',
        paper: [
          ['X $ Y → X is Y’s sister', 'The first pair.'],
          ['Y # Z → Y is Z’s mother', 'The second pair. Y joins the two.'],
          ['X is Z’s mother’s sister', 'Walk from Z up to Y and across to X.'],
          { ans: 'X is Z’s aunt' },
        ],
      },
      slip: 'Reading the symbol backwards. If A + B means “A is the son of B”, then B is the parent.',
      try: {
        q: 'A @ B means A is B’s wife. A % B means A is B’s son. In P % Q @ R, how is R related to P?',
        paper: [['P is Q’s son', 'The first pair.'], ['Q is R’s wife', 'So R is Q’s husband.'], { ans: 'R is P’s father' }],
        a: 'Father.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Draw it. When you look down the page, your right hand points to the left side of the page, which is West.',
    ],
    '1c': [
      'Draw each move with north up.',
      'East and West cancel each other.',
      'East and North are at right angles, so square and add. The root of 25 is 5.',
    ],
    '2c': [
      'Count from North, clockwise. East is a quarter turn.',
      'Add the turn. 225 is half way between South (180) and West (270).',
    ],
    '3p': [
      'C is the father of both, so he is on the line above them. A and B are on one line.',
      'A square is a man and a circle is a woman. We don’t know about B, so B is dotted.',
    ],
    '3c': [
      'P is Q’s mother, so she is above Q. R is her husband, so he is next to her. That makes him Q’s father.',
    ],
  },

  why: {
    'csat-2019-A-030': [
      'Draw it with P at the corner. Q is to the West and R is to the South. So there is a square corner at P, and the dotted line from Q to R is what we want.',
      'Square the two distances and add.',
      'Take the root. Shortcut: 60 and 80 are 20 × 3 and 20 × 4, so the answer is 20 × 5. Option (d).',
    ],
    'csat-2017-A-019': [
      'Turn the first symbol into words. P is a son, so P is a man.',
      'Turn the second symbol into words. R is a woman, and Q is her husband.',
      'Draw it. R is P’s parent and also Q’s wife. So Q, the man next to her, is P’s father: option (c).',
    ],
    'csat-2016-A-058': [
      'Draw each move with north up.',
      '12 km North and 15 km South. They cancel, and 3 km South is left.',
      '15 km East and 19 km West. They cancel, and 4 km West is left.',
      'The two totals are at right angles, so square and add. The root of 25 is 5: option (a).',
    ],
    'csat-2026-A-056': [
      'Draw each move. Facing East, right is South. Facing South, left is East. Facing East, left is North.',
      'Both moves to the East add up.',
      '3 km South and 3 km North cancel. So the person is 6 km straight East of the start.',
      'The question also asks where the person is facing. That is the direction of the last move, North: option (d).',
    ],
    'csat-2021-A-020': [
      'Draw it. The question asks for the angle of the dotted line.',
      '12 km North and 6 km South leave 6 km North.',
      '8 km East.',
      'If East and North were equal, the angle would be exactly 45°. Here she is more to the East than to the North, so the line is flatter, less than 45°. Option (b).',
    ],
    'csat-2021-A-018': [
      'Draw each move, asking which way she faces. Facing South, left is East. Facing East, left is North. Facing North, right is East. Facing East, right is South.',
      '40 km North, and 10 + 30 km South. They cancel completely, so the bank is level with the house.',
      'Both moves to the East add up. This is the straight distance: option (b).',
    ],
    'csat-2026-A-044': [
      'Only a woman is a mother. So S is a woman.',
      'A spouse is a husband or a wife. S is a woman, so R is her husband, a man.',
      'P has one son and one daughter, and they are Q and R. R is the son, so Q is the daughter.',
      'Draw it. Q is the sister of R, and R is S’s husband: option (d).',
    ],
    'csat-2024-A-057': [
      'Draw the first two moves. Facing West, left is South. So he is facing South when he makes the big turn.',
      'Give the direction its number. South is half way round from North.',
      'The turn is clockwise, so add.',
      'It is more than a full round, so take 360 away. 45° is half way between North and East: option (d). The 100 m don’t matter.',
    ],
    'csat-2016-A-049': [
      'Draw it: first up to the right, then up to the left. The dotted line from O to B is what we want.',
      'North-East leans 45° to the right of North, and North-West leans 45° to the left. Together they make 90°. So there is a square corner at A.',
      'Square and add. The root of 169 is 13: option (b). It is the 5-12-13 set.',
    ],
    'csat-2024-A-056': [
      'We don’t know the first direction, so try the options. The office must end up to the right and above the house.',
      'If he starts West, the left turns take him South and then East, and the office is below the house ✗. If he starts South, he goes East, then North for 300 m, then East, and the office is up and to the right ✓.',
      'Check for exactly North-East. The two moves to the East make 200 m.',
      '300 m North less the first 100 m South also makes 200 m. Equal totals mean exactly North-East: option (c).',
    ],
    'csat-2025-A-055': [
      'Draw it. P, Q and R are on one line, because they are brothers and sisters. S is their mother and T their father. P is a man, but nobody told us about Q and R. So they are dotted.',
      'S and T are the parents of the same children, so the question takes them as a couple ✓.',
      'Q may be a girl. “Definitely” fails.',
      'T is the father of all three ✓.',
      'S is the mother of all three ✓.',
      'R may be a boy. “Definitely” fails.',
      'P is a man, because he is called a brother. So he is S’s son ✓. Four are sure: option (c).',
    ],
  },
}
