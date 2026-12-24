// Lesson: divisibility, remainders, HCF and LCM. Format: see ./index.js.

export default {
  title: 'Divisibility, remainders, HCF and LCM',
  intro: 'This is the fastest-growing part of CSAT maths. The numbers look big, but almost every question is solved by one of ten small tools. We start from what a factor is and end with the hardest PYQs.',

  // ---------------------------------------------------------------- level 0
  basics: [
    {
      h: 'Factors and multiples',
      text: [
        'A factor of a number divides it exactly, with nothing left over. The factors of 12 are 1, 2, 3, 4, 6 and 12.',
        'A multiple is the other way round: the multiples of 12 are 12, 24, 36, 48… “a divides b” means a is a factor of b, and b is a multiple of a.',
      ],
      check: { q: 'Is 7 a factor of 91?', a: 'Yes. 91 = 7 × 13, so 7 divides 91 with no remainder.',
        paper: [
          { div: [91, 7] },
          { ans: 'Yes, remainder 0' },
        ],
      },
    },
    {
      h: 'Prime numbers and prime factors',
      text: [
        'A prime has exactly two factors, 1 and itself: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37… 1 is not prime. 2 is the only even prime.',
        'Every number breaks into primes in exactly one way. 360 = 2 × 2 × 2 × 3 × 3 × 5 = 2³ × 3² × 5. Breaking a number into primes like this is the first step in most questions here.',
        'To find it, keep dividing by the smallest prime that works: 360 → 180 → 90 → 45 (three 2s), 45 → 15 → 5 (two 3s), 5 (one 5).',
      ],
      paper: [
        { factor: 360 },
        '360 = 2³ × 3² × 5',
      ],
      check: { q: 'Break 1155 into primes.', a: '1155 ends in 5: 1155 = 5 × 231. 231: digits add to 6, so 3 divides it: 231 = 3 × 77 = 3 × 7 × 11. So 1155 = 3 × 5 × 7 × 11.',
        paper: [
          { factor: 1155 },
          { ans: '3 × 5 × 7 × 11' },
        ],
      },
    },
    {
      h: 'Divisibility rules you must know by heart',
      head: ['Divisible by', 'Rule'],
      table: [
        ['2', 'Last digit is even'],
        ['3', 'Sum of digits divisible by 3'],
        ['4', 'Last two digits divisible by 4'],
        ['5', 'Last digit 0 or 5'],
        ['6', 'Divisible by both 2 and 3'],
        ['8', 'Last three digits divisible by 8'],
        ['9', 'Sum of digits divisible by 9'],
        ['10', 'Last digit 0'],
        ['11', '(Sum of digits in odd places) − (sum in even places) is 0 or a multiple of 11'],
      ],
      text: ['For 7 and 13, there is no easy rule; use the trick 1001 = 7 × 11 × 13 instead (Level 2, tool 6).'],
      check: { q: 'Is 4,52,736 divisible by 4? By 9?', a: 'By 4: the last two digits are 36, and 36 ÷ 4 = 9, so yes. By 9: 4+5+2+7+3+6 = 27, divisible by 9, so yes.',
        paper: [
          ['4527__36__ → 36 ÷ 4 = 9 ✓', 'last two digits'],
          '4 + 5 + 2 + 7 + 3 + 6 = 27',
          '27 ÷ 9 = 3 ✓',
          { ans: 'Yes, both' },
        ],
      },
    },
    {
      h: 'Remainders',
      text: [
        'Dividend = divisor × quotient + remainder, and the remainder is always smaller than the divisor. 47 ÷ 5: 47 = 5 × 9 + 2, remainder 2.',
        'Key idea: before you add or multiply, you can swap each number for its remainder.', 'Example: the remainder of 47 × 38 by 5. 47 leaves 2, 38 leaves 3. 2 × 3 = 6, which leaves 1. So the answer is 1, and you never multiply 47 × 38.',
      ],
      paper: [
        { div: [47, 5] },
        '47 = 5 × 9 + 2',
      ],
      check: { q: 'Remainder of 103 × 205 when divided by 10?', a: 'Remainders by 10 are 3 and 5. 3 × 5 = 15, which leaves 5. So 5.',
        paper: [
          ['103 → 3,  205 → 5', 'last digits'],
          '3 × 5 = 1__5__',
          { ans: '5' },
        ],
      },
    },
    {
      h: 'HCF and LCM',
      text: [
        'HCF (highest common factor) is the biggest number that divides all the given numbers. LCM (lowest common multiple) is the smallest number all of them divide.',
        'Using primes: for HCF, take only the primes all numbers share, each the fewest times it appears. For LCM, take every prime, each the most times it appears.', 'Example: 12 = 2² × 3 and 18 = 2 × 3². HCF = 2 × 3 = 6. LCM = 2² × 3² = 36.',
        'For two numbers, HCF × LCM = the product of the numbers: 6 × 36 = 216 = 12 × 18.',
      ],
      paper: [
        { row: [[{ hcf: [12, 18] }], [{ lcm: [12, 18] }]] },
        ['6 × 36 = 12 × 18', 'both are 216'],
      ],
      check: { q: 'HCF and LCM of 24 and 36?', a: '24 = 2³ × 3, 36 = 2² × 3². HCF = 2² × 3 = 12. LCM = 2³ × 3² = 72.',
        paper: [
          { row: [[{ hcf: [24, 36] }], [{ lcm: [24, 36] }]] },
        ],
      },
    },
  ],

  // ---------------------------------------------------------------- level 1
  spot: {
    routine: [
      'Read the last line first: what exactly is asked? A number, a remainder, a count of numbers, a time?',
      'Look for the clue words in the table below. They name the tool almost every time.',
      'Look at the numbers: big powers, repeated digits (222, 999, XYZXYZ), or a product of many numbers each say “don’t calculate, use a pattern”.',
      'If no tool fits in 15 seconds, mark the question and move on. These questions are quick when you see the tool, and slow when you don’t.',
    ],
    cues: [
      ['“greatest / largest number that divides…”, “equal-sized bottles, pieces, groups”, “largest tile”', 'HCF', 'hcf'],
      ['“smallest number divisible by…”, “bells ring together”, “meet again”, “at the same time”', 'LCM', 'lcm'],
      ['“leaves remainder r in each case”, “remainder 1, 3, 4 when divided by 3, 5, 6”', 'LCM + remainder', 'lcm-rem'],
      ['“remainder when (a big product or sum) is divided by…”', 'Replace by remainders', 'rem'],
      ['“what is the remainder when 2¹⁹² / 3²⁰¹⁹ … is divided by”', 'Remainder cycles', 'cycle'],
      ['“maximum n such that … is divisible by 35ⁿ”, “3ᵐ × n = 15!”', 'Count prime factors', 'count-primes'],
      ['“divided by the same number leaves remainder 31”, “how many divisors”', 'Divisors of the difference', 'divisors'],
      ['Repeated digits: 111, 222, 999…9, XYZXYZ', '111 = 3 × 37, 1001 = 7 × 11 × 13', 'repeat'],
      ['“how many of the first 100 numbers are (not) divisible by…”', 'Count and remove overlaps', 'count'],
      ['A digit missing: “4252746B is divisible by 3”', 'Divisibility rules', 'rules'],
    ],
  },

  // ---------------------------------------------------------------- level 2
  tools: [
    {
      id: 'rules', name: 'Divisibility rules for a missing digit',
      when: 'A number with one unknown digit must be divisible by 3, 9, 4, 8 or 11.',
      steps: ['Write the rule for the divisor (Level 0 table).', 'Apply it to the known digits, keeping the unknown as a letter.', 'List every digit 0–9 that satisfies it.'],
      eg: '57B is divisible by 3. What can B be?',
      paper: [
        '5 + 7 + B = 12 + B',
        ['12 is ÷ 3 ✓', 'so B must be ÷ 3'],
        { ans: 'B = 0, 3, 6, 9' },
      ],
    },
    {
      id: 'hcf', name: 'HCF: the biggest equal share',
      when: 'You split things into equal pieces with nothing left over, and want the biggest piece (or every possible piece).',
      steps: ['Break each number into primes.', 'Take the common primes at their lowest power: that is the HCF.', 'If the question asks how many sizes are possible, count the factors of the HCF.'],
      eg: '48 litres and 60 litres go into equal bottles with nothing left. How big can a bottle be?',
      paper: [
        { hcf: [48, 60] },
        { ans: '12 litres' },
      ],
    },
    {
      id: 'lcm', name: 'LCM: when things line up again',
      when: 'Repeating events (bells, signals, visits) and the first time they coincide, or the smallest number all divide.',
      steps: ['Break each number into primes.', 'Take every prime at its highest power: that is the LCM.', 'Turn it back into the units asked (minutes to clock time, days to a weekday).'],
      eg: 'Bells ring every 6, 8 and 12 minutes. After how long do they ring together?',
      paper: [
        { lcm: [6, 8, 12] },
        { ans: '24 minutes' },
      ],
    },
    {
      id: 'lcm-rem', name: 'LCM with a remainder',
      when: '“Leaves remainder r when divided by a, b, c.”',
      steps: [
        'Same remainder each time: the number is LCM × k + r.',
        'Different remainders: see if each remainder falls short of its divisor by the same amount g. For 3, 5, 6 with remainders 1, 3, 4, each is 2 short. Then the number is LCM × k − g.',
        'Choose k to meet the size condition (smallest 4-digit, greater than 1000…).',
      ],
      eg: 'Which numbers leave remainder 1 when divided by 2, 3 and 4?',
      paper: [
        { lcm: [2, 3, 4] },
        '12 + 1 = 13',
        '24 + 1 = 25',
        { ans: '13, 25, 37, …' },
      ],
    },
    {
      id: 'rem', name: 'Replace by remainders',
      when: 'The remainder of a long product or sum.',
      steps: [
        'Replace every number by its remainder for that divisor.',
        'Multiply (or add) one step at a time, reducing again after every step so numbers stay small.',
        'Dividing by 100 just means keeping the last two digits; by 10, the last digit.',
      ],
      eg: 'What is the remainder when 23 × 19 is divided by 7?',
      paper: [
        '23 − 21 = 2',
        '19 − 14 = 5',
        '2 × 5 = 10',
        '10 − 7 = 3',
        { ans: 'remainder 3' },
      ],
    },
    {
      id: 'repeat', name: 'Repeated digits',
      when: 'Numbers like 222, 999…9 or XYZXYZ.',
      steps: [
        'AAA = A × 111 = A × 3 × 37.',
        'XYZXYZ = XYZ × 1001 = XYZ × 7 × 11 × 13, so it is always divisible by 7, 11 and 13.',
        '999999 (six 9s) = 999 × 1001, so it is divisible by 7, 11, 13 and 37. Use blocks of six 9s to cut long strings down.',
      ],
      eg: 'Break 444 into primes.',
      paper: [
        '444 = 4 × 111',
        { factor: 444 },
        { ans: '2 × 2 × 3 × 37' },
      ],
    },
    {
      id: 'count-primes', name: 'Count prime factors',
      when: 'The highest power of a number that divides a product.',
      steps: [
        'Break the divisor into primes (35 = 5 × 7).',
        'Count how many of each prime the whole product contains.',
        'The answer is the smallest count (each 35 needs one 5 and one 7).',
        'For n! (1 × 2 × … × n), count multiples: the number of 3s in 15! is 15 ÷ 3 = 5, plus 15 ÷ 9 = 1, so 6.',
      ],
      eg: 'What is the biggest n for which 12 × 25 × 49 is divisible by 10ⁿ?',
      paper: [
        '10 = 2 × 5',
        { grid: [['', '2s', '5s'], ['12 = 2² × 3', '2', '–'], ['25 = 5²', '–', '2'], ['49 = 7²', '–', '–'], ['Total', '2', '2']] },
        { ans: 'n = 2' },
      ],
    },
    {
      id: 'divisors', name: 'Divisors of the difference',
      when: 'A number divided by d leaves remainder r; or two numbers leave the same remainder.',
      steps: [
        'If N leaves remainder r, then d divides N − r, and d must be bigger than r.',
        'Two numbers leaving the same remainder: d divides their difference.',
        'List the divisors of that number and keep the ones bigger than the remainder.',
      ],
      eg: '50 ÷ d leaves remainder 2. What can d be?',
      paper: [
        '50 − 2 = 48',
        ['~~1~~ × 48,  ~~2~~ × 24', 'd must be bigger than 2'],
        '3 × 16,  4 × 12,  6 × 8',
        { ans: '3, 4, 6, 8, 12, 16, 24, 48' },
      ],
    },
    {
      id: 'cycle', name: 'Remainder cycles',
      when: 'A huge power divided by a small number.',
      steps: [
        'Work out the first few powers’ remainders until they repeat.',
        'Find the length of the repeat, then where the given power falls in it.',
        'For the last digit (division by 10), the cycle of 2, 3, 7 and 8 has length 4; see the unit-digits card.',
      ],
      eg: 'What is the remainder when 2¹⁰ is divided by 6?',
      paper: [
        { grid: [['power', '2¹', '2²', '2³', '2⁴'], ['value', '2', '4', '8', '16'], ['rem', '2', '4', '2', '4']] },
        ['odd power → 2, even power → 4', '10 is even'],
        { ans: '4' },
      ],
    },
    {
      id: 'count', name: 'Count, then remove overlaps',
      when: 'How many numbers up to N are divisible (or not divisible) by some numbers.',
      steps: [
        'Drop any divisor that is a multiple of another (multiples of 9 are already multiples of 3).',
        'Count multiples of each: up to 100, multiples of 3 = 100 ÷ 3 = 33 (ignore the remainder).',
        'Subtract numbers counted twice (multiples of both, e.g. of 6), add back those subtracted too often (multiples of three of them).',
        'For “not divisible”, subtract that total from N.',
      ],
      eg: 'How many numbers up to 30 are divisible by 2 or 3?',
      paper: [
        '30 ÷ 2 = 15',
        '30 ÷ 3 = 10',
        ['30 ÷ 6 = 5', 'counted twice'],
        '15 + 10 − 5 = 20',
        { ans: '20' },
      ],
    },
  ],

  // ---------------------------------------------------------------- level 3
  ladder: [
    {
      id: 'csat-2019-A-075', answer: 'c', level: 'Easy', tool: 'rules',
      notice: 'One unknown digit, and “divisible by 3”. That is the digit-sum rule; no division needed.',
      paper: [
        ['4 + 2 + 5 + 2 + 7 + 4 + 6 = 30', 'add the digits I know'],
        ['30 is ÷ 3 ✓', 'so B alone must be ÷ 3'],
        'B = 0, 3, 6, 9',
        { ans: '(c) 4 values' },
      ],
      steps: ['Add the known digits: 4 + 2 + 5 + 2 + 7 + 4 + 6 = 30.', '30 + B must be a multiple of 3. 30 already is, so B must itself be a multiple of 3.', 'B can be 0, 3, 6 or 9: four values.'],
      check: 'Don’t forget 0 as a digit. Many people answer 3.',
    },
    {
      id: 'csat-2020-A-054', answer: 'b', level: 'Easy', tool: 'lcm-rem',
      notice: '“Leaves remainder 2 in each case” with several divisors: LCM plus the remainder.',
      paper: [
        { lcm: [3, 4, 5, 6] },
        ['N = 60k + 2', 'same remainder 2 each time'],
        ['60 × 16 = 960 ✗', 'only 3 digits'],
        '60 × 17 = 1020 ✓',
        '1020 + 2 = 1022',
        { ans: '(b) 1022' },
      ],
      steps: ['LCM of 3, 4, 5, 6: 4 = 2², 6 = 2 × 3, so LCM = 2² × 3 × 5 = 60.', 'The numbers are 60k + 2.', 'Smallest four-digit: 60 × 16 = 960 is too small; 60 × 17 = 1020. So 1022.'],
      check: 'Check one divisor: 1022 ÷ 4 = 255 remainder 2. Good.',
    },
    {
      id: 'csat-2024-A-019', answer: 'b', level: 'Easy', tool: 'hcf',
      notice: '“Bottles of equal size” for two quantities with nothing left: HCF. “How many different sizes” means count the factors of the HCF.',
      paper: [
        'equal bottles, nothing left → HCF',
        { hcf: [399, 532] },
        ['sizes = factors of 133', '133 = 7 × 19'],
        '1, 7, 19, 133',
        { ans: '(b) 4 sizes' },
      ],
      steps: ['399 = 3 × 7 × 19 and 532 = 4 × 7 × 19.', 'HCF = 7 × 19 = 133.', 'Any factor of 133 works: 1, 7, 19, 133. Four sizes.'],
      check: 'Break both numbers fully. 399 and 532 look unrelated until you see the 19.',
    },
    {
      id: 'csat-2023-A-017', answer: 'd', level: 'Medium', tool: 'repeat',
      notice: 'XYZXYZ: a three-digit block written twice. That is the 1001 pattern.',
      paper: [
        { row: [
          ['XYZXYZ = XYZ000 + XYZ', '= XYZ × (1000 + 1)', '= XYZ × 1001'],
          [{ factor: 1001 }],
        ] },
        '1001 = 7 × 11 × 13',
        { ans: '(d) 7, 11 and 13' },
      ],
      steps: ['XYZXYZ = XYZ × 1000 + XYZ = XYZ × 1001.', '1001 = 7 × 11 × 13.', 'So every such number is divisible by 7, 11 and 13.'],
      check: 'Test with 123123 ÷ 7 = 17589. It works for any digits, which is what “for any choices” asks.',
    },
    {
      id: 'csat-2023-A-045', answer: 'd', level: 'Medium', tool: 'divisors',
      notice: '“Give a remainder of 31 when 1186 is divided by these numbers”: the divisor divides 1186 − 31, and must be bigger than 31.',
      paper: [
        ['1186 = d × q + 31', 'd must be bigger than 31'],
        'd × q = 1186 − 31',
        '1186 − 31 = 1155',
        { row: [
          [{ factor: 1155 }],
          ['Factors in pairs:', '~~1~~ × 1155', '~~3~~ × 385', '~~5~~ × 231', '~~7~~ × 165'],
          ['(cut 31 and below)', '~~11~~ × 105', '~~15~~ × 77', '~~21~~ × 55', '33 × 35'],
        ] },
        ['16 − 7 = 9', '16 factors, 7 cut'],
        { ans: '(d) 9' },
      ],
      steps: ['1186 − 31 = 1155 = 3 × 5 × 7 × 11.', 'Its divisors: 1, 3, 5, 7, 11, 15, 21, 33, 35, 55, 77, 105, 165, 231, 385, 1155 (16 in all).', 'Keep those above 31: 33, 35, 55, 77, 105, 165, 231, 385, 1155. Nine numbers.'],
      check: 'The “bigger than 31” condition is the whole trap. Without it you would answer 16.',
    },
    {
      id: 'csat-2025-A-035', answer: 'b', level: 'Medium', tool: 'count-primes',
      notice: '“Maximum n such that … is divisible by 35ⁿ”: count 5s and 7s, take the smaller.',
      paper: [
        ['35ⁿ = 5ⁿ × 7ⁿ', 'count the 5s and the 7s'],
        { grid: [
          ['', '5s', '7s'],
          ['7', '–', '1'],
          ['343 = 7 × 7 × 7', '–', '3'],
          ['385 = 5 × 7 × 11', '1', '1'],
          ['1000 = 2³ × 5³', '3', '–'],
          ['2401 = 7⁴', '–', '4'],
          ['77777 = 7 × 11111', '–', '1'],
          ['Total', '((4))', '10'],
        ] },
        ['5s finish first', 'each 35 needs one 5 and one 7'],
        { ans: '(b) n = 4' },
      ],
      steps: [
        'Break each number: 7 = 7; 343 = 7³; 385 = 5 × 7 × 11; 1000 = 2³ × 5³; 2401 = 7⁴; 77777 = 7 × 11111.',
        'Sevens: 1 + 3 + 1 + 4 + 1 = 10. Fives: 1 (from 385) + 3 (from 1000) = 4.',
        'Each 35 needs one 5 and one 7, so n = 4.',
      ],
      check: 'The 5s run out first. Counting only the 7s would give 10; it is always the scarcer prime that decides.',
    },
    {
      id: 'csat-2020-A-056', answer: 'a', level: 'Medium', tool: 'rem',
      notice: 'A product divided by 100: only the last two digits matter at every step.',
      paper: [
        '÷ 100 → keep only the last 2 digits',
        '51 × 27 = 13__77__',
        '77 × 35 = 26__95__',
        '95 × 62 = 58__90__',
        '90 × 75 = 67__50__',
        { ans: '(a) 50' },
      ],
      steps: ['51 × 27 = 1377 → keep 77.', '77 × 35 = 2695 → 95.', '95 × 62 = 5890 → 90.', '90 × 75 = 6750 → 50. Remainder 50.'],
      check: 'Shortcut: the product has only one 2 (from 62) but three 5s (35 and 75). So it is 10 × an odd multiple of 25, which always ends in 50.',
    },
    {
      id: 'csat-2023-A-027', answer: 'a', level: 'Hard', tool: 'repeat',
      notice: 'Ninety-nine 9s divided by 13: a repeated-digit number and a divisor from 1001.',
      paper: [
        { row: [
          ['Try six 9s:', { div: [999999, 13] }],
          ['99 nines = 6 × 16 + 3', '16 blocks of six 9s → 0', 'left at the end: 999', { div: [999, 13] }],
        ] },
        { ans: '(a) 11' },
      ],
      steps: [
        '999999 (six 9s) = 999 × 1001, and 1001 = 7 × 11 × 13, so every block of six 9s is divisible by 13.',
        '99 = 6 × 16 + 3. So N is sixteen blocks of six 9s, followed by 999. The blocks leave nothing.',
        'Only 999 matters: 999 = 13 × 76 + 11. Remainder 11.',
      ],
      check: 'The blocks don’t simply add: N = (the first 96 nines) × 1000 + 999. Since the first part is divisible by 13, so is that part times 1000.',
    },
    {
      id: 'csat-2025-A-025', answer: 'c', level: 'Hard', tool: 'count',
      notice: '“How many of the first 100 are not divisible by any of …”: count the divisible ones, removing overlaps, then subtract from 100.',
      paper: [
        ['2, 3, 5, 7, ~~9~~', '9 is already inside 3'],
        { row: [
          ['__One at a time__', '÷ 2 → 50', '÷ 3 → 33', '÷ 5 → 20', '÷ 7 → 14', 'Total 117'],
          ['__Counted twice__', '÷ 6 → 16', '÷ 10 → 10', '÷ 14 → 7', '÷ 15 → 6', '÷ 21 → 4', '÷ 35 → 2', 'Total 45'],
          ['__Three together__', '÷ 30 → 3', '÷ 42 → 2', '÷ 70 → 1', '÷ 105 → 0', 'Total 6'],
        ] },
        ['117 − 45 + 6 = 78', 'divisible by at least one'],
        '100 − 78 = 22',
        { ans: '(c) 22' },
      ],
      steps: [
        'Drop 9: any multiple of 9 is already a multiple of 3. Work with 2, 3, 5, 7.',
        'Single counts: 2 → 50, 3 → 33, 5 → 20, 7 → 14. Total 117.',
        'Pairs (subtract): 6 → 16, 10 → 10, 14 → 7, 15 → 6, 21 → 4, 35 → 2. Total 45.',
        'Triples (add back): 30 → 3, 42 → 2, 70 → 1, 105 → 0. Total 6. All four: 210 → 0.',
        'Divisible by at least one: 117 − 45 + 6 = 78. Not divisible: 100 − 78 = 22.',
      ],
      check: 'Quick check: the numbers left are 1 and the primes from 11 to 97 (21 of them), so 22. That is a faster way to see it.',
    },
    {
      id: 'csat-2025-A-018', answer: 'c', level: 'Hard', tool: 'lcm-rem',
      notice: 'Different remainders (1, 3, 4, 7) for 3, 5, 6, 9. Check the gaps: 3−1, 5−3, 6−4, 9−7 are all 2.',
      paper: [
        { grid: [['÷', '3', '5', '6', '9'], ['rem', '1', '3', '4', '7'], ['short by', '2', '2', '2', '2']] },
        'always 2 short → N + 2 is divisible by all',
        { lcm: [3, 5, 6, 9] },
        ['90 × 11 = 990 ✗', 'need 4 digits'],
        '90 × 12 = 1080 ✓',
        'N = 1080 − 2 = 1078',
        { ans: '(c) 1078' },
      ],
      steps: [
        'Every remainder is 2 short of the divisor, so N + 2 is divisible by 3, 5, 6 and 9.',
        'LCM of 3, 5, 6, 9 = 2 × 3² × 5 = 90. So N = 90k − 2.',
        'Smallest four-digit: 90 × 12 = 1080, so N = 1078.',
      ],
      check: '1078 ÷ 9 = 119 remainder 7, as required. Seeing “same gap” turns a hard question into an easy one.',
    },
  ],

  // ---------------------------------------------------------------- level 4
  traps: [
    ['Forgetting 0 as a digit', 'In missing-digit questions, 0 is a valid digit unless it is the first digit.'],
    ['Ignoring “bigger than the remainder”', 'A divisor must be larger than the remainder it leaves. This cuts the count in most “how many divisors” questions.'],
    ['Mixing up HCF and LCM', 'Splitting into equal pieces is HCF (the answer is smaller than the numbers). Lining up again is LCM (the answer is bigger).'],
    ['Counting overlaps twice', 'In “how many are divisible by 2 or 3”, numbers divisible by 6 get counted in both. Subtract them once.'],
    ['Calculating the whole product', 'For a remainder, never multiply the big numbers out. Reduce after every step.'],
    ['Stopping at one prime', 'For the highest power of 35, 15 or 12, count every prime in it and take the smallest count.'],
  ],
  speed: 'Aim for under 90 seconds on easy and medium ones. If the tool isn’t clear after reading the question once, mark it and come back: these questions reward spotting, not grinding.',
}
