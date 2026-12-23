// Lesson: puzzles, ranking and arrangements. Format: see ./index.js.

export default {
  title: 'Puzzles, ranking and arrangements',
  intro: 'Puzzles give you a set of clues about people, seats, ranks or days, and you must fit them together. They feel long, but they follow a method: draw the slots, place the sure clues first, branch into cases only when you must, and check every clue at the end. A few counting formulas (rank from both ends, knockout matches) handle the short ones.',

  basics: [
    {
      h: 'Draw slots before reading the clues twice',
      text: [
        'If 5 people sit in a row, draw 5 blanks: _ _ _ _ _. For a round table, draw a circle with seats.',
        'Mark left and right clearly. In a row facing north, your left is the person’s left.',
        'For grids (person × city × subject), draw a small table.',
      ],
      check: { q: 'Five people in a row. A is in the middle. B is at the left end. Where does A sit?', a: 'Position 3 of 5. B is at position 1.' },
    },
    {
      h: 'Sure clues first',
      text: [
        'Some clues fix a position outright (“C is third”, “D is from Shillong”). Place those first.',
        'Then use clues that link to a placed person (“F is to the immediate right of G”).',
        'Leave the vague clues (“B is not next to G”) for last: they cut choices, they rarely place anyone.',
      ],
      check: { q: 'Clues: “A is not next to B”, “C is next to D”, “B sits second from the left”. Which clue do you use first?', a: '“B sits second from the left”: it fixes a seat. Then use the others.' },
    },
    {
      h: 'Rank from both ends',
      text: [
        'If someone is 7th from the top and 5th from the bottom, the total is 7 + 5 − 1 = 11. (They are counted twice, so subtract 1.)',
        'Position from the bottom = total − position from the top + 1. In a list of 37, 22nd from the top is 37 − 22 + 1 = 16th from the bottom.',
      ],
      check: { q: '30 students. Ravi is 12th from the top. From the bottom?', a: '30 − 12 + 1 = 19th.' },
    },
    {
      h: 'Order clues as a chain',
      text: [
        '“A is older than B” → A > B. Write all such clues as one chain.',
        'Example: A > B, C > A, D > C. Chain: D > C > A > B. D is oldest.',
        'If a chain splits (A > B and A > C, but nothing about B and C), you can’t order B and C.',
      ],
      check: { q: 'Pen < Pencil, Pencil < Book, Book > Cap. Is Pen < Book always?', a: 'Yes: Pen < Pencil < Book. (Cap could be anywhere below Book.)' },
    },
  ],

  spot: {
    routine: [
      'Count the people and the slots. Draw them.',
      'Read all clues once. Underline the sure ones.',
      'Place sure clues, then linked clues, then use the “not” clues to remove choices.',
      'If two cases remain, write both and see which one the question rules out.',
      'At the end, check every clue against your final picture.',
    ],
    cues: [
      ['People in a row or round a table', 'Draw slots', 'slots'],
      ['People, cities, subjects to match', 'Grid table', 'grid'],
      ['“16th from the left”, “22nd from the top”, “how many in the row”', 'Rank formula', 'rank'],
      ['“older than”, “more marks than”, “<” and “>”', 'Order chain', 'chain'],
      ['Knockout tournament, “eliminated when he loses”', 'Count the losers', 'knockout'],
      ['“11 wear shirts, 14 wear pants, all wear at least one”', 'Overlap', 'overlap'],
    ],
  },

  tools: [
    {
      id: 'slots', name: 'Draw slots',
      when: 'Rows, queues, round tables, days of a week.',
      steps: ['Draw the slots and mark the directions.', 'Place sure clues.', 'Place clues that attach to placed people.', 'Use “not” clues to cut cases.', 'Check all clues.'],
      eg: '“G is not at an end, F is right after G”: G can be 2nd to 6th of 8, and F always sits next to G on the right.',
    },
    {
      id: 'grid', name: 'Grid table',
      when: 'Matching three lists (people, cities, subjects).',
      steps: ['Draw a table: one row per person.', 'Fill sure facts.', 'Each city or subject is used once: when only one is left for a row, fill it.', 'Use linked facts (the Arts college is in city S) to fill across columns.'],
      eg: 'A, B, C with cities X, Y, Z. A is in X, B is not in Y. So B is in Z, C in Y.',
    },
    {
      id: 'rank', name: 'Rank formula',
      when: 'Positions from two ends, total in a row.',
      steps: ['Total = position from one end + position from the other − 1.', 'Position from the other end = total − position + 1.', 'For “11th from A towards the right”, add 11 to A’s position (counting from the left).'],
      eg: 'A is 10th from the left; B is 5 places to A’s right, so 15th from the left.',
    },
    {
      id: 'chain', name: 'Order chain',
      when: 'Comparisons: older, taller, more marks.',
      steps: ['Write each clue as A > B.', 'Join them into one chain.', 'The top of the chain is the largest only if every person is linked to it.', 'Unlinked people make the answer uncertain.'],
      eg: 'R > K + D, K + S > R, Sonal > S, Neha > R: Sonal and Neha are never compared, so the highest can’t be found.',
    },
    {
      id: 'knockout', name: 'Count the losers',
      when: 'Knockout tournaments.',
      steps: ['Every match knocks out exactly one player.', 'All but one player must be knocked out.', 'So matches = players − 1.'],
      eg: '64 players: 63 matches.',
    },
    {
      id: 'overlap', name: 'Overlap',
      when: 'Two groups, and everyone is in at least one.',
      steps: ['Both = group A + group B − total.', 'Exactly one = total − both − neither.'],
      eg: '20 people: 12 like tea, 15 like coffee, all like at least one. Both: 12 + 15 − 20 = 7.',
    },
  ],

  ladder: [
    {
      id: 'csat-2022-A-017', answer: 'c', level: 'Easy', tool: 'knockout',
      notice: 'A knockout: every match eliminates one player.',
      steps: ['150 players, one champion.', '149 players must lose once each.', 'So 149 matches.'],
      check: 'No draws, so there are no replays. Players − 1.',
    },
    {
      id: 'csat-2017-A-018', answer: 'c', level: 'Easy', tool: 'rank',
      notice: 'The list has only the students who passed. Find that total first.',
      steps: ['Passed: 52 − 15 = 37.', 'From the bottom: 37 − 22 + 1 = 16th.'],
      check: 'Using 52 gives 31st, which isn’t even an option.',
    },
    {
      id: 'csat-2018-A-037', answer: 'b', level: 'Easy', tool: 'chain',
      notice: 'Comparisons. Make a chain and see what is linked.',
      steps: ['Pen < Pencil < Book.', 'Book > Cap: Cap is below Book, but where relative to Pen and Pencil is unknown.', 'Always true: Pen < Book.'],
      check: 'Any option comparing Cap with Pen or Pencil can go either way.',
    },
    {
      id: 'csat-2020-A-035', answer: 'b', level: 'Medium', tool: 'rank',
      notice: 'Positions from both ends. Bring everything to positions from the left.',
      steps: ['A is 16th from the left. G is 11 places to A’s right: 27th from the left.', 'G is 3rd from V towards the right, so V is 3 places left of G: 24th from the left.', 'V is 18th from the right. Total = 24 + 18 − 1 = 41.'],
      check: '“3rd from V towards the right” means G is 3 places to V’s right.',
    },
    {
      id: 'csat-2017-A-013', answer: 'c', level: 'Medium', tool: 'slots',
      notice: 'Four days, four tests. Chemistry is on day 3 (“after two tests are held”). Place it first.',
      steps: ['Slots: _ _ C _.', '“Physics is before the test that comes right after Biology.” So Biology is followed by some test, and Physics comes before that test.', 'Try Biology on day 2: the next test is Chemistry (day 3). Physics must be before day 3: day 1. Maths is left for day 4. Order: P, B, C, M. ✓', 'Biology on day 1 would make Physics the next test, but then Physics would have to be before itself. Not possible.', 'Last test: Mathematics.'],
      check: 'Read tangled clues slowly, and test them on the slots.',
    },
    {
      id: 'csat-2018-A-042', answer: 'c', level: 'Medium', tool: 'overlap',
      notice: 'Everyone wears at least a shirt or pants. Full uniform = both.',
      steps: ['Both = 11 + 14 − 19 = 6.'],
      check: 'Shirts only 5, pants only 8, both 6: 5 + 8 + 6 = 19 ✓.',
    },
    {
      id: 'csat-2022-A-030', answer: 'a', level: 'Medium', tool: 'rank',
      notice: 'Minimum queue length. Fix C’s place (12th), then place B and A as early as possible.',
      steps: ['11 ahead of C: C is 12th.', '7 people between B and C: B is 4th or 20th. Take 4th (it keeps the queue short).', '4 between A and B: A is 9th (or 14th if B were later).', '13 behind A: total = 9 + 13 = 22.', 'Everyone (A 9th, B 4th, C 12th) fits within 22.'],
      check: 'Other choices (B at 20th) push A later and make the queue longer.',
    },
    {
      id: 'csat-2017-A-059', answer: 'c', level: 'Medium', tool: 'slots',
      notice: 'Eight in a row facing north. Two clues fix big gaps (“sixth to the left”). Use them first.',
      steps: ['A is 6 places left of E: (A, E) at (1, 7) or (2, 8). H is 6 right of C: (C, H) at (1, 7) or (2, 8). So one pair takes 1 and 7, the other 2 and 8.', 'F is right after G and next to E. G isn’t at an end.', 'If E were 8th, F would be 7th (taken by H). So E is 7th, A 1st; C 2nd, H 8th.', 'F is next to E: F is 6th, G 5th.', 'B can’t be next to G, so B is 3rd and D 4th. Row: A C B D G F E H.', 'So G is immediately right of D: (c).'],
      check: 'Check every clue against A C B D G F E H: all fit.',
    },
    {
      id: 'csat-2019-A-076', answer: 'c', level: 'Hard', tool: 'chain',
      notice: 'A set of ranking rules, and the question adds one more fact: F is second. That forces C to the top.',
      steps: ['Either C or F is first. F is second, so C is first.', 'When C is first, E is last.', 'Order clues: D > A > B, and D and A are next to each other.', 'C 1st, F 2nd. Then D, A, B in that order, with D and A together: D 3rd, A 4th, B 5th. E 6th.', 'B is fifth.'],
      check: 'The rules are shared by three questions; each question adds a different fact.',
    },
    {
      id: 'csat-2023-A-054', answer: 'b', level: 'Hard', tool: 'slots',
      notice: 'The ring moves 1, then 2, then 3 places… Track the total distance moved.',
      steps: ['After k passes, the ring has moved 1 + 2 + … + k = k(k + 1)/2 places.', 'It is back at child 1 when that total is a multiple of 40.', 'k(k + 1)/2: k = 15 gives 120 = 3 × 40. Smaller k never gives a multiple of 40.', 'So 15 passes.'],
      check: 'Check the pattern: 1 → 2 (move 1), 2 → 4 (move 2), 4 → 7 (move 3) ✓.',
    },
    {
      id: 'csat-2023-A-038', answer: 'd', level: 'Hard', tool: 'chain',
      notice: 'Which statements are needed to find the oldest? Build the chain and remove one statement at a time.',
      steps: ['All five give: C = D > F > A > B, and E is youngest. Oldest: C and D.', 'Without 2 (C = D), C could be anywhere. Without 4 (F < D), F might top D. Without 5 (F > A), A or B might be oldest.', 'Without 1 (A > B), B is unplaced and could be oldest. Without 3, E could be oldest.', 'So all five are needed.'],
      check: 'For “how many are needed”, test dropping each one.',
    },
  ],

  traps: [
    ['Left and right flipped', 'Facing north, left is west. Facing the centre of a round table, left and right change with the seat. Mark it on the sketch.'],
    ['Forgetting the −1', 'Total from two-end ranks = sum − 1.'],
    ['Using the wrong total', 'If some people are removed (failed students), recount the list first.'],
    ['Stopping at one case', 'If two arrangements fit, check whether the answer is the same in both.'],
    ['Not checking all clues', 'At the end, read every clue against your picture once.'],
  ],
  speed: 'Puzzles with 3 or more questions on the same set are worth the time (2 to 3 minutes for the set). A single long puzzle for one question can be skipped on a first pass.',
}
