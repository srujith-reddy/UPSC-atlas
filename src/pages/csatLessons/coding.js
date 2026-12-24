// Lesson: coding and decoding. Format: see ./index.js.

export default {
  title: 'Coding and decoding',
  intro: 'A word is turned into a code by some rule: letters shifted along the alphabet, letters swapped with digits, words reversed, or letters replaced by their positions. Your job is to find the rule from the example and apply it. Knowing the alphabet positions by heart makes this fast.',

  basics: [
    {
      h: 'Letter positions: learn them',
      text: [
        'A = 1, B = 2, … Z = 26. Memory aids: E = 5, J = 10, O = 15, T = 20, Y = 25 (“EJOTY”).',
        'From the other end: A is 26th from Z’s side. A letter’s reverse position = 27 − its position. L (12) ↔ O (15).',
      ],
      table: [
        ['E J O T Y', '5 10 15 20 25'],
        ['Reverse pairs', 'A–Z, B–Y, C–X, D–W, E–V, F–U, G–T, H–S, I–R, J–Q, K–P, L–O, M–N'],
      ],
      check: { q: 'What is the position of R? What letter is its reverse?', a: 'R = 18 (T = 20, back 2). Reverse: 27 − 18 = 9 = I.',
        paper: [
          'T = 20 → S 19 → R 18',
          '27 − 18 = 9 → I',
          { ans: 'R = 18, reverse = I' },
        ],
      },
    },
    {
      h: 'Shifting letters',
      text: [
        'A shift moves each letter forward or back. CAT +1 = DBU. CAT −1 = BZS (A goes back to Z).',
        'The shift can be the same for every letter (+3), grow (+1, +2, +3 …), or alternate (−1, +1, −1 …).',
        'To find it, compare each letter of the word with its code: Z → C is +3, E → H is +3.',
      ],
      check: { q: 'If DOG is coded EPH, how is CAT coded?', a: 'Each letter +1: DBU.',
        paper: [
          { grid: [['D', 'O', 'G'], ['E', 'P', 'H'], ['+1', '+1', '+1']] },
          'C→D  A→B  T→U',
          { ans: 'DBU' },
        ],
      },
    },
    {
      h: 'Letters to digits, and common words',
      text: [
        'Sometimes each letter gets a fixed digit. RAMON = 12345 means R=1, A=2, M=3, O=4, N=5. Read the digit for each letter.',
        'For sentence codes (“256” means “red colour chalk”), find the word two codes share: the shared digit stands for that word.',
      ],
      check: { q: '“43” means “good boy”, “35” means “boy runs”. What is “boy”?', a: '3, the digit both share.',
        paper: [
          '4 ((3)) = good ((boy))',
          '((3)) 5 = ((boy)) runs',
          { ans: 'boy = 3' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Line up the word and its code letter by letter.',
      'Check the simplest rules first: same shift? reverse? digits for letters?',
      'If the code is longer or shorter than the word, think of rearranging (reverse, add a letter) or of numbers (sum, product of positions).',
      'Apply the rule to the new word, and test it on the options; often only one option fits the first two letters.',
    ],
    cues: [
      ['Code has the same length; letters are near the original', 'Shift pattern', 'shift'],
      ['Each letter replaced by a digit', 'Letter-digit table', 'table'],
      ['Several codes for sentences', 'Common words', 'common'],
      ['The code is a number (24, 1680, 4200)', 'Positions: add or multiply', 'positions'],
      ['Letters reversed or moved around (SYSTEM → SYSMET)', 'Rearrangement', 'rearrange'],
      ['“+ means −, × means ÷”', 'Replace the signs, then BODMAS', 'signs'],
    ],
  },

  tools: [
    {
      id: 'shift', name: 'Shift pattern',
      when: 'Code letters are close to the word’s letters.',
      steps: ['Find each letter’s change: −1, +2, …', 'See the pattern: constant, growing, or alternating.', 'Apply it to the new word. Wrap around: after Z comes A.'],
      eg: 'BOOK is written as CQRO. How is DESK written?',
      paper: [
        { row: [
          [
            { grid: [['B', 'O', 'O', 'K'], ['C', 'Q', 'R', 'O'], ['+1', '+2', '+3', '+4']] },
          ],
          [
            { grid: [['D', 'E', 'S', 'K'], ['+1', '+2', '+3', '+4'], ['E', 'G', 'V', 'O']] },
          ],
        ] },
        { ans: 'EGVO' },
      ],
    },
    {
      id: 'table', name: 'Letter-digit table',
      when: 'A letter maps to a digit.',
      steps: ['Write the table from the examples.', 'Read off the new word’s letters.'],
      eg: 'CAT is 123 and TOP is 345. How is PACT written?',
      paper: [
        { grid: [['C', 'A', 'T', 'O', 'P'], ['1', '2', '3', '4', '5']] },
        'P5  A2  C1  T3',
        { ans: '5213' },
      ],
    },
    {
      id: 'common', name: 'Common words',
      when: 'Coded sentences.',
      steps: ['Find two sentences sharing words.', 'Their shared code digits stand for the shared words.', 'Remove known words to isolate the one you need.'],
      eg: '“256” means “red colour chalk” and “254” means “white colour chalk”. Which digit is “white”?',
      paper: [
        '~~2~~ ~~5~~ 6 = red ~~colour~~ ~~chalk~~',
        '~~2~~ ~~5~~ 4 = white ~~colour~~ ~~chalk~~',
        { ans: 'white = 4' },
      ],
    },
    {
      id: 'positions', name: 'Positions: add or multiply',
      when: 'The code is a single number.',
      steps: ['Write each letter’s position.', 'Try sum, then product.', 'Check on both examples before applying.'],
      eg: 'ABC is 6 and BCD is 24. How is CDE written?',
      paper: [
        'A = 1, B = 2, C = 3',
        '1 + 2 + 3 = 6',
        ['1 × 2 × 3 = 6', 'both fit, so test BCD'],
        '2 + 3 + 4 = 9 ✗',
        '2 × 3 × 4 = 24 ✓',
        'CDE: 3 × 4 × 5 = 60',
        { ans: '60' },
      ],
    },
    {
      id: 'rearrange', name: 'Rearrangement',
      when: 'Same letters, different order (or with an extra letter).',
      steps: ['Look for reversal (TOP → POT), or halves swapped, or reversal of one part.', 'Check for added letters at the start or end.'],
      eg: 'POT is written as ATOP. What was done to the letters?',
      paper: [
        ['POT → TOP', 'read backwards'],
        ['TOP → __A__TOP', 'A put in front'],
        { ans: 'reverse, then add A' },
      ],
    },
    {
      id: 'signs', name: 'Replace the signs',
      when: 'Operations are swapped.',
      steps: ['Rewrite the whole expression with real signs first, all at once.', 'Then follow BODMAS: × and ÷ before + and −.'],
      eg: 'If + means × and × means +, what is 2 + 3 × 4?',
      paper: [
        '2 __+__ 3 __×__ 4',
        ['2 __×__ 3 __+__ 4', 'change both signs first'],
        '2 × 3 + 4 = 10',
        { ans: '10' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2018-A-022', answer: 'b', level: 'Easy', tool: 'table',
      notice: 'Each letter has a digit. Make the table from RAMON and DINESH.',
      paper: [
        { grid: [['R', 'A', 'M', 'O', 'N'], ['1', '2', '3', '4', '5']] },
        'DINESH = 675849 → H = 9',
        { grid: [['H', 'A', 'M', 'A', 'M'], ['9', '2', '3', '2', '3']] },
        { ans: '(b) 92323' },
      ],
      steps: ['RAMON = 12345: R1 A2 M3 O4 N5.', 'DINESH = 675849: the last letter, H, is 9.', 'HAMAM: H9 A2 M3 A2 M3 = 92323.'],
      check: 'Only H, A, M are needed. Don’t decode letters you don’t use.',
    },
    {
      id: 'csat-2017-A-060', answer: 'b', level: 'Easy', tool: 'common',
      notice: 'Two sentences share “colour chalk”. Compare their codes.',
      paper: [
        '~~2~~ ~~5~~ 6 = red ~~colour~~ ~~chalk~~',
        '~~2~~ ~~5~~ 4 = white ~~colour~~ ~~chalk~~',
        '4 is left with white',
        { ans: '(b) 4' },
      ],
      steps: ['“256” red colour chalk; “254” white colour chalk.', 'Shared: 2 and 5 = colour and chalk.', 'So 6 = red and 4 = white.'],
      check: 'The third sentence (“589”) isn’t needed.',
    },
    {
      id: 'csat-2018-A-021', answer: 'a', level: 'Easy', tool: 'shift',
      notice: 'MUMBAI → LSJXVC: compare letter by letter.',
      paper: [
        { grid: [['M', 'U', 'M', 'B', 'A', 'I'], ['L', 'S', 'J', 'X', 'V', 'C'], ['−1', '−2', '−3', '−4', '−5', '−6'], ['D', 'E', 'L', 'H', 'I'], ['−1', '−2', '−3', '−4', '−5'], ['C', 'C', 'I', 'D', 'D']] },
        { ans: '(a) CCIDD' },
      ],
      steps: ['M→L −1, U→S −2, M→J −3, B→X −4, A→V −5, I→C −6. Shifts grow by 1.', 'DELHI: D−1 = C, E−2 = C, L−3 = I, H−4 = D, I−5 = D.', 'CCIDD.'],
      check: 'Backwards past A wraps to Z: B − 4 → X.',
    },
    {
      id: 'csat-2023-A-037', answer: 'd', level: 'Medium', tool: 'shift',
      notice: 'ZERO → CHUR. Find the shift.',
      paper: [
        { grid: [['Z', 'E', 'R', 'O'], ['C', 'H', 'U', 'R'], ['+3', '+3', '+3', '+3']] },
        ['Z → A → B → C', 'goes round'],
        { row: [
          [
            { grid: [['P', 'L', 'A', 'Y', 'E', 'R'], ['S', 'O', 'D', 'B', 'H', 'U']] },
          ],
        ] },
        { ans: '(d) SODBHU' },
      ],
      steps: ['Z→C (+3, wrapping), E→H +3, R→U +3, O→R +3. Every letter +3.', 'PLAYER +3: P→S, L→O, A→D, Y→B, E→H, R→U.', 'SODBHU.'],
      check: 'Options differ only in the last two letters. Check E and R carefully.',
    },
    {
      id: 'csat-2021-A-056', answer: 'b', level: 'Medium', tool: 'shift',
      notice: 'MATHEMATICS → LBSIDNZUHDR. The shift changes sign every letter.',
      paper: [
        { grid: [['M', 'A', 'T', 'H', 'E', 'M'], ['L', 'B', 'S', 'I', 'D', 'N'], ['−1', '+1', '−1', '+1', '−1', '+1']] },
        { row: [
          [
            { grid: [['C', 'H', 'E', 'M', 'I', 'S', 'T', 'R', 'Y'], ['−', '+', '−', '+', '−', '+', '−', '+', '−'], ['B', 'I', 'D', 'N', 'H', 'T', 'S', 'S', 'X']] },
          ],
        ] },
        { ans: '(b) BIDNHTSSX' },
      ],
      steps: ['M→L −1, A→B +1, T→S −1, H→I +1: alternating −1, +1.', 'CHEMISTRY: C−1 = B, H+1 = I, E−1 = D, M+1 = N, I−1 = H, S+1 = T, T−1 = S, R+1 = S, Y−1 = X.', 'BIDNHTSSX.'],
      check: 'Option (c) differs only in the 4th letter (L vs N). M + 1 = N.',
    },
    {
      id: 'csat-2022-A-016', answer: 'd', level: 'Medium', tool: 'shift',
      notice: 'Reversed alphabet: each letter becomes its mirror (A↔Z, B↔Y …). Use 27 − position.',
      paper: [
        'new number = 27 − old number',
        { grid: [['', 'L', 'U', 'C', 'K', 'N', 'O', 'W'], ['old', '12', '21', '3', '11', '14', '15', '23'], ['new', '15', '6', '24', '16', '13', '12', '4'], ['', 'O', 'F', 'X', 'P', 'M', 'L', 'D']] },
        { ans: '(d) OFXPMLD' },
      ],
      steps: ['L (12) → 15 = O. U (21) → 6 = F. C (3) → 24 = X. K (11) → 16 = P.', 'N (14) → 13 = M. O (15) → 12 = L. W (23) → 4 = D.', 'OFXPMLD.'],
      check: 'The pairs table (L–O, F–U, C–X, K–P, M–N, D–W) gives this without counting.',
    },
    {
      id: 'csat-2024-A-077', answer: 'a', level: 'Medium', tool: 'positions',
      notice: 'Letters coded as numbers. ABCD = 24 = 1 × 2 × 3 × 4: a product of positions.',
      paper: [
        'A B C D = 1, 2, 3, 4',
        '1 × 2 × 3 × 4 = 24 ✓',
        '5 × 6 × 7 × 8 = 1680 ✓',
        'I J K L = 9, 10, 11, 12',
        '9 × 10 × 11 × 12 = 11880',
        { ans: '(a) 11880' },
      ],
      steps: ['Check EFGH: 5 × 6 × 7 × 8 = 1,680 ✓.', 'IJKL: 9 × 10 × 11 × 12 = 11,880.'],
      check: 'Sum would give ABCD = 10, not 24. So it is the product.',
    },
    {
      id: 'csat-2025-A-056', answer: 'a', level: 'Hard', tool: 'positions',
      notice: 'Each longer word’s code is the previous code times something. Look at positions.',
      paper: [
        'N 14, O 15, T 20, E 5, S 19',
        '14 × 15 = 210 ✓',
        '210 × 20 = 4200 ✓',
        '4200 × 5 = 21000 ✓',
        '21000 × 19 = 399000',
        { ans: '(a) 399000' },
      ],
      steps: ['N = 14, O = 15: 14 × 15 = 210 ✓.', 'NOT: 210 × T (20) = 4,200 ✓. NOTE: 4,200 × E (5) = 21,000 ✓.', 'NOTES: 21,000 × S (19) = 3,99,000.'],
      check: 'S = 19 (T = 20, one back).',
    },
    {
      id: 'csat-2024-A-075', answer: 'd', level: 'Hard', tool: 'signs',
      notice: 'Swapped signs. Rewrite the whole thing first, then use BODMAS.',
      paper: [
        { grid: [['− × ÷ → becomes → − × ÷ +']] },
        '10 + 30 − 100 × 50 ÷ 25 →',
        ['10 − 30 × 100 ÷ 50 + 25', '= 10 − 60 + 25'],
        '10 − 60 + 25 = −25',
        { ans: '(d) −25' },
      ],
      steps: ['+ → −, − → ×, × → ÷, ÷ → +.', '10 + 30 − 100 × 50 ÷ 25 becomes 10 − 30 × 100 ÷ 50 + 25.', '30 × 100 ÷ 50 = 60.', '10 − 60 + 25 = −25.'],
      check: 'Changing signs one at a time as you calculate leads to mistakes. Rewrite once.',
    },
    {
      id: 'csat-2024-A-078', answer: 'd', level: 'Hard', tool: 'rearrange',
      notice: 'POT → ATOP and TRAP → APART: the code is longer by one letter. Look for a reversal.',
      paper: [
        'POT → TOP → __A__TOP ✓',
        'TRAP → PART → __A__PART ✓',
        'ARENA → ANERA → __A__ANERA',
        { ans: '(d) AANERA' },
      ],
      steps: ['POT reversed = TOP; with A in front: ATOP ✓.', 'TRAP reversed = PART; with A in front: APART ✓.', 'ARENA reversed = ANERA; with A in front: AANERA.'],
      check: 'Options (c) and (d) differ by one swap. Reverse letter by letter: A-N-E-R-A.',
    },
  ],

  traps: [
    ['Wrap-around errors', 'After Z comes A; before A comes Z.'],
    ['Stopping at the first two letters', 'Patterns can change after a few letters. Check the whole example.'],
    ['Sum vs product', 'Check the rule on both examples before using it.'],
    ['Changing signs mid-way', 'Rewrite the whole expression, then calculate.'],
  ],
  speed: 'Coding questions should take 30 to 60 seconds. Learn EJOTY and the reverse pairs; they remove most counting.',
}
