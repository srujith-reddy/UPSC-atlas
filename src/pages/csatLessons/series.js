// Lesson: number and letter series. Format: see ./index.js.

export default {
  title: 'Number and letter series',
  intro: 'A series hides a rule, and you find the missing term. Almost every number series uses one of five rules: a gap that grows, a multiplier that changes, a mix of × and +, squares and cubes, or two series woven together. This lesson gives you a fixed order to test them, so you never stare at a series without a plan.',

  basics: [
    {
      h: 'Step 1: look at the gaps',
      text: [
        'Write the difference between each pair of neighbours.',
        '3, 7, 11, 15: gaps 4, 4, 4. Next is 19.',
        '2, 3, 5, 8, 12: gaps 1, 2, 3, 4. Next gap 5, so 17.',
        'If the gaps themselves form a pattern (primes 2, 3, 5, 7 …, squares 1, 4, 9 …), that’s the rule.',
      ],
      check: { q: '1, 2, 4, 7, 11, ?', a: 'Gaps 1, 2, 3, 4. Next gap 5: 16.' },
    },
    {
      h: 'Step 2: if numbers grow fast, divide',
      text: [
        'If the numbers jump quickly, look at ratios: 3, 6, 12, 24 (× 2 each time).',
        'The multiplier can change: 20, 10, 10, 15, 30 is × 0.5, × 1, × 1.5, × 2. Next × 2.5 = 75.',
        'Or mix: × 3 + 1: 2, 7, 22, 67 …',
      ],
      check: { q: '1, 2, 6, 24, ?', a: '× 2, × 3, × 4. Next × 5 = 120.' },
    },
    {
      h: 'Step 3: squares and cubes',
      text: [
        'Squares: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100. Cubes: 1, 8, 27, 64, 125, 216.',
        'Watch for numbers near them: 2, 5, 10, 17 (squares + 1). 0, 7, 26, 63 (cubes − 1).',
      ],
      check: { q: '3, 8, 15, 24, ?', a: 'Squares − 1: 4−1, 9−1, 16−1, 25−1. Next 36 − 1 = 35.' },
    },
    {
      h: 'Step 4: two series woven together',
      text: [
        'If nothing works, read every other term. 3, 2, 7, 4, 13, 10 … The odd places (3, 7, 13) and even places (2, 4, 10) may each have their own rule.',
      ],
      check: { q: '1, 10, 2, 20, 3, 30, ?', a: 'Odd places 1, 2, 3; even places 10, 20, 30. Next is 4.' },
    },
    {
      h: 'Letter series: turn letters into numbers',
      text: [
        'Change letters to positions (A = 1 … Z = 26) and use the number rules.',
        'For repeating blocks (AB_CAB_C …), find the block length and fill the gaps so each block is the same.',
        'For growing blocks (A, AB, ABC, ABCD …), the k-th block has k letters. After n blocks there are n(n + 1)/2 letters.',
      ],
      check: { q: 'A, C, F, J, ?', a: 'Positions 1, 3, 6, 10: gaps 2, 3, 4. Next gap 5: 15 = O.' },
    },
  ],

  spot: {
    routine: [
      'Write the gaps between terms. Look for a pattern in them.',
      'If the numbers grow fast, try ratios.',
      'Check for squares and cubes.',
      'Then try alternate terms.',
      'Plug your answer back in to confirm the whole series fits.',
    ],
    cues: [
      ['Numbers rising slowly', 'Gaps', 'gaps'],
      ['Numbers rising very fast', 'Ratios or × and +', 'ratios'],
      ['Numbers near 1, 4, 9, 16 or 1, 8, 27', 'Squares and cubes', 'powers'],
      ['Up-and-down numbers', 'Alternate terms', 'alternate'],
      ['Letters with blanks repeating', 'Repeating block', 'blocks'],
      ['“which letter at the 100th place”, “middle term”', 'Count with n(n+1)/2', 'counting'],
    ],
  },

  tools: [
    {
      id: 'gaps', name: 'Gaps',
      when: 'Numbers rising or falling slowly.',
      steps: ['Write the gaps.', 'If the gaps aren’t constant, write the gaps of the gaps (second gaps).', 'Look for primes, odd numbers, squares in the gaps.'],
      eg: '5, 6, 9, 14, 21: gaps 1, 3, 5, 7. Next gap 9: 30.',
    },
    {
      id: 'ratios', name: 'Ratios, or × and +',
      when: 'Numbers growing fast.',
      steps: ['Divide each term by the one before.', 'If ratios form a pattern (×1, ×1.5, ×2 …), continue it.', 'If not, try ×k then +c: check 2 → 7 → 22 for ×3 + 1.'],
      eg: '1, 3, 7, 15, 31: × 2 + 1 each time. Next 63.',
    },
    {
      id: 'powers', name: 'Squares and cubes',
      when: 'Numbers near squares or cubes, or quickly growing.',
      steps: ['Compare each term with n² or n³.', 'Look for n² ± something or n³ + n² and so on.', 'Second gaps that rise by a fixed step (6, 12, 18) suggest cubes.'],
      eg: '2, 12, 36, 80, 150: 1×2, 4×3, 9×4, 16×5, 25×6 = n² × (n + 1). Next 36 × 7 = 252.',
    },
    {
      id: 'alternate', name: 'Alternate terms',
      when: 'The series goes up and down.',
      steps: ['Split into odd-place and even-place terms.', 'Find each one’s rule.', 'Continue the right one for the missing place.'],
      eg: '2, 20, 4, 18, 6, 16: odd 2, 4, 6; even 20, 18, 16. Next (odd place) 8.',
    },
    {
      id: 'blocks', name: 'Repeating block',
      when: 'Letter strings with blanks.',
      steps: ['Guess the block length from the visible letters.', 'Write the string in rows of that length.', 'Each column should be the same letter. Fill the blanks.'],
      eg: 'ab_ab_ab_: block “abc”. Blanks: c, c, c.',
    },
    {
      id: 'counting', name: 'Count with n(n + 1)/2',
      when: 'Growing blocks; finding the k-th letter.',
      steps: ['Blocks of length 1, 2, 3 …: after n blocks, n(n + 1)/2 letters.', 'Find the largest n with n(n + 1)/2 below the place you need.', 'Count on into the next block.'],
      eg: 'A, AB, ABC, …: the 20th letter: after 5 blocks there are 15 letters, so the 20th is the 5th letter of block 6: E.',
    },
  ],

  ladder: [
    {
      id: 'csat-2026-A-057', answer: 'd', level: 'Easy', tool: 'gaps',
      notice: 'The rule is given: each number is the sum of the two before it.',
      steps: ['4, 7, then 4 + 7 = 11, 7 + 11 = 18, 11 + 18 = 29, 18 + 29 = 47.', 'The sixth number is 47.'],
      check: 'Count terms: 4 (1st), 7 (2nd), 11, 18, 29, 47 (6th).',
    },
    {
      id: 'csat-2019-A-048', answer: 'c', level: 'Easy', tool: 'gaps',
      notice: 'Falling slowly: look at the gaps.',
      steps: ['Gaps: 3, 5, 7, 11, 13. These are primes.', 'Next prime: 17.', '93 − 17 = 76.'],
      check: 'The gaps skip 9: they are primes, not odd numbers.',
    },
    {
      id: 'csat-2025-A-060', answer: 'c', level: 'Easy', tool: 'gaps',
      notice: 'Rising slowly: gaps.',
      steps: ['Gaps: 2, 3, 5, 7. Primes again.', 'Next gaps: 11 and 13.', '18 + 11 = 29; 29 + 13 = 42 ✓.'],
      check: 'The last term (42) confirms the answer. Always check with it.',
    },
    {
      id: 'csat-2022-A-004', answer: 'd', level: 'Medium', tool: 'ratios',
      notice: 'The numbers fall then rise fast: try ratios.',
      steps: ['20 → 10: × 0.5. 10 → 10: × 1. 10 → 15: × 1.5. 15 → 30: × 2. 30 → 75: × 2.5.', 'Next: × 3. 75 × 3 = 225.'],
      check: 'The multiplier grows by 0.5 each time.',
    },
    {
      id: 'csat-2025-A-036', answer: 'b', level: 'Medium', tool: 'ratios',
      notice: 'Same kind of series as above, with the missing term near the start.',
      steps: ['From 12: × 1.5 = 18, × 2 = 36, × 2.5 = 90. The multiplier grows by 0.5.', 'Going back: X → 12 is × 1, and 24 → X is × 0.5.', 'X = 12.'],
      check: '24 × 0.5 = 12 and 12 × 1 = 12 ✓.',
    },
    {
      id: 'csat-2021-A-050', answer: 'c', level: 'Medium', tool: 'ratios',
      notice: 'Each term is a bit more than 3 times the last: try × 3 + 1.',
      steps: ['2 × 3 + 1 = 7. 7 × 3 + 1 = 22. 22 × 3 + 1 = 67. 67 × 3 + 1 = 202.', 'X = 202 × 3 + 1 = 607.', 'Check: 607 × 3 + 1 = 1,822 ✓.'],
      check: 'The last term confirms 607.',
    },
    {
      id: 'csat-2022-A-075', answer: 'b', level: 'Medium', tool: 'powers',
      notice: 'Growing fast and unevenly. Try squares.',
      steps: ['2 = 1 × 2, 12 = 4 × 3, 36 = 9 × 4, 80 = 16 × 5, 150 = 25 × 6.', 'Pattern: n² × (n + 1).', 'Next: 36 × 7 = 252.'],
      check: 'Second gaps: 14, 20, 26, 32: rising by 6, a sign of a cubic rule ✓.',
    },
    {
      id: 'csat-2024-A-079', answer: 'b', level: 'Hard', tool: 'powers',
      notice: 'Fast, uneven growth again. Check gaps of gaps.',
      steps: ['Gaps: 11, 25, 45. Second gaps: 14, 20. Rising by 6.', 'Next second gap 26, so next gap 45 + 26 = 71: 84 + 71 = 155.', 'Then 32, gap 103: 155 + 103 = 258 ✓.'],
      check: 'Also n³ + n(n + 1): 125 + 30 = 155.',
    },
    {
      id: 'csat-2022-A-029', answer: 'c', level: 'Hard', tool: 'counting',
      notice: 'Blocks A, AB, ABC, ABCD … growing by one letter. Count letters with n(n + 1)/2.',
      steps: ['After 13 blocks: 13 × 14 ÷ 2 = 91 letters.', 'Block 14 (A to N) starts at place 92.', 'Place 100 is the 9th letter of block 14: I.'],
      check: 'After 14 blocks there are 105 letters, so place 100 is inside block 14 ✓.',
    },
    {
      id: 'csat-2023-A-055', answer: 'b', level: 'Hard', tool: 'counting',
      notice: 'Z twice, Y three times, X four times … Find the total, then the middle place.',
      steps: ['The k-th letter from Z appears k + 1 times. A (26th) appears 27 times.', 'Total = (2 + 3 + … + 27) = 377. The middle is place 189.', 'After the first 18 letters: (1 + 2 + … + 18) + 18 = 171 + 18 = 189.', 'So place 189 is the last copy of the 18th letter from Z: I.'],
      check: 'Counting back from Z: Z, Y, X, W, V, U, T, S, R, Q, P, O, N, M, L, K, J, I. I is 18th.',
    },
  ],

  traps: [
    ['Stopping too early', 'Check your rule against every term, including the last.'],
    ['Odd numbers vs primes', 'Gaps 3, 5, 7, 11 are primes. Odd numbers would include 9.'],
    ['Forgetting to try ratios', 'If the gaps grow fast and unevenly, try dividing.'],
    ['Miscounting letters', 'Use EJOTY (5, 10, 15, 20, 25) to find positions quickly.'],
  ],
  speed: 'Give a series 45 to 60 seconds. If the gaps, ratios and squares checks all fail, try alternate terms; if that fails too, move on.',
}
