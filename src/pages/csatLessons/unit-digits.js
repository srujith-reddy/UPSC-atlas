// Lesson: unit digits and powers. Format: see ./index.js.

export default {
  title: 'Unit digits and powers',
  intro: 'The unit digit is the last digit of a number. Questions ask for the last digit of huge powers like 7³⁰⁷, which you could never work out in full. You don’t need to: last digits repeat in short cycles. This lesson covers every unit-digit PYQ so far.',

  basics: [
    {
      h: 'Only the last digit matters',
      text: [
        'When you multiply, the last digit of the answer depends only on the last digits of the numbers.',
        'Example: 347 × 26. Last digits 7 × 6 = 42, so the answer ends in 2. Check: 347 × 26 = 9,022. ✓',
        'So for 57242⁹⁴⁵, only the last digit 2 matters: the question becomes “what is the last digit of 2⁹⁴⁵?”',
      ],
      check: { q: 'What is the last digit of 123 × 456 × 789?', a: '3 × 6 = 18 → 8. Then 8 × 9 = 72 → 2. The answer ends in 2.',
        paper: [
          '3 × 6 = 1__8__',
          '8 × 9 = 7__2__',
          { ans: '2' },
        ],
      },
    },
    {
      h: 'Powers repeat in cycles',
      text: [
        'Write the last digits of powers of 2: 2, 4, 8, 16 → 6, 32 → 2, 64 → 4, … The pattern 2, 4, 8, 6 repeats every 4 powers.',
        'Powers of 3: 3, 9, 27 → 7, 81 → 1, then 3 again. Cycle: 3, 9, 7, 1.',
        'Powers of 7: 7, 49 → 9, 343 → 3, 2401 → 1. Cycle: 7, 9, 3, 1.',
        'Powers of 8: 8, 4, 2, 6. Powers of 4: 4, 6, 4, 6. Powers of 9: 9, 1, 9, 1.',
        'Powers of 0, 1, 5 and 6 never change: they always end in 0, 1, 5 and 6.',
      ],
      table: [
        ['2', '2, 4, 8, 6 (repeats every 4)'],
        ['3', '3, 9, 7, 1 (every 4)'],
        ['4', '4, 6 (every 2)'],
        ['7', '7, 9, 3, 1 (every 4)'],
        ['8', '8, 4, 2, 6 (every 4)'],
        ['9', '9, 1 (every 2)'],
        ['0, 1, 5, 6', 'Always themselves'],
      ],
      check: { q: 'Last digit of 3¹⁰?', a: 'Cycle 3, 9, 7, 1. 10 ÷ 4 leaves 2, so take the 2nd in the cycle: 9.',
        paper: [
          { slots: ['3', '9', '7', '1'], under: ['1st', '2nd', '3rd', '4th'] },
          '10 = 4 × 2 + 2 → take the 2nd',
          { ans: '9' },
        ],
      },
    },
    {
      h: 'Using the remainder to find your place in the cycle',
      text: [
        'For a cycle of 4, divide the power by 4 and look at the remainder.',
        'Remainder 1 → 1st in the cycle; 2 → 2nd; 3 → 3rd; 0 → 4th (the last one).',
        'Example: 7²³. 23 ÷ 4 leaves 3. The cycle of 7 is 7, 9, 3, 1, so the 3rd is 3. The last digit of 7²³ is 3.',
        'Shortcut for dividing by 4: only the last two digits of the power matter. 307 ÷ 4: look at 07, which leaves 3.',
      ],
      check: { q: 'Last digit of 2¹⁰⁰?', a: '100 ÷ 4 leaves 0, so take the 4th in the cycle 2, 4, 8, 6: 6.',
        paper: [
          { slots: ['2', '4', '8', '6'], under: ['1st', '2nd', '3rd', '4th'] },
          '100 = 4 × 25 + 0 → take the last',
          { ans: '6' },
        ],
      },
    },
    {
      h: 'Comparing powers: make the bases the same',
      text: [
        'To compare 4¹⁸ and 8¹², write both as powers of 2: 4¹⁸ = (2²)¹⁸ = 2³⁶ and 8¹² = (2³)¹² = 2³⁶. They are equal.',
        'When the bases can’t be made the same, make the powers the same: 2³ = 8 < 3² = 9, so 2³⁰ = (2³)¹⁰ is smaller than 3²⁰ = (3²)¹⁰.',
      ],
      check: { q: 'Which is bigger, 2³⁰ or 3²⁰?', a: '2³⁰ = (2³)¹⁰ = 8¹⁰ and 3²⁰ = (3²)¹⁰ = 9¹⁰. So 3²⁰ is bigger.',
        paper: [
          '2³⁰ = (2³)¹⁰ = 8¹⁰',
          '3²⁰ = (3²)¹⁰ = 9¹⁰',
          'same power, 9 > 8',
          { ans: '3²⁰ is bigger' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'If they ask for the “unit digit”, “last digit” or “rightmost digit”, keep only the last digit of every number.',
      'For a power, find the cycle and the remainder of the power.',
      'If they ask how many zeros, count the 2s and 5s (see the divisibility lesson).',
      'If they compare powers, write them with the same base or the same power.',
    ],
    cues: [
      ['“unit digit of 7³⁰⁷”, “last digit of a power”', 'Cycle of the last digit', 'cycle'],
      ['“unit digit of a product of many numbers”', 'Multiply last digits only', 'product'],
      ['“rightmost digit before the zeros”', 'Remove the 10s, then use the cycle', 'cycle'],
      ['“10ᵐ × n = …, n not divisible by 10”', 'Count pairs of 2 and 5', 'tens'],
      ['“which is smallest: 2⁴⁰, 3²¹, 4¹⁸, 8¹²”', 'Same base or same power', 'compare'],
    ],
  },

  tools: [
    {
      id: 'cycle', name: 'Cycle of the last digit',
      when: 'The last digit of a big power.',
      steps: ['Keep only the last digit of the base.', 'Write its cycle (2, 4, 8, 6 for 2, and so on).', 'Divide the power by the cycle length (4 for most) and take the remainder.', 'Remainder r → the r-th digit in the cycle; remainder 0 → the last one.'],
      eg: 'What is the last digit of 13²⁶?',
      paper: [
        'use only the 3 → 3²⁶',
        { slots: ['3', '9', '7', '1'], under: ['1st', '2nd', '3rd', '4th'] },
        '26 = 4 × 6 + 2 → take the 2nd',
        { ans: '9' },
      ],
    },
    {
      id: 'product', name: 'Multiply last digits only',
      when: 'The last digit of a product of many numbers.',
      steps: ['Multiply the last digits, one at a time.', 'After each step keep only the last digit.', 'If a 5 meets an even number, the product ends in 0. If a 5 meets only odd numbers, it ends in 5.'],
      eg: 'What is the last digit of 1 × 3 × 5 × 7?',
      paper: [
        '1 × 3 = 3',
        '3 × 5 = 1__5__',
        '5 × 7 = 3__5__',
        { ans: '5' },
      ],
    },
    {
      id: 'tens', name: 'Count tens from 2s and 5s',
      when: 'How many times 10 divides a product.',
      steps: ['Break every number into powers of 2 and 5 (and other primes).', 'Add up the 2s and the 5s.', 'The number of 10s is the smaller of the two counts.'],
      eg: 'How many zeros are at the end of 25³ × 8?',
      paper: [
        '25³ = 5⁶',
        '8 = 2³',
        'each zero = one 2 × one 5',
        ['2s: three, 5s: six', 'the 2s finish first'],
        { ans: '3 zeros' },
      ],
    },
    {
      id: 'compare', name: 'Same base or same power',
      when: 'Comparing powers with different bases.',
      steps: ['If the bases are powers of one number (2, 4, 8, 16), rewrite all as powers of that number and compare the powers.', 'Otherwise, make the powers equal by grouping, then compare the bases.'],
      eg: 'Which is bigger, 16⁵ or 8⁷?',
      paper: [
        '16⁵ = (2⁴)⁵ = 2²⁰',
        '8⁷ = (2³)⁷ = 2²¹',
        { ans: '8⁷ is bigger' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2025-A-020', answer: 'c', level: 'Easy', tool: 'product',
      notice: 'A product of odd numbers, and one of them is 5.',
      paper: [
        '1 × 3 = 3',
        '3 × 5 = 1__5__',
        '5 × 7 = 3__5__',
        ['5 × 9 = 4__5__', 'stays 5: odd × 5 always ends in 5'],
        { ans: '(c) 5' },
      ],
      steps: ['The product includes 5, and every other number is odd.', 'Odd × 5 always ends in 5 (3 × 5 = 15, 7 × 5 = 35).', 'So the whole product ends in 5.'],
      check: 'With no even number there is no 2, so the 5 can never make a 0.',
    },
    {
      id: 'csat-2026-A-042', answer: 'c', level: 'Easy', tool: 'cycle',
      notice: 'Two powers multiplied. Find each last digit, then multiply.',
      paper: [
        { row: [
          [
            '6¹²⁹',
            '6 × 6 = 3__6__',
            'always 6',
          ],
          [
            '7³⁰⁷',
            { slots: ['7', '9', '3', '1'], under: ['1st', '2nd', '3rd', '4th'] },
            '307 = 4 × 76 + 3 → 3rd',
            'so 3',
          ],
        ] },
        '6 × 3 = 1__8__',
        { ans: '(c) 8' },
      ],
      steps: ['6 to any power ends in 6.', '7³⁰⁷: cycle 7, 9, 3, 1. 307 ÷ 4 leaves 3, so the last digit is 3.', '6 × 3 = 18. The last digit is 8.'],
      check: 'For 307 ÷ 4, only the last two digits matter: 07 ÷ 4 leaves 3.',
    },
    {
      id: 'csat-2023-A-008', answer: 'a', level: 'Easy', tool: 'cycle',
      notice: 'A big base, but only its last digit (2) matters. The power is a product: work it out.',
      paper: [
        'last digit 2 → { 2, 4, 8, 6 }',
        'power: 9 × 7 × 5 × 3 × 1 = 945',
        '945 = 4 × 236 + 1 → take the 1st',
        { slots: ['((2))', '4', '8', '6'], under: ['1st', '2nd', '3rd', '4th'] },
        { ans: '(a) 2' },
      ],
      steps: ['Last digit of the base: 2. Cycle: 2, 4, 8, 6.', 'Power: 9 × 7 × 5 × 3 × 1 = 945.', '945 ÷ 4 leaves 1 (45 ÷ 4 leaves 1).', 'So take the 1st in the cycle: 2.'],
      check: 'The power is odd, so the answer must be 2 or 8. Remainder 1 gives 2.',
    },
    {
      id: 'csat-2024-A-020', answer: 'c', level: 'Easy', tool: 'product',
      notice: 'Primes less than 10 are only 2, 3, 5 and 7. Just list the sums.',
      paper: [
        'primes below 10: 2, 3, 5, 7',
        '2 + 3 + 5 = 1__0__',
        '2 + 3 + 7 = 1__2__',
        '2 + 5 + 7 = 1__4__',
        '3 + 5 + 7 = 1__5__',
        'ends in 0 ✓   ends in 9 ✗   ends in 5 ✓',
        { ans: '(c) 1 and 3 only' },
      ],
      steps: ['Choose three of 2, 3, 5, 7:', '2 + 3 + 5 = 10 (ends in 0). 2 + 3 + 7 = 12 (2). 2 + 5 + 7 = 14 (4). 3 + 5 + 7 = 15 (5).', 'Last digits possible: 0, 2, 4, 5.', 'So 0 and 5 can happen; 9 cannot. Statements 1 and 3.'],
      check: 'Only four choices exist. When the list is this short, write it out.',
    },
    {
      id: 'csat-2026-A-045', answer: 'c', level: 'Easy', tool: 'compare',
      notice: 'Three-digit powers of 2: just list the powers of 2.',
      paper: [
        '2⁶ = 64 ✗',
        '2⁷ = 128 ✓',
        '2⁸ = 256 ✓',
        '2⁹ = 512 ✓',
        '2¹⁰ = 1024 ✗',
        { ans: '(c) 3' },
      ],
      steps: ['2⁶ = 64 (two digits).', '2⁷ = 128, 2⁸ = 256, 2⁹ = 512: three digits.', '2¹⁰ = 1,024 (four digits).', 'So three numbers.'],
      check: 'Knowing powers of 2 up to 2¹⁰ = 1,024 by heart makes this a 10-second question.',
    },
    {
      id: 'csat-2024-A-017', answer: 'd', level: 'Medium', tool: 'cycle',
      notice: '“Rightmost digit before the zeros”: remove the 10s first.',
      paper: [
        ['30³⁰ = 3³⁰ × 10³⁰', '10³⁰ gives only zeros'],
        'last digit of 3³⁰:',
        { slots: ['3', '((9))', '7', '1'], under: ['1st', '2nd', '3rd', '4th'] },
        '30 = 4 × 7 + 2 → 2nd',
        { ans: '(d) 9' },
      ],
      steps: ['30³⁰ = 3³⁰ × 10³⁰. The 10³⁰ gives the zeros.', 'So we want the last digit of 3³⁰.', 'Cycle of 3: 3, 9, 7, 1. 30 ÷ 4 leaves 2.', 'The 2nd in the cycle: 9.'],
      check: '3³⁰ is odd and doesn’t end in 5, so it can’t make more zeros. The digit before the zeros is 9.',
    },
    {
      id: 'csat-2022-A-009', answer: 'b', level: 'Medium', tool: 'compare',
      notice: 'Compare powers. Three of them are powers of 2; write them that way.',
      paper: [
        '4¹⁸ = (2²)¹⁸ = 2³⁶',
        '8¹² = (2³)¹² = 2³⁶',
        ['2⁴⁰ is bigger than 2³⁶', 'so compare only 3²¹ and 2³⁶'],
        { row: [
          [
            '3²¹ = (3⁷)³',
            '3⁷ = 2187',
          ],
          [
            '2³⁶ = (2¹²)³',
            '2¹² = 4096',
          ],
        ] },
        '2187 < 4096',
        { ans: '(b) 3²¹' },
      ],
      steps: ['4¹⁸ = (2²)¹⁸ = 2³⁶. 8¹² = (2³)¹² = 2³⁶. And 2⁴⁰.', 'So the smallest power of 2 here is 2³⁶.', 'Compare 3²¹ with 2³⁶: 3²¹ = 3 × 3²⁰ = 3 × 9¹⁰, and 2³⁶ = 2⁶ × 2³⁰ = 64 × 8¹⁰.', '9¹⁰ is only about 3.2 times 8¹⁰ (since (9/8)¹⁰ ≈ 3.2), so 3 × 9¹⁰ ≈ 10 × 8¹⁰ is less than 64 × 8¹⁰.', 'So 3²¹ is the smallest.'],
      check: 'Rough check: 3²¹ ≈ 10 billion; 2³⁶ ≈ 69 billion. 3²¹ is smallest.',
    },
    {
      id: 'csat-2026-A-019', answer: 'b', level: 'Hard', tool: 'tens',
      notice: '“10ᵐ × 1000 × n” with n not divisible by 10: count how many 10s the right side holds.',
      paper: [
        '10 = 2 × 5 → count the 2s and 5s',
        '75²⁵ = (3 × 5²)²⁵ → 5⁵⁰',
        '25³² = (5²)³² → 5⁶⁴',
        '32⁷⁵ = (2⁵)⁷⁵ → 2³⁷⁵',
        ['5s: 50 + 64 = 114', 'far fewer than the 2s'],
        'so 10¹¹⁴ in all',
        '10ᵐ × 10³ → m + 3 = 114',
        '114 − 3 = 111',
        { ans: '(b) 111' },
      ],
      steps: ['75²⁵ = (3 × 5²)²⁵ = 3²⁵ × 5⁵⁰.', '25³² = (5²)³² = 5⁶⁴.', '32⁷⁵ = (2⁵)⁷⁵ = 2³⁷⁵.', '5s: 50 + 64 = 114. 2s: 375. So there are 114 tens.', '10ᵐ × 1000 = 10ᵐ⁺³, so m + 3 = 114 and m = 111.'],
      check: 'Don’t forget the 1000. Missing it gives 114, which isn’t an option; 111 is.',
    },
  ],

  traps: [
    ['Using the whole number', 'Only the last digit of the base matters. 57242 behaves like 2.'],
    ['Remainder 0', 'When the power divides exactly by 4, take the 4th (last) digit of the cycle, not the first.'],
    ['Forgetting 5 × even', 'A 5 and any even number in a product make it end in 0.'],
    ['Missing extra 10s', 'In “10ᵐ × 1000 × n”, the 1000 is three more 10s.'],
  ],
  speed: 'Unit-digit questions should take 30 to 45 seconds. Learn the cycle table above by heart.',
}
