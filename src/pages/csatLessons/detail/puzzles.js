// Fuller explanations for the puzzles and arrangements lesson. Format: see ../index.js.

export default {
  tools: {
    slots: {
      why: 'You can’t hold eight people and six clues in your head. Boxes on paper can. Each clue then becomes a small action: fill a box, or cross one out. When few boxes are left, the answer shows itself.',
      steps: [
        'Number the slots, and write L and R (or the days) so that you don’t mix up the sides.',
        'A sure clue names a fixed place: “A is at the left end”, “C is third”.',
        '“F is right after G” moves as one block. Look for places where the block fits.',
        'If two cases are left, draw both. One of them will break on a later clue.',
        'Read every clue once more against your final row.',
      ],
      words: [
        'Cross out both ends, because G is not at an end. The first place where G can stand is 2nd, with F right after.',
        'Move the pair GF to the right as far as it goes. G can be 7th, because F still fits in the 8th place.',
        'All the places between also work.',
      ],
      more: {
        q: 'Five talks are held from Monday to Friday. Art is on Wednesday. Law is the day after Yoga. Yoga is not on Monday. When is Law?',
        paper: [
          [`Mon _  Tue _  Wed Art  Thu _  Fri _`, 'Put the sure clue first.'],
          ['Yoga on Mon ✗', 'The last clue removes it.'],
          ['Yoga on Tue → Law on Wed ✗', 'Wednesday is taken by Art.'],
          ['Yoga on Thu → Law on Fri ✓', 'The only place where the pair fits.'],
          { ans: 'Friday' },
        ],
      },
      slip: 'Starting with the first clue in the question. Start with the surest clue, wherever it is.',
      try: {
        q: 'A, B, C and D stand in a row. A is first, and B is just before D. C is not last. Who is last?',
        paper: [['A _ _ _', 'The sure clue.'], ['A C B D ✓', 'The pair BD fits in places 3 and 4. In places 2 and 3, C would be last ✗.'], { ans: 'D' }],
        a: 'D.',
      },
    },
    grid: {
      why: 'In a table, every tick does double work. If A lives in X, then nobody else does, and A lives nowhere else. So one tick gives you a row and a column of crosses, and the crosses soon leave only one box open.',
      steps: [
        'People go down the side, choices go across the top.',
        'After every tick, cross out the rest of its row and its column.',
        'Look for a row or a column with only one box open.',
        'Then a person who studies at the Arts college also lives in city S.',
      ],
      words: [
        'A is in X, so tick it and cross out the rest of that row and column. B is not in Y, and X is taken, so only Z is left for B. Then C gets Y.',
      ],
      more: {
        q: 'P, Q and R like tea, milk and juice, one each. P does not like tea or milk. R does not like tea. Who likes tea?',
        paper: [
          ['P → juice', 'Two of the three are crossed out for P, so only juice is left.'],
          ['R → milk', 'R doesn’t like tea, and juice is taken.'],
          ['Q → tea', 'The last one left.'],
          { ans: 'Q' },
        ],
      },
      slip: 'Writing only the ticks. The crosses are what solve the puzzle.',
      try: {
        q: 'A, B and C are a doctor, a lawyer and a teacher. A is not the doctor. B is the lawyer. Who is the doctor?',
        paper: [['B → lawyer', 'The sure fact.'], ['A → teacher', 'Not the doctor, and lawyer is taken.'], ['C → doctor', 'What is left.'], { ans: 'C' }],
        a: 'C.',
      },
    },
    rank: {
      why: 'If you are 10th from the left and 5th from the right, then 10 people are counted from one side and 5 from the other, and you are in both counts. So the row has 10 + 5 − 1 people.',
      steps: [
        'The −1 is there because the same person is counted from both ends.',
        'It is the same rule turned around.',
        'Moving right adds to the place from the left. Moving left takes away.',
      ],
      words: [
        'Draw A and B with the people between them. 5 places to the right means that 4 people stand between.',
        'Moving right adds to the place from the left.',
      ],
      more: {
        q: 'Rita is 12th from the left and 18th from the right. How many people are in the row?',
        paper: [
          ['12 + 18 = 30', 'Count from both sides.'],
          ['30 − 1 = 29', 'Rita is in both counts, so take her away once.'],
          { ans: '29' },
        ],
      },
      slip: 'Forgetting the 1. Test with a tiny row: in a row of 3, the middle one is 2nd from both ends, and 2 + 2 − 1 = 3.',
      try: {
        q: 'In a row of 25, Amit is 9th from the left. What is his place from the right?',
        paper: [['25 − 9 = 16', 'The people to his right.'], ['16 + 1 = 17', 'And then Amit himself.'], { ans: '17th' }],
        a: '17th.',
      },
    },
    chain: {
      why: 'If Neha is taller than R and R is taller than S, the three stand on one ladder. Once two clues share a person, they can be joined. Someone who is joined only to the bottom can be anywhere above it, so you can’t place them.',
      steps: [
        '“B is shorter than A” is also A > B. Always write the bigger one first.',
        'Join two clues at the name that they share.',
        'Check that no one is left outside before you say “the tallest”.',
        'Then the answer is “can’t say”.',
      ],
      words: [
        'Two clues share R, so join them into one chain.',
        'Sonal is above S. But this clue touches the chain only at the bottom.',
        'Nobody compares Neha with Sonal. Either of them may be the tallest.',
      ],
      more: {
        q: 'A is older than B. C is younger than B. D is older than A. Who is the youngest?',
        paper: [
          ['A > B,  B > C,  D > A', 'Write each clue with the bigger one first.'],
          ['D > A > B > C', 'They share names, so all four join into one chain.'],
          { ans: 'C' },
        ],
      },
      slip: 'Putting a person in a place that no clue gives. Mark such a person with a question mark.',
      try: {
        q: 'P scores more than Q and R. R scores more than S. Who scores the least?',
        paper: [['P > R > S', 'One chain.'], ['P > Q', 'Q is only known to be below P.'], ['Q ? S', 'Never compared.'], { ans: 'can’t say: Q or S' }],
        a: 'Can’t say.',
      },
    },
    knockout: {
      why: 'Don’t count the rounds. Look at the losers. Each match sends exactly one player home, and at the end everybody has gone home except the champion. So there are as many matches as losers.',
      steps: [
        'No draws and no second chances.',
        'Only the champion never loses.',
        'It works for any number, even when some players get a free round.',
      ],
      words: [
        'Every match has one loser, and the loser goes home.',
        'Everyone except the winner must lose once. So there are 63 losers and 63 matches.',
      ],
      more: {
        q: '100 teams are in a knockout with one extra match for the third place. How many matches are there?',
        paper: [
          ['100 − 1 = 99', 'The usual count: one loser in each match.'],
          ['99 + 1 = 100', 'The match for the third place sends nobody out, so add it separately.'],
          { ans: '100' },
        ],
      },
      slip: 'Adding 32 + 16 + 8 … by hand. It is slow, and it goes wrong if the number is not 2, 4, 8, 16 and so on.',
      try: {
        q: 'How many matches does a knockout with 37 players have?',
        paper: [['37 − 1 = 36', 'Everyone but the winner loses once.'], { ans: '36' }],
        a: '36.',
      },
    },
    overlap: {
      why: 'If everyone is in at least one group, the two groups should add up to the number of people. When they add up to more, the extra is the people who were counted in both groups.',
      steps: [
        'If some people are in neither, take them out of the total first.',
        'Everyone else is in exactly one group.',
      ],
      words: [
        'Count the tea lovers and the coffee lovers.',
        'There are only 20 people. The extra 7 were counted twice, so they like both.',
        'Draw it to check: 5 + 7 + 8 = 20 ✓.',
      ],
      more: {
        q: 'In a class of 50, 30 play chess, 25 play carrom and 5 play neither. How many play just one game?',
        paper: [
          ['50 − 5 = 45', 'Those who play at least one.'],
          ['30 + 25 − 45 = 10', 'The extra is those who play both.'],
          ['45 − 10 = 35', 'The rest play exactly one.'],
          { ans: '35' },
        ],
      },
      slip: 'Forgetting those who are in neither group.',
      try: {
        q: 'All 40 guests take tea or coffee. 28 take tea and 20 take coffee. How many take both?',
        paper: [['28 + 20 = 48', 'Add the groups.'], ['48 − 40 = 8', 'The extra was counted twice.'], { ans: '8' }],
        a: '8.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Draw five boxes. The middle one of five is the 3rd, with two on each side.',
    ],
    '1c': [
      'Draw the boxes and see which clue lets you fill one at once.',
      'This clue names an exact place, so there is nothing to guess.',
      'These have many possible places. They become useful after the first box is filled.',
    ],
    '2c': [
      '11 students are above him. Those below are what we need to find.',
      'Take away Ravi and all above him.',
      'Count from the bottom: these 18 first, and then Ravi.',
    ],
    '3c': [
      'Two clues share Pencil, so join them into one chain.',
      'Cap is only known to be less than Book. But the question doesn’t need Cap.',
    ],
  },

  why: {
    'csat-2022-A-017': [
      'Don’t count the rounds. There are no draws, so each match sends exactly one player home.',
      'Everyone except the winner must go home once. So 149 players lose, in 149 matches: option (c).',
    ],
    'csat-2017-A-018': [
      'Only those who passed are in the list. So first find how long the list is.',
      'Draw the list. 21 are above Ramesh, because he is 22nd.',
      'The rest of the list is below him.',
      'Counting from the bottom, those 15 come first and then Ramesh: option (c).',
    ],
    'csat-2018-A-037': [
      'The first two clues share Pencil, so join them into one chain.',
      'The third clue joins Cap only to Book, from below. So Cap can be anywhere under Book.',
      'Options (a), (c) and (d) compare Cap with Pen or Pencil, and nothing is known about that. Option (b) follows from the chain.',
    ],
    'csat-2020-A-035': [
      'Draw the row from left to right. A is 16th. G is to the right of A and also to the right of V.',
      'G is 11 places to the right of A, so add 11.',
      'G is 3 places to the right of V. So V is 3 places before G.',
      'V is 18th from the right end. So 17 boys stand after V.',
      'V and all before him are 24. Add the 17 after him: option (b).',
    ],
    'csat-2017-A-013': [
      'Chemistry comes after exactly two tests, so it is third. Put the sure clue first.',
      'Say the confusing clue slowly. There is a test just after Biology, and Physics is before that test.',
      'Now try Biology in each place. If it is 1st, the test after it is 2nd. Physics would have to be before the 2nd, but Biology is there.',
      'If Biology is 2nd, the test after it is Chemistry, the 3rd. Physics must be before it, and the 1st place is free. It works.',
      'If Biology is 4th, there is no test after it. So this is out.',
      'Only Mathematics is left for the last place: option (c).',
    ],
    'csat-2018-A-042': [
      'Add those with shirts and those with pants.',
      'There are only 19 boys, and every boy has at least one of the two. So the extra 6 were counted twice. They wear both.',
      'Draw it to check: 5 + 6 + 8 = 19 ✓. Option (c).',
    ],
    'csat-2022-A-030': [
      'Start with the surest clue. 11 people are ahead of C, so C is 12th.',
      '7 people between B and C means that B is 8 places away. It can be on either side.',
      'We want the shortest queue. So the people should stand close together and share the space. Take B ahead of C.',
      '4 people between A and B means 5 places away. Take A at the 9th place, between B and C.',
      'Draw it to see all the gaps.',
      'A is 9th, and 13 people stand behind A. So the queue has 22 people: option (a).',
    ],
    'csat-2017-A-059': [
      'Two pairs are 6 places apart. In a row of 8, only 1–7 and 2–8 are 6 apart. So these two pairs take these four places.',
      'F is just to the right of G, and E is F’s other neighbour. So the three stand together as G F E.',
      'Try E in the 8th place. Then F is 7th. But the 7th place belongs to C or H, so this fails.',
      'So E is 7th. Then A, six to its left, is 1st. The other pair takes 2 and 8: C and H.',
      'Fill in what we know. G and F go just before E.',
      'B and D are left for places 3 and 4. B is not next to G, so B can’t be 4th.',
      'Read the options against this row. G (5th) is just to the right of D (4th): option (c).',
    ],
    'csat-2019-A-076': [
      'The highest is either C or F. F is second, so C must be first. The rule says that when C is first, E is last.',
      'Fill the sure places.',
      'D is above A, and A is above B. So these three keep this order.',
      'Three places are left for D, A and B, in that order. B is fifth: option (c).',
    ],
    'csat-2023-A-054': [
      'Find the pattern. From 1 to 2 is one step, from 2 to 4 is two steps, from 4 to 7 is three steps. Each pass is one step longer.',
      'There are 40 children in the circle. The ring is back with child 1 when the total number of steps is a full round: 40, or 80, or 120.',
      'Keep adding the steps and watch for one of these totals.',
      'The total goes from 36 to 45, so it jumps past 40. And from 78 to 91, past 80.',
      '1 + 2 + … + 15 is exactly 120, so the ring is back after 15 passes: option (b).',
    ],
    'csat-2023-A-038': [
      'First use all five statements. F is older than A, A is older than B, and D is older than F. C is the same age as D, and E is the youngest. So C and D are the oldest.',
      'The question asks how many are needed. So remove one statement at a time and see whether the answer is still sure.',
      'Each time one is removed, somebody else could be the oldest, or we can’t be sure of both C and D.',
      'So we can’t do without any of them: option (d).',
    ],
  },
}
