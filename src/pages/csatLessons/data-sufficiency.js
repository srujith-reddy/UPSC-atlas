// Lesson: data sufficiency. Format: see ./index.js.

export default {
  title: 'Data sufficiency',
  intro: 'Data sufficiency doesn’t ask for the answer. It asks whether the given facts are enough to find it. That changes how you work: you stop as soon as you know whether an answer is fixed, and you look for two different cases that fit. Since 2021 this has been 5 to 6 questions a paper, so it is worth learning properly.',

  basics: [
    {
      h: 'What the question is really asking',
      text: [
        'You get a question and two statements. You don’t need the final answer. You need to decide: can it be found from statement I alone, from II alone, from both together, or not at all?',
        'Example: “What is Ravi’s age?” I: Ravi is 5 years older than Sita. II: Sita is 20. I alone: no (Sita’s age unknown). II alone: no. Together: 25. So “both together”.',
      ],
      check: { q: '“Is x positive?” I: x² = 9. Enough?', a: 'No. x could be 3 or −3.',
        paper: [
          'x² = 9 → x = 3 or −3',
          ['3 → yes, −3 → no', 'two answers'],
          { ans: 'not enough' },
        ],
      },
    },
    {
      h: '“Enough” means exactly one answer',
      text: [
        'A statement is enough when it leaves exactly one possible answer.',
        'For a yes/no question, “always yes” and “always no” are both enough. A definite “no” is still an answer.',
        'If two different cases fit and give different answers, it is not enough.',
      ],
      check: { q: '“Is n even?” I: n is a multiple of 4. Enough?', a: 'Yes: every multiple of 4 is even. Always yes.',
        paper: [
          ['4, 8, 12, 16 …', 'all even'],
          'always “yes”',
          { ans: 'enough' },
        ],
      },
    },
    {
      h: 'Read the four options every time',
      text: [
        'UPSC changes the wording of the options between years. Usually (a) one statement alone, (b) either alone, (c) both together, (d) not even both.',
        'But in 2025 some questions had (d) as “can be answered even without the statements”. Read the options before you mark.',
      ],
      check: { q: 'If each statement alone gives the answer, which option is it?', a: '“Either statement alone” (usually b).',
        paper: [
          { grid: [['I alone', 'II alone', 'option'], ['✓', '✗', 'one of them alone'], ['✓', '✓', '((either alone))']] },
          { ans: 'either alone' },
        ],
      },
    },
    {
      h: 'Finding a counter-example',
      text: [
        'To show a statement is not enough, find two cases that both fit it but give different answers.',
        'Try simple numbers: 0, 1, −1, a fraction like 1/2, equal values, and swapped values.',
        'Example: “Is p > q?” given p × q > 0. Try p = 3, q = 1 (yes) and p = 1, q = 3 (no). Not enough.',
      ],
      check: { q: '“Is x > y?” given x² > y². Enough?', a: 'No. x = 3, y = 1 gives yes; x = −3, y = 1 gives no.',
        paper: [
          ['x = 3, y = 1 → 9 > 1 ✓ → x > y', 'yes'],
          ['x = −3, y = 1 → 9 > 1 ✓ → x < y', 'no'],
          { ans: 'not enough' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Read the question line. Is it a value (“what is …?”) or yes/no (“is …?”)?',
      'Check statement I alone. Try to break it with two cases.',
      'Then statement II alone, forgetting statement I completely.',
      'Only if neither works alone, combine them.',
      'Read all four options and match your finding to the right one.',
    ],
    cues: [
      ['Any “Statement I … Statement II …” question', 'The four-box method', 'boxes'],
      ['Questions about signs, sizes, integers', 'Try tricky numbers', 'numbers'],
      ['Shares, averages, equations', 'Count the unknowns', 'equations'],
      ['Family members, positions', 'Draw it, then look for gaps', 'draw'],
      ['A statement whose content repeats the question', 'Simplify the question first', 'simplify'],
    ],
  },

  tools: [
    {
      id: 'boxes', name: 'The four-box method',
      when: 'Every data sufficiency question.',
      steps: ['Box 1: I alone. Enough or not?', 'Box 2: II alone (forget I). Enough or not?', 'If both are enough: “either alone”. If one: “one alone”.', 'If neither: try both together. Enough: “both together”. Not enough: “not even both”.'],
      eg: 'How much did A earn? I: A earned twice what B did. II: B earned ₹500.',
      paper: [
        ['I:  A = 2B', 'B not known ✗'],
        ['II:  B = 500', 'A not known ✗'],
        'I + II:  2 × 500 = 1000 ✓',
        { ans: 'both together' },
      ],
    },
    {
      id: 'numbers', name: 'Try tricky numbers',
      when: 'Questions about signs, sizes, odd/even.',
      steps: ['Test a normal case (3, 5).', 'Test negatives (−2), zero, fractions (1/2), and equal values.', 'If two allowed cases give different answers, the statement is not enough.'],
      eg: 'Is a > b? You are told that a² > b².',
      paper: [
        'a = 3, b = 2 → 9 > 4 ✓ → yes',
        'a = −3, b = 2 → 9 > 4 ✓ → no',
        { ans: 'not enough' },
      ],
    },
    {
      id: 'equations', name: 'Count the unknowns',
      when: 'Shares, prices, averages.',
      steps: ['Write what is unknown.', 'Each independent fact (equation) pins down one unknown.', 'You need as many independent facts as unknowns (fewer if the question asks only for a ratio or a comparison).'],
      eg: 'X gets 1/2 of the total and Y gets 1/3. Who gets the least?',
      paper: [
        'X = {1/2}, Y = {1/3}',
        ['Z = 1 − {1/2} − {1/3} = {1/6}', 'the rest is fixed'],
        { slots: ['3', '2', '1'], under: ['X', 'Y', 'Z'] },
        { ans: 'Z' },
      ],
    },
    {
      id: 'draw', name: 'Draw it, then look for gaps',
      when: 'Relations, positions, groups.',
      steps: ['Draw what each statement says.', 'Look for anything still unknown (a gender, a direction).', 'If the gap changes the answer, it is not enough.'],
      eg: 'How is Q related to P? You are told that M is P’s mother, and that Q and M have the same parents.',
      paper: [
        { tree: { nodes: { G: [1, 0, '?'], M: [0, 1, 'f'], Q: [2, 1, '?'], P: [0, 2, '?'] }, couples: [], kids: [['G', ['M', 'Q']], ['M', ['P']]] } },
        'Q man → uncle',
        ['Q woman → aunt', 'not told which'],
        { ans: 'not enough' },
      ],
    },
    {
      id: 'simplify', name: 'Simplify the question first',
      when: 'The question has an expression or a hidden fact.',
      steps: ['Rewrite the expression in its simplest form.', 'Ask what that simple form needs.', 'Then check the statements against it.'],
      eg: 'Is (p + q)² − 4pq positive? You are told that p and q are different.',
      paper: [
        'p² + 2pq + q² − 4pq',
        '= p² − 2pq + q² = (p − q)²',
        'p ≠ q → square is more than 0 ✓',
        { ans: 'enough: yes' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2024-A-060', answer: 'c', level: 'Easy', tool: 'boxes',
      notice: 'Time = size ÷ rate. Each statement gives one of the two.',
      paper: [
        'time = {size/rate}',
        'I:  size only ✗',
        'II:  rate only ✗',
        ['I + II:  {12 MB/2.4 KB per s} → one value ✓', 'no need to work it out'],
        { ans: '(c) both together' },
      ],
      steps: ['I alone: only the size. Not enough.', 'II alone: only the rate. Not enough.', 'Together: time = 12 MB ÷ 2.4 KB/s. A definite value.', 'So (c): both together.'],
      check: 'You don’t have to calculate the time. Knowing it can be found is enough.',
    },
    {
      id: 'csat-2025-A-074', answer: 'b', level: 'Easy', tool: 'simplify',
      notice: 'Simplify the expression first: (p + q)² − 4pq = (p − q)².',
      paper: [
        '(p + q)² − 4pq = (p − q)²',
        '+ve if p ≠ q, zero if p = q',
        ['I:  p < q → not equal ✓', 'yes'],
        ['II:  p > q → not equal ✓', 'yes'],
        { ans: '(b) either alone' },
      ],
      steps: ['(p − q)² is positive whenever p ≠ q, and zero when p = q.', 'I: p < q, so p ≠ q. Yes, positive. Enough.', 'II: p > q, so p ≠ q. Enough.', 'Each works alone: (b).'],
      check: 'Without simplifying, this looks hard. One line of algebra makes it easy.',
    },
    {
      id: 'csat-2024-A-066', answer: 'd', level: 'Easy', tool: 'numbers',
      notice: 'The number of students. Do the statements give any count at all?',
      paper: [
        'make two classes that fit everything:',
        '50, 60, 70 → average {180/3} = 60',
        '50, 60, 60, 60, 70 → average {300/5} = 60',
        'I ✓ and II ✓ for both classes',
        ['3 students or 5 students?', 'no single answer'],
        { ans: '(d) not even both' },
      ],
      steps: ['I: highest 70, lowest 50. A class of 3 (50, 60, 70) or 5 (50, 60, 60, 60, 70) fits. Not enough.', 'II: removing the top and bottom doesn’t change the average. This happens whenever they average 60. Both examples fit again.', 'Together: still both examples fit.', 'So (d): not even both.'],
      check: 'Two different class sizes fit everything, so the count isn’t fixed.',
    },
    {
      id: 'csat-2024-A-064', answer: 'c', level: 'Medium', tool: 'numbers',
      notice: 'Unique values of x and y. List what each statement allows.',
      paper: [
        ['I:  {3/1}, {6/2}, {5/1} …', 'many ✗'],
        'II:  xy = 12:',
        { grid: [['x', '12', '1', '6', '2', '4', '3'], ['y', '1', '12', '2', '6', '3', '4'], ['x/y', '12', '✗', '((3))', '✗', '✗', '✗']] },
        'odd only for {6/2} = 3 ✓',
        { ans: '(c) both together' },
      ],
      steps: ['I: x/y is odd. Many pairs: (3, 1), (6, 2), (5, 1)… Not enough.', 'II: xy = 12. Pairs: (1, 12), (2, 6), (3, 4) and swaps. Not enough.', 'Together: of those pairs, x/y is odd only for (6, 2): 6/2 = 3.', 'So (c): both together.'],
      check: '(12, 1) gives 12, even. (4, 3) isn’t a whole number. Only (6, 2) works.',
    },
    {
      id: 'csat-2024-A-067', answer: 'a', level: 'Medium', tool: 'numbers',
      notice: 'Three different primes adding to a prime. List small cases.',
      paper: [
        ['no 2 → 2 + odd + odd = even ✗', 'so 3, 5, 7, 11 …'],
        '3 + 5 + 7 = 15 ✗',
        '3 + 5 + 11 = 19 ✓',
        '3 + 7 + 11 = 21 ✗',
        '5 + 7 + 11 = 23 ✓',
        'I:  less than 23 → only 3, 5, 11 ✓',
        'II:  has a 5 → 3, 5, 11 or 5, 7, 11 ✗',
        { ans: '(a) one alone' },
      ],
      steps: ['The sum of three odd primes is odd, which can be prime. 2 + two odd primes is even, never prime. So 2 is not used.', 'I (sum < 23): 3 + 5 + 7 = 15 (not prime); 3 + 5 + 11 = 19 (prime); 3 + 7 + 11 = 21 (not prime); 5 + 7 + 11 = 23 (not less than 23). Only 3, 5, 11. Enough.', 'II (one number is 5): 3, 5, 11 and 5, 7, 11 (sum 23) both work. Not enough.', 'So (a): one alone.'],
      check: 'Ruling out 2 first makes the list short.',
    },
    {
      id: 'csat-2023-A-056', answer: 'd', level: 'Medium', tool: 'numbers',
      notice: '“Is p > q?” with products and squares: try negatives.',
      paper: [
        'try + and − numbers:',
        { grid: [['p', 'q', 'pq > 0', 'p² > q²', 'p > q?'], ['3', '1', '✓', '✓', 'yes'], ['−3', '−1', '✓', '✓', 'no']] },
        'both statements true, two answers',
        { ans: '(d) not even both' },
      ],
      steps: ['p = 3, q = 1: pq = 3 > 0 and p² > q². Here p > q.', 'p = −3, q = −1: pq = 3 > 0 and 9 > 1. Here p < q.', 'Both cases satisfy both statements but give different answers.', 'So (d): not even both.'],
      check: 'Negatives break most “greater than” questions. Always try them.',
    },
    {
      id: 'csat-2023-A-057', answer: 'c', level: 'Medium', tool: 'simplify',
      notice: 'Compare (p + q − r) with (p − q + r). Subtract them to see what really matters.',
      paper: [
        'p + q − r > p − q + r ?',
        '~~p~~ + q − r > ~~p~~ − q + r',
        '2q > 2r → is q > r ?',
        ['I:  p > q', 'no r ✗'],
        ['II:  r > p', 'no q ✗'],
        ['I + II:  r > p > q → q < r ✓', 'a sure “no”'],
        { ans: '(c) both together' },
      ],
      steps: ['Difference = 2q − 2r. So the question is just: is q > r?', 'I: p > q. Says nothing about r. Not enough.', 'II: p < r. Says nothing about q. Not enough.', 'Together: q < p < r, so q < r. A definite “no”.', 'So (c): both together.'],
      check: 'A definite “no” counts as an answer.',
    },
    {
      id: 'csat-2024-A-065', answer: 'c', level: 'Hard', tool: 'equations',
      notice: 'Three shares, so three unknowns. Each statement fixes one share as a fraction of the total.',
      paper: [
        ['I:  X : (Y + Z) = 4 : 5 → X = {4/9}', 'Y, Z not split ✗'],
        ['II:  Y : (X + Z) = 2 : 7 → Y = {2/9}', 'X, Z not split ✗'],
        'I + II:  Z = {9 − 4 − 2/9} = {3/9}',
        { slots: ['4', '2', '3'], under: ['X', 'Y', 'Z'] },
        'Y is least ✓',
        { ans: '(c) both together' },
      ],
      steps: ['I: X = 4/5 of (Y + Z), so X is 4 parts out of 9: X = 4/9 of the total. Y and Z are not split. Not enough.', 'II: Y = 2/7 of (X + Z): Y = 2/9 of the total. Not enough.', 'Together: X = 4/9, Y = 2/9, so Z = 3/9. Y is the least.', 'So (c): both together.'],
      check: '“A = k of (the rest)” means A = k ÷ (1 + k) of the whole. 4/5 → 4/9.',
    },
    {
      id: 'csat-2024-A-068', answer: 'd', level: 'Hard', tool: 'numbers',
      notice: 'Is x + y a whole number? Try fractions.',
      paper: [
        { grid: [['x', 'y', '2x + y', 'x + 2y', 'x + y'], ['1', '1', '3 ✓', '3 ✓', '2 ✓'], ['1/3', '1/3', '1 ✓', '1 ✓', '2/3 ✗']] },
        'both statements true, two answers',
        { ans: '(d) not even both' },
      ],
      steps: ['Adding the two statements: 3x + 3y is a whole number. That only says x + y is a multiple of 1/3.', 'x = y = 1/3: 2x + y = 1 and x + 2y = 1 (both whole), but x + y = 2/3 (not whole).', 'x = y = 1: everything whole, and x + y = 2 (whole).', 'Different answers, so (d): not even both.'],
      check: 'When a question asks “is it an integer?”, try thirds or halves.',
    },
    {
      id: 'csat-2025-A-070', answer: 'd', level: 'Hard', tool: 'draw',
      notice: 'Relations: draw the family and look for a missing fact, such as Q’s gender.',
      paper: [
        { tree: { nodes: { G: [2, 0, '?'], F: [1, 1, 'm'], Q: [3, 1, '?'], P: [0, 2, '?'], R: [1, 2, 'f'], S: [2, 2, 'f'] }, couples: [], kids: [['G', ['F', 'Q']], ['F', ['P', 'R', 'S']]] } },
        'F = father of R, and brother of Q',
        'Q man → uncle of P',
        ['Q woman → aunt of P', 'not told which'],
        { ans: '(d) not even both' },
      ],
      steps: ['I: P has sisters R and S. Nothing about Q. Not enough.', 'II: R’s father is Q’s brother. So Q is R’s uncle or aunt.', 'Together: P is R’s sibling, so Q is P’s uncle or aunt. But Q’s gender is not given.', 'Uncle or aunt can’t be settled, so (d).'],
      check: 'In relation questions, gender is the usual missing piece.',
    },
  ],

  traps: [
    ['Using I while checking II', 'Check each statement on its own first. Forget the other completely.'],
    ['Thinking “no” isn’t an answer', 'For yes/no questions, a definite “no” is enough.'],
    ['Solving fully', 'You only need to know whether one answer is fixed. Stop there.'],
    ['Testing only nice numbers', 'Try negatives, zero, fractions and equal values.'],
    ['Assuming the option order', 'The wording of (d) changed in 2025. Read all four options.'],
  ],
  speed: 'Aim for 60 to 75 seconds. Most of the time goes on finding a counter-example; try negative and fractional values early.',
}
