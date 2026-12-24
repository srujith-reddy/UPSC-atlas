// Lesson: number system and properties. Format: see ./index.js.

export default {
  title: 'Number system and properties',
  intro: 'These questions test how numbers behave: odd and even, fractions, negatives, squares, numbers between 0 and 1. They need very little calculation. If you know a handful of rules, most of them take under a minute.',

  basics: [
    {
      h: 'Kinds of numbers',
      text: [
        'Natural numbers: 1, 2, 3, … (counting numbers). Whole numbers: 0, 1, 2, 3, … (natural numbers plus 0).',
        'Integers: … −3, −2, −1, 0, 1, 2, 3, … (whole numbers and their negatives).',
        'Fractions like 3/4 and decimals like 0.75 are not integers. “Real numbers” means every number on the number line, including √2.',
        'Read carefully: “natural numbers” means 0 is not allowed; “integers” means negatives are allowed. Many questions turn on this one word.',
      ],
      check: { q: 'Is 0 a natural number? Is −5 an integer?', a: '0 is not a natural number (it is a whole number). −5 is an integer.' },
    },
    {
      h: 'Odd and even',
      table: [
        ['Odd + odd', 'Even (3 + 5 = 8)'],
        ['Even + even', 'Even (4 + 6 = 10)'],
        ['Odd + even', 'Odd (3 + 4 = 7)'],
        ['Odd × odd', 'Odd (3 × 5 = 15)'],
        ['Anything × even', 'Even (3 × 4 = 12)'],
      ],
      text: ['Subtraction follows the same rules as addition. A product is odd only if every number in it is odd. One even number makes the whole product even.'],
      check: { q: 'Is 7 × 9 × 11 × 4 odd or even?', a: 'Even. One even number (4) is enough.',
        paper: [
          ['O × O × O × E = E', 'one even makes it even'],
          { ans: 'even' },
        ],
      },
    },
    {
      h: 'Numbers between 0 and 1 shrink when multiplied',
      text: [
        'Take x = 0.5. Then x² = 0.25 and x³ = 0.125. Each power is smaller.',
        'But √0.25 = 0.5, which is bigger than 0.25. Square roots of numbers between 0 and 1 are bigger than the number.',
        'For numbers bigger than 1 it is the opposite: 2² = 4 is bigger than 2, and √4 = 2 is smaller than 4.',
        'Easy way to test any claim: put in x = 1/4 (or 0.5) and check.',
      ],
      check: { q: 'If x = 0.36, which is bigger, x or √x?', a: '√0.36 = 0.6, which is bigger than 0.36.',
        paper: [
          '√0.36 = 0.6',
          '0.6 > 0.36',
          { ans: '√x is bigger' },
        ],
      },
    },
    {
      h: 'Fractions and recurring decimals',
      text: [
        'A recurring decimal turns into a fraction like this: 0.333… = 3/9 = 1/3. 0.2727… = 27/99 = 3/11. Put the repeating digits over the same number of 9s.',
        'If something sits before the repeat, add it: 1.2727… = 1 + 27/99 = 1 + 3/11 = 14/11.',
        'Adding the same positive number to the top and bottom of a proper fraction (smaller than 1) makes it bigger, closer to 1: 1/2 → (1+1)/(2+1) = 2/3.',
      ],
      check: { q: 'Write 0.444… as a fraction.', a: '4/9.',
        paper: [
          'x = 0.444…',
          '10x = 4.444…',
          'subtract: 9x = 4',
          { ans: 'x = {4/9}' },
        ],
      },
    },
    {
      h: 'Squares, and the difference of two squares',
      text: [
        'Know the squares up to 30 by heart: 11² = 121, 12² = 144, 13² = 169, …, 25² = 625, 30² = 900. And cubes up to 10: 2³ = 8, 3³ = 27, 4³ = 64, 5³ = 125.',
        'a² − b² = (a − b) × (a + b). Example: 13² − 12² = 1 × 25 = 25. Check: 169 − 144 = 25. ✓',
        'This turns “difference of squares is 63” into “two numbers that multiply to 63”.',
      ],
      check: { q: 'What is 51² − 49²?', a: '(51 − 49) × (51 + 49) = 2 × 100 = 200.',
        paper: [
          'a² − b² = (a − b)(a + b)',
          '(51 − 49) × (51 + 49) = 2 × 100',
          { ans: '200' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Note the kind of number allowed: natural, whole, integer (negatives!), or real.',
      'If the question says “odd”, “even” or “definitely”, use the odd/even table.',
      'If it gives ranges (“x is between 4 and 8”), think of the extreme values.',
      'For “always true” claims, look for one example that breaks them. One counter-example is enough to say “not always”.',
    ],
    cues: [
      ['“odd”, “even”, “definitely even”', 'Odd/even rules', 'parity'],
      ['“x is between 0 and 1”, x² vs x vs √x', 'Test with x = 1/4', 'small'],
      ['“between”, “maximum”, “minimum” with ranges for x and y', 'Use the end values', 'ranges'],
      ['“difference of squares”, x² − y²', '(x − y)(x + y)', 'squares'],
      ['A recurring decimal like 1.2727…', 'Repeat over 9s', 'decimals'],
      ['“consecutive numbers”, “mean of consecutive odd numbers”', 'The middle number is the average', 'consecutive'],
      ['“of 120 people, 80 are … and 70 are …, how many are both”', 'Overlap: at least A + B − total', 'overlap'],
      ['Trees, plants or poles “at equal distance”', 'Count the gaps, not the poles', 'gaps'],
    ],
  },

  tools: [
    {
      id: 'parity', name: 'Odd/even rules',
      when: 'Statements about whether an expression is odd or even.',
      steps: ['Mark each letter odd (O) or even (E).', 'Work out each bracket: O − E = O, O + O = E, and so on.', 'A product is even if any part is even. It is odd only if all parts are odd.', 'A square has the same type as the number: odd² is odd, even² is even.'],
      eg: 'p is odd and r is even. Is (p − r)² × r odd or even?',
      paper: [
        'p − r → O − E = O',
        'O × O = O',
        'O × E = E',
        { ans: 'even' },
      ],
    },
    {
      id: 'small', name: 'Numbers between 0 and 1',
      when: 'Comparing x, x², x³ and √x for 0 < x < 1.',
      steps: ['Pick an easy number: x = 1/4.', 'Work out each: x² = 1/16, x³ = 1/64, √x = 1/2.', 'Compare. Powers get smaller; the square root gets bigger.'],
      eg: 'For x between 0 and 1, is x³ < x² < x < √x?',
      paper: [
        'try x = {1/4}',
        { grid: [['x³', 'x²', 'x', '√x'], ['1/64', '1/16', '1/4', '1/2']] },
        'getting bigger, left to right ✓',
        { ans: 'yes' },
      ],
    },
    {
      id: 'ranges', name: 'Use the end values',
      when: 'x and y lie in ranges and you need the largest or smallest value of an expression.',
      steps: ['For x + y: largest = largest x + largest y.', 'For x − y: largest = largest x − smallest y; smallest = smallest x − largest y.', 'For a product of two numbers with a fixed sum, the product is largest when the two are equal (or as close as possible).', 'With negatives allowed, check the ends too: squares make negatives positive.'],
      eg: '4 ≤ x ≤ 8 and 2 ≤ y ≤ 7. Find the largest x + y and the smallest x − y.',
      paper: [
        ['largest x + y: 8 + 7 = 15', 'big + big'],
        ['smallest x − y: 4 − 7 = −3', 'small − big'],
        { ans: '15 and −3' },
      ],
    },
    {
      id: 'squares', name: 'Difference of squares',
      when: 'x² − y² equals a number.',
      steps: ['Write x² − y² = (x − y)(x + y).', 'List the ways to split the number into two factors, small × big.', 'Both factors must be odd or both even (so x and y come out whole). Each good pair gives one answer.'],
      eg: 'For which natural numbers is x² − y² = 15?',
      paper: [
        '(x − y)(x + y) = 15',
        { row: [
          [
            '1 × 15',
            'x = {1 + 15/2} = 8',
            'y = 8 − 1 = 7',
          ],
          [
            '3 × 5',
            'x = {3 + 5/2} = 4',
            'y = 4 − 3 = 1',
          ],
        ] },
        { ans: '(8, 7) and (4, 1)' },
      ],
    },
    {
      id: 'decimals', name: 'Recurring decimals',
      when: 'Turning a repeating decimal into a fraction.',
      steps: ['Take the repeating block (e.g. 27).', 'Put it over as many 9s as it has digits: 27/99.', 'Simplify, then add any whole number part.'],
      eg: 'Write 2.666… as a fraction.',
      paper: [
        '0.666… = {6/9} = {2/3}',
        '2 + {2/3} = {8/3}',
        { ans: '{8/3}' },
      ],
    },
    {
      id: 'consecutive', name: 'Consecutive numbers',
      when: 'A run of numbers that go up by the same step (1, 2 for odd numbers, and so on).',
      steps: ['The average of the run is the middle number.', 'Sum = middle number × how many numbers.', 'For an even count, the average is halfway between the two middle numbers.', 'Remember negatives and 0 if the question says “integers”.'],
      eg: 'Five consecutive numbers add up to 100. What are they?',
      paper: [
        'middle: 100 ÷ 5 = 20',
        { slots: ['18', '19', '20', '21', '22'], under: ['', '', 'middle', '', ''] },
        '18 + 19 + 20 + 21 + 22 = 100 ✓',
        { ans: '18 to 22' },
      ],
    },
    {
      id: 'overlap', name: 'Overlap: at least and at most',
      when: 'Two groups inside one total, and you need how many are in both.',
      steps: ['At least in both = A + B − total (if this is negative, at least 0).', 'At most in both = the smaller of A and B.'],
      eg: 'In a class of 50, 30 play cricket and 35 play football. How many play both?',
      paper: [
        ['least: 30 + 35 − 50 = 15', 'they can’t all fit apart'],
        ['most: 30', 'all cricket players also play football'],
        { ans: '15 to 30' },
      ],
    },
    {
      id: 'gaps', name: 'Count the gaps',
      when: 'Poles, plants or trees in a line at equal distances.',
      steps: ['n things in a line have n − 1 gaps between them.', 'Gap length = total length ÷ number of gaps.', 'Distance from the 1st to the k-th thing = (k − 1) gaps.'],
      eg: '11 poles stand over 100 m. How far is it from the 1st pole to the 4th?',
      paper: [
        { draw: { w: 250, h: 62, lines: [[15, 40, 235, 40], [15, 22, 15, 40], [70, 22, 70, 40], [125, 22, 125, 40], [180, 22, 180, 40], [235, 22, 235, 40]], text: [[15, 16, '1'], [70, 16, '2'], [125, 16, '3'], [180, 16, '4'], [235, 16, '…'], [42, 57, '10'], [97, 57, '10'], [152, 57, '10']] } },
        '11 poles → 10 gaps',
        '100 ÷ 10 = 10',
        ['3 × 10 = 30', '1st to 4th = 3 gaps'],
        { ans: '30 m' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2025-A-079', answer: 'a', level: 'Easy', tool: 'small',
      notice: 'x is between 0 and 1, and they compare powers and a square root. Test with x = 1/4.',
      paper: [
        'try x = {1/4}',
        { grid: [['x³', 'x²', 'x', '√x'], ['1/64', '1/16', '1/4', '1/2']] },
        'I.  x² > x³ ✓',
        ['II.  x > √x ✗', '1/4 is less than 1/2'],
        { ans: '(a) I only' },
      ],
      steps: ['x = 1/4: x² = 1/16, x³ = 1/64, √x = 1/2.', 'I: x² > x³ means 1/16 > 1/64. True.', 'II: x > √x means 1/4 > 1/2. False.', 'So I only.'],
      check: 'Try another value, x = 0.5: x² = 0.25 > x³ = 0.125, and 0.5 < √0.5 ≈ 0.71. Same result.',
    },
    {
      id: 'csat-2022-A-026', answer: 'b', level: 'Easy', tool: 'gaps',
      notice: 'Plants at equal distance on a road: count the gaps, not the plants.',
      paper: [
        { draw: { w: 250, h: 62, lines: [[15, 40, 235, 40], [15, 22, 15, 40], [70, 22, 70, 40], [125, 22, 125, 40], [180, 22, 180, 40], [235, 22, 235, 40]], text: [[15, 16, '1'], [70, 16, '2'], [125, 16, '3'], [180, 16, '4'], [235, 16, '5'], [42, 57, '10.1'], [97, 57, '10.1'], [152, 57, '10.1'], [207, 57, '10.1']] } },
        '101 plants → 100 gaps',
        ['1010 ÷ 100 = 10.1', '1.01 km = 1010 m'],
        '5 plants → 4 gaps',
        '4 × 10.1 = 40.4',
        { ans: '(b) 40.4 m' },
      ],
      steps: ['101 plants have 100 gaps.', '1.01 km = 1,010 m, so each gap is 1,010 ÷ 100 = 10.1 m.', '5 consecutive plants have 4 gaps between them: 4 × 10.1 = 40.4 m.'],
      check: 'The trap answers are 50.5 m (5 gaps) and 40 m (10 m gaps). Gaps = plants − 1.',
    },
    {
      id: 'csat-2020-A-053', answer: 'b', level: 'Easy', tool: 'decimals',
      notice: 'A recurring decimal: put the repeating block over 9s.',
      paper: [
        'x = 1.2727…',
        '100x = 127.2727…',
        'subtract: 99x = 126',
        ['x = {126/99} = {14/11}', 'cut by 9'],
        { ans: '(b) {14/11}' },
      ],
      steps: ['1.2727… = 1 + 0.2727…', '0.2727… = 27/99 = 3/11.', '1 + 3/11 = 14/11.'],
      check: '14 ÷ 11 = 1.2727… ✓ (127/99 would be 1.2828…).',
    },
    {
      id: 'csat-2024-A-039', answer: 'd', level: 'Medium', tool: 'parity',
      notice: 'Odd and even letters, and statements about “even” and “odd”. Mark each letter O or E.',
      paper: [
        'p, q = O and r, s = E',
        '1.  (O − E)² × (O × E) = O × E = E ✓',
        '2.  (O − E) × O × E = O × E = E ✓',
        '3.  (O + E)² × (O + E) = O × O = O ✓',
        { ans: '(d) all three' },
      ],
      steps: ['p, q are odd (O); r, s are even (E).', '1: (p − r) = O − E = O, squared still O. qs = O × E = E. O × E = even. True.', '2: (q − s) = O. q² = O. s = E. O × O × E = even. True.', '3: (q + r) = O, squared O. (p + s) = O. O × O = odd. True.', 'All three are correct.'],
      check: 'Quick test with numbers p = 1, q = 3, r = 2, s = 4: statement 3 gives (5)² × 5 = 125, odd. ✓',
    },
    {
      id: 'csat-2021-A-035', answer: 'd', level: 'Medium', tool: 'overlap',
      notice: 'Two groups (Indians, English speakers) inside a total of 120: an overlap question.',
      paper: [
        { venn: { names: ['Indians 80', 'English 70'], n: ['', '?', ''] } },
        ['80 + 70 = 150', 'only 120 people'],
        ['150 − 120 = 30', 'must be in both, at least'],
        ['all 70 could be Indian too', 'so it can be more'],
        { ans: '(d) 30 or more' },
      ],
      steps: ['Indians: 80. English speakers: 70. Total: 120.', 'At least 80 + 70 − 120 = 30 people must be both.', 'It can be more (all 70 English speakers could be Indian).', 'So 30 or more.'],
      check: 'The 40 foreigners can account for at most 40 English speakers, so at least 30 of the 70 must be Indian.',
    },
    {
      id: 'csat-2020-A-075', answer: 'a', level: 'Medium', tool: 'squares',
      notice: '“Difference of whose squares is 63”: write it as (x − y)(x + y) = 63.',
      paper: [
        'x² − y² = 63 → (x − y)(x + y) = 63',
        { grid: [['x − y', 'x + y', 'x', 'y'], ['1', '63', '32', '31'], ['3', '21', '12', '9'], ['7', '9', '8', '1']] },
        'add the two and halve → x',
        { ans: '(a) 3 pairs' },
      ],
      steps: ['Split 63 into two factors: 1 × 63, 3 × 21, 7 × 9.', '1 × 63: x − y = 1, x + y = 63, so x = 32, y = 31.', '3 × 21: x = 12, y = 9.', '7 × 9: x = 8, y = 1.', 'Three pairs.'],
      check: '8² − 1² = 64 − 1 = 63 ✓. All factors of 63 are odd, so every split works.',
    },
    {
      id: 'csat-2017-A-035', answer: 'a', level: 'Medium', tool: 'consecutive',
      notice: 'Consecutive odd numbers and a mean: the mean is the middle number.',
      paper: [
        { slots: ['35', '37', '39', '41', '43'], under: ['1st', '', 'mean', '', '5th'] },
        '13 numbers → the middle is the 7th',
        '7th: 35 + 6 × 2 = 47',
        { ans: '(a) 47' },
      ],
      steps: ['The mean of the first five is 39, so the 3rd number is 39.', 'The numbers go up by 2: 35, 37, 39, 41, …', 'Thirteen numbers: the middle one is the 7th = 35 + 6 × 2 = 47.', 'So the mean of all thirteen is 47.'],
      check: 'The 13th number is 35 + 12 × 2 = 59, and (35 + 59) ÷ 2 = 47. ✓',
    },
    {
      id: 'csat-2020-A-014', answer: 'b', level: 'Hard', tool: 'consecutive',
      notice: 'A page is torn out and the sum of the rest is 195. First find how many pages the booklet had, using 1 + 2 + … + n.',
      paper: [
        'sum 1 to n = {n(n + 1)/2}',
        ['{19 × 20/2} = 190 ✗', 'less than 195'],
        '{20 × 21/2} = 210 ✓',
        ['210 − 195 = 15', 'on the torn page'],
        'odd first, then even → 7 + 8 = 15',
        { ans: '(b) 7, 8' },
      ],
      steps: ['1 + 2 + … + n = n × (n + 1) ÷ 2. This must be a bit more than 195.', 'n = 19: 190, too small. n = 20: 210.', 'The torn page held 210 − 195 = 15.', 'One sheet has two numbers, an odd then an even: 7 and 8 add to 15.'],
      check: 'With n = 21 the missing sum would be 36, which no sheet (odd + next even) gives. So n = 20.',
    },
    {
      id: 'csat-2022-A-078', answer: 'c', level: 'Hard', tool: 'consecutive',
      notice: '“Consecutive integers”: integers include 0 and negatives. Don’t stop at positive numbers.',
      paper: [
        '1 + 2 + 3 = 6',
        '1 × 2 × 3 = 6 ✓',
        '−1, 0, 1 → sum 0, product 0 ✓',
        '−3, −2, −1 → sum −6, product −6 ✓',
        '2 + 3 + 4 = 9',
        ['2 × 3 × 4 = 24 ✗', 'bigger ones never match'],
        { ans: '(c) three' },
      ],
      steps: ['Positive: 1 + 2 + 3 = 6 and 1 × 2 × 3 = 6. ✓', 'With 0: −1 + 0 + 1 = 0 and −1 × 0 × 1 = 0. ✓', 'Negative: −3 + (−2) + (−1) = −6 and (−3) × (−2) × (−1) = −6. ✓', 'Three possibilities.'],
      check: 'The word “integers” is the whole question. With natural numbers there would be only one.',
    },
    {
      id: 'csat-2025-A-076', answer: 'c', level: 'Hard', tool: 'ranges',
      notice: 'p + q = 10 is fixed and they want the largest product. A fixed sum gives the largest product when the numbers are equal.',
      paper: [
        { row: [
          [
            '__Value I__',
            '1 × 9 = 9',
            '4 × 6 = 24',
            ['5 × 5 = 25', 'largest'],
          ],
          [
            '__Value II__',
            '−6 × 16 = −96',
            '14 × −4 = −56',
            ['5 × 5 = 25', 'still largest'],
          ],
        ] },
        { ans: '(c) equal' },
      ],
      steps: ['Value I (positive integers): p = q = 5 gives 25, the largest.', 'Value II: negatives are now allowed (p ≥ −6, q ≥ −4).', 'Negatives only make the product negative: p = −6, q = 16 gives −96.', 'So the largest is still 5 × 5 = 25. Value I = Value II.'],
      check: 'Allowing more values can’t lower a maximum; here it doesn’t raise it either.',
    },
  ],

  traps: [
    ['Ignoring negatives and 0', '“Integers” includes 0 and negatives. “Natural numbers” does not include 0. Check every time.'],
    ['Counting plants, not gaps', 'n things in a line have n − 1 gaps.'],
    ['Trusting one example for “always”', 'One example can prove “not always”, but can’t prove “always”. For “always”, use the rule.'],
    ['Thinking squares always grow', 'Between 0 and 1, squares shrink and square roots grow.'],
    ['Reading “at least” as “exactly”', 'In overlap questions, A + B − total is the minimum, not the answer.'],
  ],
  speed: 'Most of these need almost no arithmetic. Aim for 60 seconds. If you are doing long calculations, you have probably missed a rule.',
}
