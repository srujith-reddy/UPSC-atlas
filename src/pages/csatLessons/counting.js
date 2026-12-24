// Lesson: counting, arrangements and probability. Format: see ./index.js.

export default {
  title: 'Counting, arrangements and probability',
  intro: 'These questions ask “in how many ways?”. People fear them because of formulas, but you need only two rules (multiply for “and”, add for “or”) and the habit of filling the hardest slot first. When numbers are small, listing the cases neatly is often the safest method.',

  basics: [
    {
      h: 'Rule 1: “and” means multiply',
      text: [
        'You have 3 shirts and 2 trousers. How many outfits? For each shirt you can pick either trouser: 3 × 2 = 6 outfits.',
        'When you make one choice and then another, multiply the number of options at each step.',
        'Example: a PIN of 2 digits, each from 0 to 9: 10 × 10 = 100 PINs.',
      ],
      check: { q: '4 roads from A to B and 5 roads from B to C. How many ways from A to C through B?', a: 'Choose a road A→B and a road B→C: 4 × 5 = 20.',
        paper: [
          { slots: ['4', '5'], under: ['A → B', 'B → C'] },
          '4 × 5 = 20',
          { ans: '20 ways' },
        ],
      },
    },
    {
      h: 'Rule 2: “or” means add',
      text: [
        'You can go by bus (3 routes) or by train (2 routes). Total ways: 3 + 2 = 5. You use one or the other, not both.',
        'When the choices are separate cases, count each case and add.',
      ],
      check: { q: '12 ways via B, or 3 direct roads. Total ways?', a: '12 + 3 = 15.',
        paper: [
          ['12 + 3 = 15', '“or” → add'],
          { ans: '15 ways' },
        ],
      },
    },
    {
      h: 'Arranging things in a row',
      text: [
        'How many ways to line up A, B, C? First place: 3 choices. Second: 2 left. Third: 1 left. So 3 × 2 × 1 = 6: ABC, ACB, BAC, BCA, CAB, CBA.',
        'For n different things: n × (n − 1) × … × 1. This is written n! (“n factorial”). 4! = 24, 5! = 120, 6! = 720.',
        'If some things are the same, divide by the repeats. The letters of AAB make only 3 words (AAB, ABA, BAA): 3! ÷ 2! = 3.',
      ],
      check: { q: 'How many words from the letters of BOOK?', a: '4 letters, O repeats twice: 4! ÷ 2! = 24 ÷ 2 = 12.',
        paper: [
          'B O O K → 4 letters, O twice',
          '{4!/2!} → {24/2} = 12',
          { ans: '12' },
        ],
      },
    },
    {
      h: 'Choosing a group (order doesn’t matter)',
      text: [
        'Choosing 2 people from A, B, C, D for a team: AB, AC, AD, BC, BD, CD = 6 teams. AB and BA are the same team.',
        'Shortcut: “choose 2 from n” = n × (n − 1) ÷ 2. Choose 2 from 4 = 4 × 3 ÷ 2 = 6.',
        '“Choose 3 from n” = n × (n − 1) × (n − 2) ÷ 6. Choose 3 from 5 = 5 × 4 × 3 ÷ 6 = 10.',
        'Ask yourself: does order matter? A captain and a vice-captain (order matters): 4 × 3 = 12. Just a pair (order doesn’t): 6.',
      ],
      check: { q: 'How many handshakes if 6 people each shake hands once with everyone else?', a: 'Each handshake is a pair: choose 2 from 6 = 6 × 5 ÷ 2 = 15.',
        paper: [
          ['{6 × 5/2} = 15', 'A–B and B–A are one handshake'],
          { ans: '15' },
        ],
      },
    },
    {
      h: 'Probability is just counting twice',
      text: [
        'Probability = (number of good outcomes) ÷ (number of all outcomes).',
        'A die: chance of an even number = 3 good (2, 4, 6) out of 6 = 1/2.',
        'Count the good ones and the total, then divide. Nothing more.',
      ],
      check: { q: 'A bag has 3 red and 5 blue balls. Chance of picking red?', a: '3 good out of 8 = 3/8.',
        paper: [
          'all: 3 + 5 = 8',
          'good: 3',
          { ans: '{3/8}' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Ask: am I arranging (order matters) or choosing (order doesn’t)?',
      'Find the fussy condition (“must start with D”, “not next to each other”). Deal with it first.',
      'If the numbers are small (answers under about 30), listing the cases neatly may be fastest and safest.',
      'For “at least one of each” or “to be sure”, think of the unluckiest case.',
    ],
    cues: [
      ['“roads from A to B and B to C”, “and then”', 'Multiply for and, add for or', 'and-or'],
      ['“must start with”, “must be assigned to R or S”', 'Fill the fussy slot first', 'fussy'],
      ['“not next to each other”, “not together”', 'Total minus the bad cases', 'complement'],
      ['Repeated letters or digits (QUEUE, 22333)', 'Divide by the repeats', 'repeats'],
      ['“how many triangles / parallelograms / teams”', 'Choose groups', 'choose'],
      ['“score exactly 25 runs”, “x + y + z = 6”, small sums', 'List the cases in order', 'list'],
      ['“minimum to be sure”, “maximum attempts”', 'Unluckiest case', 'worst'],
      ['“chances of winning”, “probability”', 'Good ÷ total', 'probability'],
    ],
  },

  tools: [
    {
      id: 'and-or', name: 'Multiply for “and”, add for “or”',
      when: 'Choices made one after another, or separate routes.',
      steps: ['Break the task into steps.', 'Multiply the options at each step.', 'If there are separate cases (direct road OR via B), count each and add.'],
      eg: 'You can have 1 of 3 starters and 1 of 4 mains, or 1 of 5 set thalis. How many choices?',
      paper: [
        { slots: ['3', '4'], under: ['starter', 'main'] },
        '3 × 4 = 12',
        ['12 + 5 = 17', '“or” a thali'],
        { ans: '17' },
      ],
    },
    {
      id: 'fussy', name: 'Fill the fussy slot first',
      when: 'Some positions have rules (must be odd, can’t be P).',
      steps: ['Draw the slots: _ _ _.', 'Fill the slots with rules first.', 'Then fill the free slots with whatever is left.', 'Multiply.'],
      eg: 'How many 3-digit numbers from the digits 1–5, with no repeats, end in 5?',
      paper: [
        { slots: ['4', '3', '1'], under: ['2nd', '3rd', 'first: 5'] },
        '4 × 3 × 1 = 12',
        { ans: '12' },
      ],
    },
    {
      id: 'complement', name: 'Total minus the bad cases',
      when: '“Not together”, “not next to”, “at least one”.',
      steps: ['Count all arrangements, ignoring the rule.', 'Count the bad ones (where the rule is broken).', 'Subtract.', 'To count “together”, glue the two into one block, arrange, then multiply by 2 for the order inside the block.'],
      eg: 'A, B and C stand in a row. In how many ways are A and B not together?',
      paper: [
        'all: 3 × 2 × 1 = 6',
        ['together: [AB] C → 2 × 2 = 4', '2 blocks, and AB or BA'],
        ['6 − 4 = 2', 'A C B, B C A'],
        { ans: '2' },
      ],
    },
    {
      id: 'repeats', name: 'Divide by the repeats',
      when: 'Arranging items where some are the same.',
      steps: ['Arrange as if all were different: n!.', 'Divide by (number of copies)! for each repeated item.'],
      eg: 'How many words can be made from the letters of LEVEL?',
      paper: [
        'L twice, E twice, V once',
        '{5!/2! × 2!} → {120/4} = 30',
        { ans: '30' },
      ],
    },
    {
      id: 'choose', name: 'Choose groups',
      when: 'Order doesn’t matter: teams, triangles, shapes made from lines.',
      steps: ['Choose 2 from n = n(n − 1) ÷ 2. Choose 3 from n = n(n − 1)(n − 2) ÷ 6.', 'A triangle needs 3 points not on one line. A rectangle (or parallelogram) needs 2 lines from each set.', 'Subtract groups that don’t work (3 points on the same line make no triangle).'],
      eg: 'How many rectangles are formed by 3 horizontal and 3 vertical lines?',
      paper: [
        { draw: { w: 150, h: 104, lines: [[15, 18, 135, 18], [15, 52, 135, 52], [15, 86, 135, 86], [25, 8, 25, 96], [75, 8, 75, 96], [125, 8, 125, 96]] } },
        '2 of the 3 flat lines → 3 ways',
        '2 of the 3 standing lines → 3 ways',
        '3 × 3 = 9',
        { ans: '9' },
      ],
    },
    {
      id: 'list', name: 'List the cases in order',
      when: 'Small numbers: sums, coins, runs.',
      steps: ['Fix the biggest item first (sixes, then fours, …).', 'For each value, count what is left over.', 'Write each case on its own line so none are missed or repeated.'],
      eg: 'In how many ways can you pay ₹12 with ₹5 and ₹1 coins?',
      paper: [
        { grid: [['₹5', '₹1'], ['0', '12'], ['1', '7'], ['2', '2']] },
        { ans: '3 ways' },
      ],
    },
    {
      id: 'worst', name: 'The unluckiest case',
      when: '“Minimum number to be sure of …”.',
      steps: ['Imagine the worst luck: you pick everything that doesn’t help first.', 'Then add 1: the next pick must succeed.'],
      eg: 'A drawer has 6 black and 4 white socks. How many must you pull out to be sure of a matching pair?',
      paper: [
        ['bad luck: 1 black + 1 white', 'no pair yet'],
        'the next one must match',
        '2 + 1 = 3',
        { ans: '3' },
      ],
    },
    {
      id: 'probability', name: 'Good ÷ total',
      when: '“Probability”, “chances”.',
      steps: ['Count all possible outcomes.', 'Count the good outcomes.', 'Divide, and simplify the fraction.'],
      eg: 'Two coins are tossed. What is the chance of exactly one head?',
      paper: [
        'HH  ((HT))  ((TH))  TT',
        '{2/4} = {1/2}',
        { ans: '{1/2}' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2011-A-034', answer: 'a', level: 'Easy', tool: 'and-or',
      notice: 'A to B, then B to C: two steps one after the other. That means multiply.',
      paper: [
        { slots: ['4', '6'], under: ['A → B', 'B → C'] },
        '4 × 6 = 24',
        { ans: '(a) 24' },
      ],
      steps: ['A → B: 4 routes. B → C: 6 routes.', 'Every route to B can be joined to every route to C.', '4 × 6 = 24.'],
      check: 'Adding (4 + 6 = 10) is the trap. You need both legs, so multiply.',
    },
    {
      id: 'csat-2022-A-027', answer: 'c', level: 'Easy', tool: 'and-or',
      notice: 'Two separate ways to reach C: through B, or directly. Multiply inside the first, then add.',
      paper: [
        { draw: { w: 230, h: 96, lines: [[28, 62, 108, 26], [122, 26, 200, 62], [28, 72, 200, 72]], text: [[16, 72, 'A'], [115, 20, 'B'], [214, 72, 'C'], [58, 36, '3'], [172, 36, '4'], [115, 90, '3']] } },
        'through B: 3 × 4 = 12',
        'direct: 3',
        ['12 + 3 = 15', '“or” → add'],
        { ans: '(c) 15' },
      ],
      steps: ['Through B: 3 × 4 = 12 ways.', 'Directly: 3 ways.', 'Total: 12 + 3 = 15.'],
      check: '36 (= 3 × 4 × 3) is the trap: you never use the direct road and the B road in the same trip.',
    },
    {
      id: 'csat-2020-A-067', answer: 'd', level: 'Easy', tool: 'fussy',
      notice: 'The first and last letters are fixed. Fill them first.',
      paper: [
        { slots: ['D', '3', '2', '1', 'I'], under: ['fixed', '', '', '', 'fixed'] },
        'E, L, H in the middle',
        '3 × 2 × 1 = 6',
        { ans: '(d) 6' },
      ],
      steps: ['D _ _ _ I: the ends have 1 way each.', 'The middle three letters E, L, H can be arranged freely: 3 × 2 × 1 = 6.', 'Answer: 6.'],
      check: 'List them if unsure: DELHI, DEHLI, DLEHI, DLHEI, DHELI, DHLEI.',
    },
    {
      id: 'csat-2022-A-018', answer: 'b', level: 'Easy', tool: 'fussy',
      notice: 'Divisible by 5 with only odd digits: the last digit must be 5. Fill that slot first.',
      paper: [
        'odd digits: 1 3 5 7 9',
        { slots: ['4', '3', '1'], under: ['2nd', '3rd', 'first: 5'] },
        '÷ 5 and odd → last digit must be 5',
        '4 × 3 × 1 = 12',
        { ans: '(b) 12' },
      ],
      steps: ['Odd digits: 1, 3, 5, 7, 9.', 'Last slot: 5 (1 way).', 'First slot: any of 1, 3, 7, 9 (4 ways). Middle: 3 left.', '1 × 4 × 3 = 12.'],
      check: 'A number ending in 0 would also be divisible by 5, but 0 is not odd.',
    },
    {
      id: 'csat-2017-A-057', answer: 'c', level: 'Medium', tool: 'complement',
      notice: '“Girls are not next to each other”: count everything, then remove the arrangements where they are together.',
      paper: [
        'all: 4 × 3 × 2 × 1 = 24',
        'girls together: [GG] B B → 3 × 2 × 1 = 6',
        ['6 × 2 = 12', 'the girls can swap'],
        '24 − 12 = 12',
        { ans: '(c) 12' },
      ],
      steps: ['All arrangements of 4 people: 4! = 24.', 'Girls together: glue them into one block. Block + 2 boys = 3 items: 3! = 6. The girls can swap inside: × 2 = 12.', 'Not together: 24 − 12 = 12.'],
      check: 'Direct way: place the boys B _ B with gaps _B_B_. Put the 2 girls in 2 of the 3 gaps: 3 × 2 = 6, times 2 orders of boys = 12. ✓',
    },
    {
      id: 'csat-2021-A-066', answer: 'b', level: 'Medium', tool: 'repeats',
      notice: 'Repeated digits (2, 2, 3, 3, 3) and “greater than 30000”: the first digit must be 3.',
      paper: [
        { slots: ['3', '?', '?', '?', '?'], under: ['fixed', '', '', '', ''] },
        'bigger than 30000 → starts with 3',
        'left: 2, 2, 3, 3',
        '{4!/2! × 2!} → {24/4} = 6',
        { ans: '(b) 6' },
      ],
      steps: ['First digit: 3.', 'Left: 2, 2, 3, 3. Arrange these 4 with two pairs of repeats.', '4! ÷ (2! × 2!) = 24 ÷ 4 = 6.'],
      check: 'Starting with 2 gives numbers below 30000, so those are out.',
    },
    {
      id: 'csat-2019-A-014', answer: 'd', level: 'Medium', tool: 'choose',
      notice: 'A parallelogram needs 2 lines from each set. Choose them.',
      paper: [
        { draw: { w: 190, h: 116, lines: [[10, 20, 180, 20], [10, 44, 180, 44], [10, 68, 180, 68], [10, 92, 180, 92], [50, 8, 20, 106], [90, 8, 60, 106], [130, 8, 100, 106], [170, 8, 140, 106]] } },
        '2 flat lines: {4 × 3/2} = 6',
        '2 slanting lines: {4 × 3/2} = 6',
        '6 × 6 = 36',
        { ans: '(d) 36' },
      ],
      steps: ['Choose 2 of the 4 lines in the first set: 4 × 3 ÷ 2 = 6.', 'Choose 2 of the 4 lines in the second set: 6.', 'Each pair of pairs makes one parallelogram: 6 × 6 = 36.'],
      check: 'Same idea for rectangles on a grid (2017 Q38: 4 by 4 lines also gives 36).',
    },
    {
      id: 'csat-2023-A-066', answer: 'c', level: 'Medium', tool: 'fussy',
      notice: 'Stripes one below the other, with “no two adjacent stripes the same colour”. Fill top to bottom.',
      paper: [
        { grid: [['stripe', 'colours'], ['stripe 1', '3'], ['stripe 2', '2'], ['stripe 3', '2'], ['stripe 4', '2']] },
        'not the colour just above → 2 each',
        '3 × 2 × 2 × 2 = 24',
        { ans: '(c) 24' },
      ],
      steps: ['Top stripe: any of 3 colours.', 'Each stripe below: any colour except the one just above it: 2 ways.', '3 × 2 × 2 × 2 = 24.'],
      check: 'The rule only stops repeats next to each other. Red, green, red, green is allowed.',
    },
    {
      id: 'csat-2017-A-056', answer: 'b', level: 'Medium', tool: 'worst',
      notice: '“To be assured” of one of each colour: imagine the worst luck.',
      paper: [
        'G 8, W 7, R 5',
        'worst luck: all G and all W come first',
        ['8 + 7 = 15', 'still no red'],
        ['15 + 1 = 16', 'the next must be red'],
        { ans: '(b) 16' },
      ],
      steps: ['Worst case: you pick all 8 green and all 7 white first, and still have no red.', 'That is 15 balls.', 'The next ball must be red: 15 + 1 = 16.'],
      check: 'Use the two biggest groups for the bad luck, not the smallest.',
    },
    {
      id: 'csat-2018-A-039', answer: 'b', level: 'Medium', tool: 'probability',
      notice: 'Chances of winning: count winning balls and all balls. The percentages turn into counts.',
      paper: [
        { grid: [['', '1', '2', '3'], ['Red 15', '20%', '40%', '((40%))'], ['Black 20', '((25%))', '((45%))', '30%']] },
        'red wins: 40% of 15 = 6',
        ['black wins: 70% of 20 = 14', '25 + 45'],
        '{6 + 14/15 + 20} = {20/35}',
        '{20/35} = {4/7}',
        { ans: '(b) {4/7}' },
      ],
      steps: ['Red: 15 balls, 40% numbered 3: 6 winning balls.', 'Black: 20 balls, 45% numbered 2 and 30% numbered 3, so 25% numbered 1. Numbered 1 or 2: 70% of 20 = 14 winning balls.', 'Winning balls: 6 + 14 = 20. All balls: 35.', 'Chance: 20/35 = 4/7.'],
      check: 'Turn percentages into counts first; it is easier than multiplying percentages.',
    },
    {
      id: 'csat-2023-A-005', answer: 'b', level: 'Hard', tool: 'list',
      notice: 'Exactly 25 runs from 1s, 4s and 6s, order not counted. List by the number of sixes.',
      paper: [
        { grid: [['6s', 'left', '4s can be', 'ways'], ['0', '25', '0–6', '7'], ['1', '19', '0–4', '5'], ['2', '13', '0–3', '4'], ['3', '7', '0–1', '2'], ['4', '1', '0', '1']] },
        ['1s fill whatever is left', 'so no choice there'],
        '7 + 5 + 4 + 2 + 1 = 19',
        { ans: '(b) 19' },
      ],
      steps: ['0 sixes: fours can be 0 to 6 (4 × 6 = 24 ≤ 25): 7 ways.', '1 six (19 left): fours 0 to 4: 5 ways.', '2 sixes (13 left): fours 0 to 3: 4 ways.', '3 sixes (7 left): fours 0 or 1: 2 ways.', '4 sixes (1 left): fours 0: 1 way.', 'Total: 7 + 5 + 4 + 2 + 1 = 19.'],
      check: 'Singles fill whatever is left, so each (sixes, fours) choice gives exactly one way.',
    },
    {
      id: 'csat-2023-A-068', answer: 'd', level: 'Hard', tool: 'fussy',
      notice: 'Two fussy tasks: Task-2 must go to R or S, and Task-1 can’t go to P or Q. Fill Task-2 first, then Task-1.',
      paper: [
        { slots: ['2', '2', '3', '2', '1'], under: ['Task 2: R or S', 'Task 1: T, or the other of R, S', 'Task 3', 'Task 4', 'Task 5'] },
        'strictest task first',
        '2 × 2 × 3 × 2 × 1 = 24',
        { ans: '(d) 24' },
      ],
      steps: ['Task-2: R or S. 2 ways.', 'Task-1: not P, not Q, not the person on Task-2. That leaves 2 of R, S, T. 2 ways.', 'The other 3 tasks go to the 3 people left: 3 × 2 × 1 = 6.', 'Total: 2 × 2 × 6 = 24.'],
      check: 'Filling Task-1 first is messier (it depends on whether you used R or S). Always fill the most limited slot first.',
    },
  ],

  traps: [
    ['Adding when you should multiply', 'Steps one after another (A to B, then B to C) multiply. Separate options (this road or that road) add.'],
    ['Counting a team twice', 'If order doesn’t matter, AB and BA are the same. Divide, or use “choose”.'],
    ['Forgetting the repeats', 'With repeated letters or digits, divide by the repeats, or you count the same word many times.'],
    ['Best luck instead of worst luck', '“To be sure” always means the unluckiest picks, then one more.'],
    ['Missing a case in a list', 'List in a fixed order (most sixes to fewest, or biggest coin first).'],
  ],
  speed: 'Spend at most 2 minutes. If the count looks like it will be long, check whether “total minus bad” or listing in order gets there faster.',
}
