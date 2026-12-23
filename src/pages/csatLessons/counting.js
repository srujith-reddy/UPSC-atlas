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
      check: { q: '4 roads from A to B and 5 roads from B to C. How many ways from A to C through B?', a: 'Choose a road A→B and a road B→C: 4 × 5 = 20.' },
    },
    {
      h: 'Rule 2: “or” means add',
      text: [
        'You can go by bus (3 routes) or by train (2 routes). Total ways: 3 + 2 = 5. You use one or the other, not both.',
        'When the choices are separate cases, count each case and add.',
      ],
      check: { q: '12 ways via B, or 3 direct roads. Total ways?', a: '12 + 3 = 15.' },
    },
    {
      h: 'Arranging things in a row',
      text: [
        'How many ways to line up A, B, C? First place: 3 choices. Second: 2 left. Third: 1 left. So 3 × 2 × 1 = 6: ABC, ACB, BAC, BCA, CAB, CBA.',
        'For n different things: n × (n − 1) × … × 1. This is written n! (“n factorial”). 4! = 24, 5! = 120, 6! = 720.',
        'If some things are the same, divide by the repeats. The letters of AAB make only 3 words (AAB, ABA, BAA): 3! ÷ 2! = 3.',
      ],
      check: { q: 'How many words from the letters of BOOK?', a: '4 letters, O repeats twice: 4! ÷ 2! = 24 ÷ 2 = 12.' },
    },
    {
      h: 'Choosing a group (order doesn’t matter)',
      text: [
        'Choosing 2 people from A, B, C, D for a team: AB, AC, AD, BC, BD, CD = 6 teams. AB and BA are the same team.',
        'Shortcut: “choose 2 from n” = n × (n − 1) ÷ 2. Choose 2 from 4 = 4 × 3 ÷ 2 = 6.',
        '“Choose 3 from n” = n × (n − 1) × (n − 2) ÷ 6. Choose 3 from 5 = 5 × 4 × 3 ÷ 6 = 10.',
        'Ask yourself: does order matter? A captain and a vice-captain (order matters): 4 × 3 = 12. Just a pair (order doesn’t): 6.',
      ],
      check: { q: 'How many handshakes if 6 people each shake hands once with everyone else?', a: 'Each handshake is a pair: choose 2 from 6 = 6 × 5 ÷ 2 = 15.' },
    },
    {
      h: 'Probability is just counting twice',
      text: [
        'Probability = (number of good outcomes) ÷ (number of all outcomes).',
        'A die: chance of an even number = 3 good (2, 4, 6) out of 6 = 1/2.',
        'Count the good ones and the total, then divide. Nothing more.',
      ],
      check: { q: 'A bag has 3 red and 5 blue balls. Chance of picking red?', a: '3 good out of 8 = 3/8.' },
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
      eg: 'A meal: 3 starters, then 4 mains. 3 × 4 = 12 meals. Or a set thali (5 kinds) instead: 12 + 5 = 17.',
    },
    {
      id: 'fussy', name: 'Fill the fussy slot first',
      when: 'Some positions have rules (must be odd, can’t be P).',
      steps: ['Draw the slots: _ _ _.', 'Fill the slots with rules first.', 'Then fill the free slots with whatever is left.', 'Multiply.'],
      eg: '3-digit numbers from 1–5 (no repeats) that end in 5: last slot 1 way (5). First: 4 left. Middle: 3 left. 1 × 4 × 3 = 12.',
    },
    {
      id: 'complement', name: 'Total minus the bad cases',
      when: '“Not together”, “not next to”, “at least one”.',
      steps: ['Count all arrangements, ignoring the rule.', 'Count the bad ones (where the rule is broken).', 'Subtract.', 'To count “together”, glue the two into one block, arrange, then multiply by 2 for the order inside the block.'],
      eg: 'A, B, C in a row with A and B not together: total 6. Together: block [AB] + C = 2 arrangements × 2 orders = 4. Not together: 6 − 4 = 2.',
    },
    {
      id: 'repeats', name: 'Divide by the repeats',
      when: 'Arranging items where some are the same.',
      steps: ['Arrange as if all were different: n!.', 'Divide by (number of copies)! for each repeated item.'],
      eg: 'LEVEL: 5 letters, L twice, E twice. 5! ÷ (2! × 2!) = 120 ÷ 4 = 30.',
    },
    {
      id: 'choose', name: 'Choose groups',
      when: 'Order doesn’t matter: teams, triangles, shapes made from lines.',
      steps: ['Choose 2 from n = n(n − 1) ÷ 2. Choose 3 from n = n(n − 1)(n − 2) ÷ 6.', 'A triangle needs 3 points not on one line. A rectangle (or parallelogram) needs 2 lines from each set.', 'Subtract groups that don’t work (3 points on the same line make no triangle).'],
      eg: '3 horizontal and 3 vertical lines: rectangles = (choose 2 from 3) × (choose 2 from 3) = 3 × 3 = 9.',
    },
    {
      id: 'list', name: 'List the cases in order',
      when: 'Small numbers: sums, coins, runs.',
      steps: ['Fix the biggest item first (sixes, then fours, …).', 'For each value, count what is left over.', 'Write each case on its own line so none are missed or repeated.'],
      eg: 'Pay ₹12 with ₹5 and ₹1 coins: 0 fives (12 ones), 1 five (7 ones), 2 fives (2 ones). 3 ways.',
    },
    {
      id: 'worst', name: 'The unluckiest case',
      when: '“Minimum number to be sure of …”.',
      steps: ['Imagine the worst luck: you pick everything that doesn’t help first.', 'Then add 1: the next pick must succeed.'],
      eg: 'A drawer has 6 black and 4 white socks. To be sure of 2 of the same colour: worst case 1 black + 1 white, then the 3rd must match. Answer 3.',
    },
    {
      id: 'probability', name: 'Good ÷ total',
      when: '“Probability”, “chances”.',
      steps: ['Count all possible outcomes.', 'Count the good outcomes.', 'Divide, and simplify the fraction.'],
      eg: 'Two coins: outcomes HH, HT, TH, TT. Exactly one head: HT, TH. Probability 2/4 = 1/2.',
    },
  ],

  ladder: [
    {
      id: 'csat-2011-A-034', answer: 'a', level: 'Easy', tool: 'and-or',
      notice: 'A to B, then B to C: two steps one after the other. That means multiply.',
      steps: ['A → B: 4 routes. B → C: 6 routes.', 'Every route to B can be joined to every route to C.', '4 × 6 = 24.'],
      check: 'Adding (4 + 6 = 10) is the trap. You need both legs, so multiply.',
    },
    {
      id: 'csat-2022-A-027', answer: 'c', level: 'Easy', tool: 'and-or',
      notice: 'Two separate ways to reach C: through B, or directly. Multiply inside the first, then add.',
      steps: ['Through B: 3 × 4 = 12 ways.', 'Directly: 3 ways.', 'Total: 12 + 3 = 15.'],
      check: '36 (= 3 × 4 × 3) is the trap: you never use the direct road and the B road in the same trip.',
    },
    {
      id: 'csat-2020-A-067', answer: 'd', level: 'Easy', tool: 'fussy',
      notice: 'The first and last letters are fixed. Fill them first.',
      steps: ['D _ _ _ I: the ends have 1 way each.', 'The middle three letters E, L, H can be arranged freely: 3 × 2 × 1 = 6.', 'Answer: 6.'],
      check: 'List them if unsure: DELHI, DEHLI, DLEHI, DLHEI, DHELI, DHLEI.',
    },
    {
      id: 'csat-2022-A-018', answer: 'b', level: 'Easy', tool: 'fussy',
      notice: 'Divisible by 5 with only odd digits: the last digit must be 5. Fill that slot first.',
      steps: ['Odd digits: 1, 3, 5, 7, 9.', 'Last slot: 5 (1 way).', 'First slot: any of 1, 3, 7, 9 (4 ways). Middle: 3 left.', '1 × 4 × 3 = 12.'],
      check: 'A number ending in 0 would also be divisible by 5, but 0 is not odd.',
    },
    {
      id: 'csat-2017-A-057', answer: 'c', level: 'Medium', tool: 'complement',
      notice: '“Girls are not next to each other”: count everything, then remove the arrangements where they are together.',
      steps: ['All arrangements of 4 people: 4! = 24.', 'Girls together: glue them into one block. Block + 2 boys = 3 items: 3! = 6. The girls can swap inside: × 2 = 12.', 'Not together: 24 − 12 = 12.'],
      check: 'Direct way: place the boys B _ B with gaps _B_B_. Put the 2 girls in 2 of the 3 gaps: 3 × 2 = 6, times 2 orders of boys = 12. ✓',
    },
    {
      id: 'csat-2021-A-066', answer: 'b', level: 'Medium', tool: 'repeats',
      notice: 'Repeated digits (2, 2, 3, 3, 3) and “greater than 30000”: the first digit must be 3.',
      steps: ['First digit: 3.', 'Left: 2, 2, 3, 3. Arrange these 4 with two pairs of repeats.', '4! ÷ (2! × 2!) = 24 ÷ 4 = 6.'],
      check: 'Starting with 2 gives numbers below 30000, so those are out.',
    },
    {
      id: 'csat-2019-A-014', answer: 'd', level: 'Medium', tool: 'choose',
      notice: 'A parallelogram needs 2 lines from each set. Choose them.',
      steps: ['Choose 2 of the 4 lines in the first set: 4 × 3 ÷ 2 = 6.', 'Choose 2 of the 4 lines in the second set: 6.', 'Each pair of pairs makes one parallelogram: 6 × 6 = 36.'],
      check: 'Same idea for rectangles on a grid (2017 Q38: 4 by 4 lines also gives 36).',
    },
    {
      id: 'csat-2023-A-066', answer: 'c', level: 'Medium', tool: 'fussy',
      notice: 'Stripes one below the other, with “no two adjacent stripes the same colour”. Fill top to bottom.',
      steps: ['Top stripe: any of 3 colours.', 'Each stripe below: any colour except the one just above it: 2 ways.', '3 × 2 × 2 × 2 = 24.'],
      check: 'The rule only stops repeats next to each other. Red, green, red, green is allowed.',
    },
    {
      id: 'csat-2017-A-056', answer: 'b', level: 'Medium', tool: 'worst',
      notice: '“To be assured” of one of each colour: imagine the worst luck.',
      steps: ['Worst case: you pick all 8 green and all 7 white first, and still have no red.', 'That is 15 balls.', 'The next ball must be red: 15 + 1 = 16.'],
      check: 'Use the two biggest groups for the bad luck, not the smallest.',
    },
    {
      id: 'csat-2018-A-039', answer: 'b', level: 'Medium', tool: 'probability',
      notice: 'Chances of winning: count winning balls and all balls. The percentages turn into counts.',
      steps: ['Red: 15 balls, 40% numbered 3: 6 winning balls.', 'Black: 20 balls, 45% numbered 2 and 30% numbered 3, so 25% numbered 1. Numbered 1 or 2: 70% of 20 = 14 winning balls.', 'Winning balls: 6 + 14 = 20. All balls: 35.', 'Chance: 20/35 = 4/7.'],
      check: 'Turn percentages into counts first; it is easier than multiplying percentages.',
    },
    {
      id: 'csat-2023-A-005', answer: 'b', level: 'Hard', tool: 'list',
      notice: 'Exactly 25 runs from 1s, 4s and 6s, order not counted. List by the number of sixes.',
      steps: ['0 sixes: fours can be 0 to 6 (4 × 6 = 24 ≤ 25): 7 ways.', '1 six (19 left): fours 0 to 4: 5 ways.', '2 sixes (13 left): fours 0 to 3: 4 ways.', '3 sixes (7 left): fours 0 or 1: 2 ways.', '4 sixes (1 left): fours 0: 1 way.', 'Total: 7 + 5 + 4 + 2 + 1 = 19.'],
      check: 'Singles fill whatever is left, so each (sixes, fours) choice gives exactly one way.',
    },
    {
      id: 'csat-2023-A-068', answer: 'd', level: 'Hard', tool: 'fussy',
      notice: 'Two fussy tasks: Task-2 must go to R or S, and Task-1 can’t go to P or Q. Fill Task-2 first, then Task-1.',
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
