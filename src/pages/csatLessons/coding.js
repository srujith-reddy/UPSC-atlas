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
      check: { q: 'What is the position of R? What letter is its reverse?', a: 'R = 18 (T = 20, back 2). Reverse: 27 − 18 = 9 = I.' },
    },
    {
      h: 'Shifting letters',
      text: [
        'A shift moves each letter forward or back. CAT +1 = DBU. CAT −1 = BZS (A goes back to Z).',
        'The shift can be the same for every letter (+3), grow (+1, +2, +3 …), or alternate (−1, +1, −1 …).',
        'To find it, compare each letter of the word with its code: Z → C is +3, E → H is +3.',
      ],
      check: { q: 'If DOG is coded EPH, how is CAT coded?', a: 'Each letter +1: DBU.' },
    },
    {
      h: 'Letters to digits, and common words',
      text: [
        'Sometimes each letter gets a fixed digit. RAMON = 12345 means R=1, A=2, M=3, O=4, N=5. Read the digit for each letter.',
        'For sentence codes (“256” means “red colour chalk”), find the word two codes share: the shared digit stands for that word.',
      ],
      check: { q: '“43” means “good boy”, “35” means “boy runs”. What is “boy”?', a: '3, the digit both share.' },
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
      eg: 'BOOK → CQRO: +1, +2, +3, +4. So DESK → E (+1), G (+2), V (+3), O (+4): EGVO.',
    },
    {
      id: 'table', name: 'Letter-digit table',
      when: 'A letter maps to a digit.',
      steps: ['Write the table from the examples.', 'Read off the new word’s letters.'],
      eg: 'CAT = 123, TOP = 345: C1 A2 T3 O4 P5. So PACT = 5213.',
    },
    {
      id: 'common', name: 'Common words',
      when: 'Coded sentences.',
      steps: ['Find two sentences sharing words.', 'Their shared code digits stand for the shared words.', 'Remove known words to isolate the one you need.'],
      eg: '“256” red colour chalk, “254” white colour chalk: 2 and 5 are colour and chalk, so 4 = white.',
    },
    {
      id: 'positions', name: 'Positions: add or multiply',
      when: 'The code is a single number.',
      steps: ['Write each letter’s position.', 'Try sum, then product.', 'Check on both examples before applying.'],
      eg: 'ABC = 6 (1 + 2 + 3)? or 6 (1 × 2 × 3)? Both! Use the second example to decide.',
    },
    {
      id: 'rearrange', name: 'Rearrangement',
      when: 'Same letters, different order (or with an extra letter).',
      steps: ['Look for reversal (TOP → POT), or halves swapped, or reversal of one part.', 'Check for added letters at the start or end.'],
      eg: 'POT → ATOP: reverse to TOP, put A in front.',
    },
    {
      id: 'signs', name: 'Replace the signs',
      when: 'Operations are swapped.',
      steps: ['Rewrite the whole expression with real signs first, all at once.', 'Then follow BODMAS: × and ÷ before + and −.'],
      eg: 'If + means × and × means +: 2 + 3 × 4 → 2 × 3 + 4 = 10.',
    },
  ],

  ladder: [
    {
      id: 'csat-2018-A-022', answer: 'b', level: 'Easy', tool: 'table',
      notice: 'Each letter has a digit. Make the table from RAMON and DINESH.',
      steps: ['RAMON = 12345: R1 A2 M3 O4 N5.', 'DINESH = 675849: the last letter, H, is 9.', 'HAMAM: H9 A2 M3 A2 M3 = 92323.'],
      check: 'Only H, A, M are needed. Don’t decode letters you don’t use.',
    },
    {
      id: 'csat-2017-A-060', answer: 'b', level: 'Easy', tool: 'common',
      notice: 'Two sentences share “colour chalk”. Compare their codes.',
      steps: ['“256” red colour chalk; “254” white colour chalk.', 'Shared: 2 and 5 = colour and chalk.', 'So 6 = red and 4 = white.'],
      check: 'The third sentence (“589”) isn’t needed.',
    },
    {
      id: 'csat-2018-A-021', answer: 'a', level: 'Easy', tool: 'shift',
      notice: 'MUMBAI → LSJXVC: compare letter by letter.',
      steps: ['M→L −1, U→S −2, M→J −3, B→X −4, A→V −5, I→C −6. Shifts grow by 1.', 'DELHI: D−1 = C, E−2 = C, L−3 = I, H−4 = D, I−5 = D.', 'CCIDD.'],
      check: 'Backwards past A wraps to Z: B − 4 → X.',
    },
    {
      id: 'csat-2023-A-037', answer: 'd', level: 'Medium', tool: 'shift',
      notice: 'ZERO → CHUR. Find the shift.',
      steps: ['Z→C (+3, wrapping), E→H +3, R→U +3, O→R +3. Every letter +3.', 'PLAYER +3: P→S, L→O, A→D, Y→B, E→H, R→U.', 'SODBHU.'],
      check: 'Options differ only in the last two letters. Check E and R carefully.',
    },
    {
      id: 'csat-2021-A-056', answer: 'b', level: 'Medium', tool: 'shift',
      notice: 'MATHEMATICS → LBSIDNZUHDR. The shift changes sign every letter.',
      steps: ['M→L −1, A→B +1, T→S −1, H→I +1: alternating −1, +1.', 'CHEMISTRY: C−1 = B, H+1 = I, E−1 = D, M+1 = N, I−1 = H, S+1 = T, T−1 = S, R+1 = S, Y−1 = X.', 'BIDNHTSSX.'],
      check: 'Option (c) differs only in the 4th letter (L vs N). M + 1 = N.',
    },
    {
      id: 'csat-2022-A-016', answer: 'd', level: 'Medium', tool: 'shift',
      notice: 'Reversed alphabet: each letter becomes its mirror (A↔Z, B↔Y …). Use 27 − position.',
      steps: ['L (12) → 15 = O. U (21) → 6 = F. C (3) → 24 = X. K (11) → 16 = P.', 'N (14) → 13 = M. O (15) → 12 = L. W (23) → 4 = D.', 'OFXPMLD.'],
      check: 'The pairs table (L–O, F–U, C–X, K–P, M–N, D–W) gives this without counting.',
    },
    {
      id: 'csat-2024-A-077', answer: 'a', level: 'Medium', tool: 'positions',
      notice: 'Letters coded as numbers. ABCD = 24 = 1 × 2 × 3 × 4: a product of positions.',
      steps: ['Check EFGH: 5 × 6 × 7 × 8 = 1,680 ✓.', 'IJKL: 9 × 10 × 11 × 12 = 11,880.'],
      check: 'Sum would give ABCD = 10, not 24. So it is the product.',
    },
    {
      id: 'csat-2025-A-056', answer: 'a', level: 'Hard', tool: 'positions',
      notice: 'Each longer word’s code is the previous code times something. Look at positions.',
      steps: ['N = 14, O = 15: 14 × 15 = 210 ✓.', 'NOT: 210 × T (20) = 4,200 ✓. NOTE: 4,200 × E (5) = 21,000 ✓.', 'NOTES: 21,000 × S (19) = 3,99,000.'],
      check: 'S = 19 (T = 20, one back).',
    },
    {
      id: 'csat-2024-A-075', answer: 'd', level: 'Hard', tool: 'signs',
      notice: 'Swapped signs. Rewrite the whole thing first, then use BODMAS.',
      steps: ['+ → −, − → ×, × → ÷, ÷ → +.', '10 + 30 − 100 × 50 ÷ 25 becomes 10 − 30 × 100 ÷ 50 + 25.', '30 × 100 ÷ 50 = 60.', '10 − 60 + 25 = −25.'],
      check: 'Changing signs one at a time as you calculate leads to mistakes. Rewrite once.',
    },
    {
      id: 'csat-2024-A-078', answer: 'd', level: 'Hard', tool: 'rearrange',
      notice: 'POT → ATOP and TRAP → APART: the code is longer by one letter. Look for a reversal.',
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
