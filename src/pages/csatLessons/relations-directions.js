// Lesson: blood relations and directions. Format: see ./index.js.

export default {
  title: 'Blood relations and directions',
  intro: 'Two small topics that need the same habit: draw it. For directions, draw each step on a rough grid and use Pythagoras for the distance. For family questions, draw a family tree with the gender of each person. Most mistakes come from doing it in your head.',

  basics: [
    {
      h: 'The compass and turns',
      text: [
        'North is up, East right, South down, West left. NE is between North and East.',
        'Turning right means clockwise: North → East → South → West → North.',
        'Turning left means anticlockwise: North → West → South → East → North.',
        'Example: you face East and turn left. You now face North.',
      ],
      check: { q: 'You face South and turn right. Which way do you face?', a: 'West. (Clockwise from South is West.)',
        paper: [
          { path: [['S', 5, 'facing'], ['W', 5, 'right turn']], start: '', end: '' },
          { ans: 'West' },
        ],
      },
    },
    {
      h: 'Distance: add up each direction, then Pythagoras',
      text: [
        'Keep two totals: how far East (minus West), and how far North (minus South).',
        'Straight-line distance = √(east² + north²).',
        'Learn the common triples: 3-4-5, 6-8-10, 5-12-13, 8-15-17, 7-24-25.',
        'Example: 12 km North, then 6 km South, then 8 km East. North total 6, East total 8. Distance √(36 + 64) = 10 km.',
      ],
      check: { q: '5 km East, 3 km North, 1 km West. Distance from start?', a: 'East 4, North 3: 5 km.',
        paper: [
          { path: [['E', 5, '5'], ['N', 3, '3'], ['W', 1, '1']], join: '5 km' },
          'East: 5 − 1 = 4',
          '4² + 3² = 25',
          { ans: '5 km' },
        ],
      },
    },
    {
      h: 'Degree turns',
      text: [
        'Give each direction an angle, clockwise from North: N 0°, NE 45°, E 90°, SE 135°, S 180°, SW 225°, W 270°, NW 315°.',
        'A clockwise turn adds degrees; anticlockwise subtracts. Take away 360 if you go past it.',
      ],
      check: { q: 'You face East and turn 135° clockwise. Which way now?', a: '90 + 135 = 225°: South-West.',
        paper: [
          ['East = 90°', 'clockwise → add'],
          '90 + 135 = 225',
          { ans: '225° = South-West' },
        ],
      },
    },
    {
      h: 'Family trees',
      text: [
        'Draw generations as rows: grandparents on top, then parents, then children.',
        'Mark gender: a square for male, a circle for female. If a gender isn’t given, draw the circle dotted.',
        'Married couples: join with a double line. Siblings: join with a line above them.',
        'Example: “A is B’s brother, C is A’s father.” C on top, A and B below. C is B’s father too; A is male; B’s gender is unknown.',
      ],
      paper: [
        { tree: { nodes: { C: [0.5, 0, 'm'], A: [0, 1, 'm'], B: [1, 1, '?'] }, kids: [['C', ['A', 'B']]] } },
        ['□ = male, ○ = female', 'dotted = not told'],
      ],
      check: { q: '“P is Q’s mother. R is P’s husband.” How is R related to Q?', a: 'R is Q’s father.',
        paper: [
          { tree: { nodes: { R: [0, 0, 'm'], P: [1, 0, 'f'], Q: [0.5, 1, '?'] }, couples: [['R', 'P']], kids: [['R', ['Q']]] } },
          { ans: 'R is Q’s father' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Directions: draw a small grid, mark the start with a dot, draw each move as an arrow.',
      'Keep the east total and north total as you go.',
      'Family: draw the tree, with genders, as you read each clue.',
      'Check the answer with the last clue.',
    ],
    cues: [
      ['“walks 10 km North, turns left …”', 'East and north totals', 'totals'],
      ['“turns 135° clockwise”', 'Degree turns', 'degrees'],
      ['“which direction did he start in?”', 'Work backwards', 'backwards'],
      ['Distance between two towns at right angles', 'Pythagoras triples', 'triples'],
      ['“A is the brother of B …”', 'Family tree with genders', 'tree'],
      ['“A + B means A is the son of B”', 'Decode, then draw', 'decode'],
    ],
  },

  tools: [
    {
      id: 'totals', name: 'East and north totals',
      when: 'A path with turns and distances.',
      steps: ['Write the direction of each move (turn by turn).', 'Add the moves: East positive, West negative; North positive, South negative.', 'Distance = √(east² + north²). Direction comes from the signs.'],
      eg: 'Walk 8 km North, 3 km East, then 4 km South. How far are you from the start?',
      paper: [
        { path: [['N', 8, '8'], ['E', 3, '3'], ['S', 4, '4']], join: '5 km' },
        'North: 8 − 4 = 4',
        'East: 3',
        '4² + 3² = 25',
        { ans: '5 km' },
      ],
    },
    {
      id: 'degrees', name: 'Degree turns',
      when: 'Turns given in degrees.',
      steps: ['Write the facing as an angle (N 0°, E 90°, S 180°, W 270°).', 'Add clockwise turns, subtract anticlockwise.', 'Convert back: 45° NE, 135° SE, 225° SW, 315° NW.'],
      eg: 'You face West and turn 90° anticlockwise. Which way do you face?',
      paper: [
        ['West = 270°', 'anticlockwise → subtract'],
        '270 − 90 = 180',
        { ans: '180° = South' },
      ],
    },
    {
      id: 'backwards', name: 'Work backwards (or try each option)',
      when: 'The start direction is asked.',
      steps: ['Assume a start direction (from the options).', 'Follow the path and see where you end.', 'Keep the option that gives the stated end.'],
      eg: 'Ravi walks 5 km, turns right, walks 5 km, and is now North-East of the start. Did he start North or East?',
      paper: [
        { row: [
          ['Start North:', { path: [['N', 5, '5'], ['E', 5, '5']] }, 'NE ✓'],
          ['Start East:', { path: [['E', 5, '5'], ['S', 5, '5']] }, 'SE ✗'],
        ] },
        { ans: 'North' },
      ],
    },
    {
      id: 'triples', name: 'Pythagoras triples',
      when: 'Two moves at right angles.',
      steps: ['Spot the triple: 3-4-5, 5-12-13, 8-15-17, and their multiples.', 'No triple? Use √(a² + b²).'],
      eg: 'A is 9 km North of O. B is 12 km East of O. How far apart are A and B?',
      paper: [
        { path: [['S', 9, '9'], ['E', 12, '12']], start: 'A', via: ['O'], end: 'B', join: '15 km' },
        '9² + 12² = 81 + 144 = 225',
        ['√225 = 15', '3-4-5, times 3'],
        { ans: '15 km' },
      ],
    },
    {
      id: 'tree', name: 'Family tree with genders',
      when: 'Blood-relation questions.',
      steps: ['Place each person on a row by generation.', 'Mark each gender as soon as a clue tells you (“brother”, “mother”, “wife”).', 'Read the asked relation from the tree; if a gender is still unknown, the answer may be uncertain.'],
      eg: 'A is B’s brother. C is A’s father. D is C’s wife. How is D related to B?',
      paper: [
        { tree: { nodes: { C: [0, 0, 'm'], D: [1, 0, 'f'], A: [0, 1, 'm'], B: [1, 1, '?'] }, couples: [['C', 'D']], kids: [['C', ['A', 'B']]] } },
        ['□ = male, ○ = female', 'dotted = not told'],
        { ans: 'D is B’s mother' },
      ],
    },
    {
      id: 'decode', name: 'Decode, then draw',
      when: 'Relations hidden in symbols.',
      steps: ['Rewrite each symbol as a sentence.', 'Draw the tree from the sentences.', 'Read the relation.'],
      eg: 'A × B means A is B’s father. In P × Q × R, how is P related to R?',
      paper: [
        'P × Q → P is Q’s father',
        'Q × R → Q is R’s father',
        { tree: { nodes: { P: [0, 0, 'm'], Q: [0, 1, 'm'], R: [0, 2, '?'] }, kids: [['P', ['Q']], ['Q', ['R']]] } },
        { ans: 'P is R’s grandfather' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2019-A-030', answer: 'd', level: 'Easy', tool: 'triples',
      notice: 'One town to the west, one to the south: a right angle at P.',
      paper: [
        { path: [['E', 60, '60 km'], ['S', 80, '80 km']], start: 'Q', via: ['P'], end: 'R', join: '100 km' },
        '60² + 80² = 3600 + 6400 = 10000',
        ['√10000 = 100', '3-4-5, times 20'],
        { ans: '(d) 100 km' },
      ],
      steps: ['Q is 60 km west, R 80 km south.', '60-80-100 is the 3-4-5 triple × 20.', 'Q to R: 100 km.'],
      check: '√(3,600 + 6,400) = √10,000 = 100 ✓.',
    },
    {
      id: 'csat-2017-A-019', answer: 'c', level: 'Easy', tool: 'decode',
      notice: 'Symbols for relations. Read P + R − Q in two pieces.',
      paper: [
        'P + R → P is the son of R',
        'R − Q → R is the wife of Q',
        { tree: { nodes: { Q: [0, 0, 'm'], R: [1, 0, 'f'], P: [0.5, 1, 'm'] }, couples: [['Q', 'R']], kids: [['Q', ['P']]] } },
        { ans: '(c) Q is the father of P' },
      ],
      steps: ['P + R: P is the son of R.', 'R − Q: R is the wife of Q.', 'So R is P’s mother and Q is R’s husband: Q is P’s father.'],
      check: 'Q is male (husband). So “father”, not “mother”.',
    },
    {
      id: 'csat-2016-A-058', answer: 'a', level: 'Easy', tool: 'totals',
      notice: 'Four straight moves. Add east-west and north-south separately.',
      paper: [
        { path: [['N', 12, '12'], ['E', 15, '15'], ['W', 19, '19'], ['S', 15, '15']], join: '5 km', joinOff: [34, 26] },
        ['N-S:  15 − 12 = 3', '3 km South'],
        ['E-W:  19 − 15 = 4', '4 km West'],
        '3² + 4² = 9 + 16 = 25',
        { ans: '(a) √25 = 5 km' },
      ],
      steps: ['North 12, South 15: net 3 South.', 'East 15, West 19: net 4 West.', 'Distance: 3-4-5, so 5 km.'],
      check: 'Adding all distances (61) is a trap option.',
    },
    {
      id: 'csat-2026-A-056', answer: 'd', level: 'Medium', tool: 'totals',
      notice: 'Turns while moving. Write each new direction, then add.',
      paper: [
        { path: [['E', 4, '4'], ['S', 3, '3'], ['E', 2, '2'], ['N', 3, '3']], join: '6 km' },
        'East: 4 + 2 = 6',
        'N-S:  3 − 3 = 0',
        ['last arrow points up', 'so facing North'],
        { ans: '(d) 6 km, North' },
      ],
      steps: ['East 4. Right turn: South 3. Left turn: East 2. Left turn: North 3.', 'East total 6; North total −3 + 3 = 0.', 'Distance 6 km. Last move was North, so he faces North.'],
      check: 'The facing direction is the direction of the last move, not the direction from the start.',
    },
    {
      id: 'csat-2021-A-020', answer: 'b', level: 'Medium', tool: 'totals',
      notice: 'The answer is an angle. Compare the north and east totals.',
      paper: [
        { path: [['N', 12, '12'], ['S', 6, '6'], ['E', 8, '8']], join: '?°' },
        'North: 12 − 6 = 6',
        'East: 8',
        ['6 < 8', 'more East than North → below 45°'],
        { ans: '(b) under 45°, N of E' },
      ],
      steps: ['North 12, South 6: net 6 North. East 8.', 'She is north of east. 6 is less than 8, so the angle from East is less than 45°.', 'An angle less than 45° North of East.'],
      check: 'At exactly 45°, north and east totals would be equal.',
    },
    {
      id: 'csat-2021-A-018', answer: 'b', level: 'Medium', tool: 'totals',
      notice: 'Five moves with turns. Write each direction carefully.',
      paper: [
        { path: [['S', 10, '10'], ['E', 20, '20'], ['N', 40, '40'], ['E', 5, '5'], ['S', 30, '30']], start: 'House', end: 'Bank', join: '25 km' },
        ['N-S:  40 − 10 − 30 = 0', 'same level as the house'],
        'East: 20 + 5 = 25',
        { ans: '(b) 25 km' },
      ],
      steps: ['South 10. Left of South is East: East 20. Left of East is North: North 40.', 'Right of North is East: East 5. Right of East is South: South 30.', 'East total 25; North total −10 + 40 − 30 = 0.', 'The bank is 25 km away.'],
      check: 'Facing South, your left is East (picture yourself facing down the page).',
    },
    {
      id: 'csat-2026-A-044', answer: 'd', level: 'Medium', tool: 'tree',
      notice: 'P has one son and one daughter: Q and R. Use the marriage clue to find genders.',
      paper: [
        'S is a mother → S is F',
        'R is S’s spouse → R is M',
        ['P has 1 son + 1 daughter → Q is F', 'R is the son'],
        { tree: { nodes: { P: [1.5, 0, '?'], S: [0, 1, 'f'], R: [1, 1, 'm'], Q: [2, 1, 'f'], T: [0.5, 2, '?'] }, couples: [['S', 'R']], kids: [['P', ['R', 'Q']], ['S', ['T']]] } },
        { ans: '(d) sister of S’s husband' },
      ],
      steps: ['S is T’s mother, so S is female.', 'S is R’s spouse, so R is male: R is P’s son.', 'Q is then P’s daughter: R’s sister.', 'So Q is the sister of S’s husband (R).'],
      check: 'Q is S’s sister-in-law, which is what option (d) describes.',
    },
    {
      id: 'csat-2024-A-057', answer: 'd', level: 'Medium', tool: 'degrees',
      notice: 'A turn in degrees. Convert the facing direction to an angle.',
      paper: [
        { path: [['W', 100, '100 m'], ['S', 100, '100 m'], ['NE', 60, 'now']], end: '' },
        ['facing South = 180°', 'clockwise from North'],
        '180 + 225 = 405',
        '405 − 360 = 45',
        { ans: '(d) 45° = North-East' },
      ],
      steps: ['Westward, then left: now facing South (180°).', '225° clockwise: 180 + 225 = 405 → 405 − 360 = 45°.', '45° is North-East.'],
      check: 'Distances don’t matter here, only the final facing.',
    },
    {
      id: 'csat-2016-A-049', answer: 'b', level: 'Hard', tool: 'triples',
      notice: 'NE then NW: these two directions are at right angles.',
      paper: [
        { path: [['NE', 5, '5'], ['NW', 12, '12']], start: 'O', via: ['A'], end: 'B', join: '13 km' },
        ['NE and NW → 90° at A', '45° + 45°'],
        '5² + 12² = 25 + 144 = 169',
        { ans: '(b) √169 = 13 km' },
      ],
      steps: ['North-East and North-West differ by 90°.', 'So OA (5) and AB (12) are the two short sides of a right triangle.', 'OB = 13 km (5-12-13).'],
      check: 'You don’t need coordinates: just the right angle.',
    },
    {
      id: 'csat-2024-A-056', answer: 'c', level: 'Hard', tool: 'backwards',
      notice: 'The start direction is asked. Try each option and see where the office ends up.',
      paper: [
        ['office must be up and to the right (NE)', 'try the options'],
        { row: [
          ['Start West:', { path: [['W', 100, '100'], ['S', 100, '100'], ['E', 300, '300'], ['S', 100, '100']], start: 'House', end: 'Office' }, 'office is SE ✗'],
          ['Start South:', { path: [['S', 100, '100'], ['E', 100, '100'], ['N', 300, '300'], ['E', 100, '100']], start: 'House', end: 'Office' }, 'office is NE ✓'],
        ] },
        'East: 100 + 100 = 200',
        ['North: 300 − 100 = 200', 'equal → exactly NE'],
        { ans: '(c) South' },
      ],
      steps: ['Try South: South 100. Left of South is East: East 100. Left of East is North: North 300. Right of North is East: East 100.', 'Totals: East 200, North 200. The office is North-East ✓.', 'Try West: West 100, South 100, East 300, South 100: East 200, South 200, which is South-East. ✗', 'So he started South.'],
      check: 'Equal east and north totals mean exactly North-East.',
    },
    {
      id: 'csat-2025-A-055', answer: 'c', level: 'Hard', tool: 'tree',
      notice: 'Mark what is certain and what depends on an unknown gender.',
      paper: [
        { tree: { nodes: { T: [0.5, 0, 'm'], S: [1.5, 0, 'f'], P: [0, 1, 'm'], Q: [1, 1, '?'], R: [2, 1, '?'] }, couples: [['T', 'S']], kids: [['T', ['P', 'Q', 'R']]] } },
        'I.  S and T a couple ✓',
        ['II.  Q is T’s son ✗', 'Q may be a girl'],
        'III.  T is Q’s father ✓',
        'IV.  S is P’s mother ✓',
        ['V.  R is T’s daughter ✗', 'R may be a boy'],
        'VI.  P is S’s son ✓',
        { ans: '(c) only four' },
      ],
      steps: ['P, Q, R are siblings. S is their mother, T their father. So I (S and T a couple), III (T is Q’s father), IV (S is P’s mother) and VI (P is S’s son) are true.', 'Q’s and R’s genders are not given. II (Q is T’s son) and V (R is T’s daughter) are not certain.', 'Four statements are definitely true.'],
      check: '“Definitely true” rules out anything that depends on a missing gender.',
    },
  ],

  traps: [
    ['Left and right when facing South', 'Facing South, your left is East and your right is West. Draw it.'],
    ['Adding all distances', 'The straight-line distance uses net totals, not the sum of all moves.'],
    ['Facing vs position', '“Which way is he facing?” is the last move’s direction, not his direction from the start.'],
    ['Assuming gender from a name', 'Use only clues like brother, mother, wife. If none, it is unknown.'],
  ],
  speed: 'Most of these take 30 to 60 seconds with a quick sketch. Draw every time; doing turns in your head is where marks are lost.',
}
