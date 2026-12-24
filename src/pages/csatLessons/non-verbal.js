// Lesson: cubes, cuts and figures (non-verbal). Format: see ./index.js.
// Questions that need a picture are not on this page; the cube questions below are text-only.

export default {
  title: 'Cubes, cuts and figures',
  intro: 'Most non-verbal questions in CSAT are figure puzzles that you need to see. But a steady share are cube questions you can solve without a picture: painted cubes cut into small cubes, the fewest cuts, and colours on opposite faces. These follow a few short formulas. This lesson covers them; for figure questions, practise from the PYQ page.',

  basics: [
    {
      h: 'A painted cube cut into small cubes',
      text: [
        'Take a cube painted on all sides and cut it into n × n × n small cubes (n along each edge).',
        'Corners: always 8, with 3 painted faces.',
        'Along each of the 12 edges (not counting corners): n − 2 cubes with 2 painted faces. Total 12(n − 2).',
        'In the middle of each of the 6 faces: (n − 2)² cubes with 1 painted face. Total 6(n − 2)².',
        'Inside, not touching the outside: (n − 2)³ cubes with no paint.',
      ],
      table: [
        ['3 faces painted', '8'],
        ['2 faces painted', '12(n − 2)'],
        ['1 face painted', '6(n − 2)²'],
        ['0 faces painted', '(n − 2)³'],
      ],
      check: { q: 'A cube cut into 5 × 5 × 5. How many small cubes have no paint?', a: '(5 − 2)³ = 27.',
        paper: [
          'inside only → take off 2 from each side',
          '5 − 2 = 3',
          '3 × 3 × 3 = 27',
          { ans: '27' },
        ],
      },
    },
    {
      h: 'Why n − 2',
      text: [
        'Along an edge of 5 small cubes, the two end cubes are corners. That leaves 5 − 2 = 3 in between.',
        'The same idea works in each direction, which is why (n − 2) appears everywhere.',
        'Check: for n = 3, the totals are 8 + 12 + 6 + 1 = 27 ✓.',
      ],
      check: { q: 'For n = 4, add up all four groups.', a: '8 + 24 + 24 + 8 = 64 ✓.',
        paper: [
          { grid: [['faces painted', '3', '2', '1', '0'], ['n = 4', '8', '24', '24', '8']] },
          ['8 + 24 + 24 + 8 = 64', 'same as 4 × 4 × 4 ✓'],
          { ans: '64' },
        ],
      },
    },
    {
      h: 'The fewest cuts',
      text: [
        'To get a pieces along one direction you need a − 1 cuts.',
        'For a × b × c pieces: (a − 1) + (b − 1) + (c − 1) cuts.',
        'To use the fewest cuts, split the total into three numbers as equal as possible.',
        'Example: 27 pieces = 3 × 3 × 3: 2 + 2 + 2 = 6 cuts.',
      ],
      check: { q: 'Fewest cuts for 8 equal pieces?', a: '2 × 2 × 2: 1 + 1 + 1 = 3 cuts.',
        paper: [
          { draw: { w: 90, h: 85, lines: [[6, 28, 6, 80], [6, 28, 32, 6], [32, 28, 32, 80], [32, 28, 58, 6], [58, 28, 58, 80], [58, 28, 84, 6], [6, 28, 58, 28], [58, 28, 84, 6], [6, 54, 58, 54], [58, 54, 84, 32], [6, 80, 58, 80], [58, 80, 84, 58], [19, 17, 71, 17], [71, 17, 71, 69], [32, 6, 84, 6], [84, 6, 84, 58]] } },
          '8 = 2 × 2 × 2',
          '2 parts → 1 cut, in 3 directions',
          '1 + 1 + 1 = 3',
          { ans: '3 cuts' },
        ],
      },
    },
    {
      h: 'Opposite faces',
      text: [
        'A cube has 6 faces in 3 opposite pairs. Each face touches 4 others and is opposite 1.',
        'If you know the 4 faces next to a face, the remaining one is opposite.',
      ],
      check: { q: 'Face A touches B, C, D and E. What is opposite A?', a: 'The sixth face, F.',
        paper: [
          '6 faces: ~~A~~ ~~B~~ ~~C~~ ~~D~~ ~~E~~ F',
          'touching → can’t be opposite',
          { ans: 'F' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'For painted cubes: find n (small cubes along each edge).',
      'Use the four formulas: 8, 12(n − 2), 6(n − 2)², (n − 2)³.',
      'For cuts: split the number of pieces into three near-equal factors.',
      'For colours: list the 4 neighbours of a face; the sixth is opposite.',
    ],
    cues: [
      ['“painted … cut into small cubes”, “how many have 2 faces painted”', 'Painted-cube formulas', 'painted'],
      ['“least number of cuts”', 'Near-equal factors', 'cuts'],
      ['“which colour is opposite”', 'Four neighbours', 'opposite'],
      ['A cuboid (not a cube)', 'Formulas per edge', 'cuboid'],
      ['Mirror images of letters', 'Symmetric letters', 'mirror'],
    ],
  },

  tools: [
    {
      id: 'painted', name: 'Painted-cube formulas',
      when: 'A painted cube cut into n × n × n.',
      steps: ['Find n: the cube root of the number of small cubes, or big side ÷ small side.', 'Use the formula for the group asked.'],
      eg: 'A painted cube is cut into 6 × 6 × 6 small cubes. How many have 2 faces, 1 face and no face painted?',
      paper: [
        '6 − 2 = 4',
        ['2 faces: 12 × 4 = 48', '12 edges'],
        ['1 face: 6 × 4 × 4 = 96', '6 faces'],
        ['0 faces: 4 × 4 × 4 = 64', 'inside'],
        { ans: '48, 96 and 64' },
      ],
    },
    {
      id: 'cuts', name: 'Near-equal factors',
      when: 'Fewest cuts for a number of equal pieces.',
      steps: ['Write the number as a × b × c with the factors close together.', 'Cuts = a + b + c − 3.'],
      eg: 'What is the fewest number of cuts that gives 24 equal pieces?',
      paper: [
        { draw: { w: 142, h: 111, lines: [[6, 28, 6, 106], [6, 28, 32, 6], [32, 28, 32, 106], [32, 28, 58, 6], [58, 28, 58, 106], [58, 28, 84, 6], [84, 28, 84, 106], [84, 28, 110, 6], [110, 28, 110, 106], [110, 28, 136, 6], [6, 28, 110, 28], [110, 28, 136, 6], [6, 54, 110, 54], [110, 54, 136, 32], [6, 80, 110, 80], [110, 80, 136, 58], [6, 106, 110, 106], [110, 106, 136, 84], [19, 17, 123, 17], [123, 17, 123, 95], [32, 6, 136, 6], [136, 6, 136, 84]] } },
        ['24 = 2 × 3 × 4', 'closest three factors'],
        'cuts = parts − 1',
        '1 + 2 + 3 = 6',
        { ans: '6 cuts' },
      ],
    },
    {
      id: 'opposite', name: 'Four neighbours',
      when: 'Which face is opposite which.',
      steps: ['For one face, collect every face that is said to be next to it.', 'Once you have 4, the sixth is opposite.', 'Repeat for the next face.'],
      eg: 'A cube has colours V, I, B, G, Y and O. Y touches O, B, I and G. What is opposite Y?',
      paper: [
        '~~Y~~ ~~O~~ ~~B~~ ~~I~~ ~~G~~ V',
        { ans: 'V' },
      ],
    },
    {
      id: 'cuboid', name: 'Formulas per edge',
      when: 'A cuboid a × b × c.',
      steps: ['No paint: (a − 2)(b − 2)(c − 2).', 'Along an edge of length L: L − 2 cubes with two faces painted.', 'Each length appears on 4 edges.'],
      eg: 'A painted 4 × 3 × 2 block is cut into 1 cm cubes. How many have no paint?',
      paper: [
        { draw: { w: 142, h: 111, lines: [[6, 28, 6, 106], [6, 28, 32, 6], [32, 28, 32, 106], [32, 28, 58, 6], [58, 28, 58, 106], [58, 28, 84, 6], [84, 28, 84, 106], [84, 28, 110, 6], [110, 28, 110, 106], [110, 28, 136, 6], [6, 28, 110, 28], [110, 28, 136, 6], [6, 54, 110, 54], [110, 54, 136, 32], [6, 80, 110, 80], [110, 80, 136, 58], [6, 106, 110, 106], [110, 106, 136, 84], [19, 17, 123, 17], [123, 17, 123, 95], [32, 6, 136, 6], [136, 6, 136, 84]] } },
        ['(4 − 2) × (3 − 2) × (2 − 2) = 0', 'only 2 layers, so no inside'],
        { ans: '0' },
      ],
    },
    {
      id: 'mirror', name: 'Symmetric letters',
      when: 'Mirror images of letters.',
      steps: ['A letter looks the same in a side mirror if it is symmetric about an up-down line.', 'Capitals like that: A, H, I, M, O, T, U, V, W, X, Y.', 'Every other letter looks different.'],
      eg: 'Which of H, T, B, C and K look the same in a mirror?',
      paper: [
        { draw: { w: 220, h: 66, dash: [[22, 6, 22, 60], [66, 6, 66, 60], [110, 6, 110, 60], [154, 6, 154, 60], [198, 6, 198, 60]], text: [[22, 39, 'H'], [66, 39, 'T'], [110, 39, 'B'], [154, 39, 'C'], [198, 39, 'K']] } },
        ['left half = right half?', 'fold on the dotted line'],
        'H ✓  T ✓  B ✗  C ✗  K ✗',
        { ans: 'H and T' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2018-A-035', answer: 'a', level: 'Easy', tool: 'painted',
      notice: '3 cm cube into 1 cm cubes: n = 3. Two faces painted means edges.',
      paper: [
        { draw: { w: 129, h: 122, lines: [[6, 39, 6, 117], [6, 39, 45, 6], [32, 39, 32, 117], [32, 39, 71, 6], [58, 39, 58, 117], [58, 39, 97, 6], [84, 39, 84, 117], [84, 39, 123, 6], [6, 39, 84, 39], [84, 39, 123, 6], [6, 65, 84, 65], [84, 65, 123, 32], [6, 91, 84, 91], [84, 91, 123, 58], [6, 117, 84, 117], [84, 117, 123, 84], [19, 28, 97, 28], [97, 28, 97, 106], [32, 17, 110, 17], [110, 17, 110, 95], [45, 6, 123, 6], [123, 6, 123, 84]] } },
        '2 faces → on an edge, not at a corner',
        'one edge: 3 − 2 = 1',
        ['12 × 1 = 12', '12 edges'],
        { ans: '(a) 12' },
      ],
      steps: ['12(n − 2) = 12 × 1 = 12.'],
      check: 'Each of the 12 edges has one middle cube.',
    },
    {
      id: 'csat-2017-A-058', answer: 'a', level: 'Easy', tool: 'painted',
      notice: 'n = 4. No paint means the inside block.',
      paper: [
        { draw: { w: 168, h: 159, lines: [[6, 50, 6, 154], [6, 50, 58, 6], [32, 50, 32, 154], [32, 50, 84, 6], [58, 50, 58, 154], [58, 50, 110, 6], [84, 50, 84, 154], [84, 50, 136, 6], [110, 50, 110, 154], [110, 50, 162, 6], [6, 50, 110, 50], [110, 50, 162, 6], [6, 76, 110, 76], [110, 76, 162, 32], [6, 102, 110, 102], [110, 102, 162, 58], [6, 128, 110, 128], [110, 128, 162, 84], [6, 154, 110, 154], [110, 154, 162, 110], [19, 39, 123, 39], [123, 39, 123, 143], [32, 28, 136, 28], [136, 28, 136, 132], [45, 17, 149, 17], [149, 17, 149, 121], [58, 6, 162, 6], [162, 6, 162, 110]] } },
        'no paint → inside only',
        '4 − 2 = 2',
        '2 × 2 × 2 = 8',
        { ans: '(a) 8' },
      ],
      steps: ['(4 − 2)³ = 8.'],
      check: 'A 2 × 2 × 2 block sits inside.',
    },
    {
      id: 'csat-2023-A-018', answer: 'a', level: 'Easy', tool: 'painted',
      notice: '125 cubes: n = 5. “Surrounded on every side” means not on the outside.',
      paper: [
        '125 = 5 × 5 × 5',
        'surrounded → inside only',
        '5 − 2 = 3',
        '3 × 3 × 3 = 27',
        { ans: '(a) 27' },
      ],
      steps: ['(5 − 2)³ = 27.'],
      check: 'The same as “no paint” in a painted cube.',
    },
    {
      id: 'csat-2016-A-059', answer: 'b', level: 'Easy', tool: 'painted',
      notice: 'Side one-fourth: n = 4. One face painted means the middle of each face.',
      paper: [
        { draw: { w: 130, h: 130, lines: [[12, 12, 116, 12], [12, 38, 116, 38], [12, 64, 116, 64], [12, 90, 116, 90], [12, 116, 116, 116], [12, 12, 12, 116], [38, 12, 38, 116], [64, 12, 64, 116], [90, 12, 90, 116], [116, 12, 116, 116]], text: [[51, 57, '✓'], [77, 57, '✓'], [51, 83, '✓'], [77, 83, '✓']] } },
        ['one face: 2 × 2 = 4', 'middle ones only'],
        ['6 × 4 = 24', '6 faces'],
        { ans: '(b) 24' },
      ],
      steps: ['6(n − 2)² = 6 × 4 = 24.'],
      check: 'Different colours on the faces don’t change the count.',
    },
    {
      id: 'csat-2024-A-005', answer: 'b', level: 'Medium', tool: 'cuts',
      notice: '64 pieces with the fewest cuts: split into equal factors.',
      paper: [
        { draw: { w: 168, h: 159, lines: [[6, 50, 6, 154], [6, 50, 58, 6], [32, 50, 32, 154], [32, 50, 84, 6], [58, 50, 58, 154], [58, 50, 110, 6], [84, 50, 84, 154], [84, 50, 136, 6], [110, 50, 110, 154], [110, 50, 162, 6], [6, 50, 110, 50], [110, 50, 162, 6], [6, 76, 110, 76], [110, 76, 162, 32], [6, 102, 110, 102], [110, 102, 162, 58], [6, 128, 110, 128], [110, 128, 162, 84], [6, 154, 110, 154], [110, 154, 162, 110], [19, 39, 123, 39], [123, 39, 123, 143], [32, 28, 136, 28], [136, 28, 136, 132], [45, 17, 149, 17], [149, 17, 149, 121], [58, 6, 162, 6], [162, 6, 162, 110]] } },
        '64 = 4 × 4 × 4',
        '4 parts → 3 cuts',
        '3 + 3 + 3 = 9',
        { ans: '(b) 9' },
      ],
      steps: ['64 = 4 × 4 × 4.', 'Cuts = 3 + 3 + 3 = 9.'],
      check: '8 × 8 × 1 would need 7 + 7 + 0 = 14 cuts. Equal factors are better.',
    },
    {
      id: 'csat-2025-A-015', answer: 'c', level: 'Medium', tool: 'cuts',
      notice: '60 pieces, fewest cuts. Then count unpainted pieces of that cuboid shape.',
      paper: [
        ['60 = 3 × 4 × 5', 'closest three factors'],
        { draw: { w: 155, h: 127, lines: [[6, 34, 6, 122], [6, 34, 39, 6], [28, 34, 28, 122], [28, 34, 61, 6], [50, 34, 50, 122], [50, 34, 83, 6], [72, 34, 72, 122], [72, 34, 105, 6], [94, 34, 94, 122], [94, 34, 127, 6], [116, 34, 116, 122], [116, 34, 149, 6], [6, 34, 116, 34], [116, 34, 149, 6], [6, 56, 116, 56], [116, 56, 149, 28], [6, 78, 116, 78], [116, 78, 149, 50], [6, 100, 116, 100], [116, 100, 149, 72], [6, 122, 116, 122], [116, 122, 149, 94], [17, 24, 127, 24], [127, 24, 127, 112], [28, 15, 138, 15], [138, 15, 138, 103], [39, 6, 149, 6], [149, 6, 149, 94]] } },
        'I.  2 + 3 + 4 = 9 ✓',
        ['II.  1 × 2 × 3 = 6 ✓', 'take 2 off each side'],
        { ans: '(c) both' },
      ],
      steps: ['60 = 3 × 4 × 5 (closest factors). Cuts = 2 + 3 + 4 = 9. I is correct.', 'Unpainted: (3 − 2)(4 − 2)(5 − 2) = 1 × 2 × 3 = 6. II is correct.', 'Both.'],
      check: '60 = 2 × 5 × 6 needs 1 + 4 + 5 = 10 cuts, so 3 × 4 × 5 is better.',
    },
    {
      id: 'csat-2023-A-079', answer: 'a', level: 'Medium', tool: 'cuboid',
      notice: 'A 7 × 5 × 3 cuboid. No-paint is the inside block; the colour pair needs the right edge.',
      paper: [
        { draw: { w: 154, h: 88, lines: [[6, 38, 6, 82], [6, 38, 44, 6], [21, 38, 21, 82], [21, 38, 58, 6], [36, 38, 36, 82], [36, 38, 74, 6], [51, 38, 51, 82], [51, 38, 88, 6], [66, 38, 66, 82], [66, 38, 104, 6], [81, 38, 81, 82], [81, 38, 118, 6], [96, 38, 96, 82], [96, 38, 134, 6], [111, 38, 111, 82], [111, 38, 148, 6], [6, 38, 111, 38], [111, 38, 148, 6], [6, 52, 111, 52], [111, 52, 148, 21], [6, 68, 111, 68], [111, 68, 148, 36], [6, 82, 111, 82], [111, 82, 148, 51], [14, 31, 118, 31], [118, 31, 118, 76], [21, 25, 126, 25], [126, 25, 126, 70], [28, 19, 134, 19], [134, 19, 134, 64], [36, 12, 141, 12], [141, 12, 141, 57], [44, 6, 148, 6], [148, 6, 148, 51]] } },
        '1.  (7 − 2) × (5 − 2) × (3 − 2) = 15 ✓',
        '2.  blue 7 × 3 and green 5 × 3 meet on the 3 cm edges',
        ['one edge: 3 − 2 = 1', 'leave the corners'],
        ['4 × 1 = 4 ✗', 'not 6'],
        { ans: '(a) 1 only' },
      ],
      steps: ['No paint: (7 − 2)(5 − 2)(3 − 2) = 5 × 3 × 1 = 15. Statement 1 is correct.', 'Blue faces are 7 × 3, green faces 5 × 3. They meet along an edge of length 3.', 'Each such edge has 3 − 2 = 1 cube with blue and green. There are 4 such edges: 4 cubes, not 6. Statement 2 is wrong.', '1 only.'],
      check: 'Find which edge two colours share by the dimension they have in common.',
    },
    {
      id: 'csat-2015-A-054', answer: 'c', level: 'Hard', tool: 'opposite',
      notice: 'Collect the neighbours of each face until you have 4.',
      paper: [
        'Y touches: O, B, I, G → left: V',
        'B touches: Y, O, G, V → left: I',
        { grid: [['face', 'opposite'], ['Y', 'V'], ['B', 'I'], ['O', '((G))']] },
        { ans: '(c) G' },
      ],
      steps: ['Y is next to O, B (clue 1), I, G (clue 2). Four neighbours: Y is opposite V.', 'B is next to Y, O (1), G (3), V (4). Four: B is opposite I.', 'The last pair: O and G.'],
      check: 'Three pairs: Y–V, B–I, O–G.',
    },
    {
      id: 'csat-2021-A-017', answer: 'b', level: 'Hard', tool: 'mirror',
      notice: 'Mirror images of consonants. Count those that look the same, then subtract.',
      paper: [
        'consonants: 26 − 5 = 21',
        'same in a mirror: H M T V W X Y → 7',
        '21 − 7 = 14',
        { ans: '(b) 14' },
      ],
      steps: ['There are 21 consonants.', 'Symmetric capitals: A, H, I, M, O, T, U, V, W, X, Y. The consonants among them: H, M, T, V, W, X, Y = 7.', 'Look different: 21 − 7 = 14.'],
      check: 'Vowels A, I, O, U are symmetric too, but the question asks only about consonants.',
    },
  ],

  traps: [
    ['Forgetting −2', 'Corners are not counted in the edge or face groups.'],
    ['Unequal cuts', 'For the fewest cuts, keep the three factors close.'],
    ['Wrong edge in a cuboid', 'Two colours meet along the dimension their faces share.'],
    ['Skipping figure questions completely', 'Figure questions are a real share of this type. Practise them on the PYQ page.'],
  ],
  speed: 'Cube questions should take 30 to 45 seconds with the formulas. Figure questions vary; give them a minute, then move on.',
}
