// Fuller explanations for the counting lesson. Format: see ../index.js.

export default {
  tools: {
    'and-or': {
      why: 'With 3 starters and 4 mains, each starter can go with any of the 4 mains. That is 4 + 4 + 4 = 3 × 4 meals. So one choice after another means multiply. But if you pick a thali instead, you don’t use the starters at all. A separate route is added.',
      steps: [
        'Say the task as a sentence: “first a starter, and then a main”.',
        'Draw a box for each step and write the number of options in it.',
        'Listen for “or”. If you can finish the whole task in another way, count that way fully, then add.',
      ],
      words: [
        'Two steps: first a starter, then a main. One box for each step, with the number of choices in it. Each of the 3 starters can go with any of the 4 mains, so multiply.',
        'A meal needs a starter and also a main. Two steps, so multiply.',
        'Or a thali, which is a complete meal by itself. Add the 5 thalis.',
      ],
      more: {
        q: 'A lock code is 1 letter from A, B, C followed by 2 digits. How many codes are possible?',
        paper: [
          {
            slots: ['3', '10', '10'],
            under: ['letter', 'digit', 'digit'],
            why: '0 to 9 are ten digits, not nine.',
          },
          [
            '3 × 10 × 10 = 300',
            'The question doesn’t stop you from repeating a digit, so the second digit also has 10 options.',
          ],
          {
            ans: '300',
          },
        ],
      },
      slip: 'Adding when both steps are needed. Ask: do I have to do both (multiply), or only one of them (add)?',
      try: {
        q: 'There are 2 trains and 3 buses from A to B, and 4 buses from B to C. How many ways are there to go from A to C?',
        paper: [
          ['2 + 3 = 5', 'From A to B you take a train or a bus, just one of them. So add.'],
          ['5 × 4 = 20', 'Then you must also go from B to C. A second step, so multiply by 4.'],
          {
            ans: '20',
          },
        ],
        a: 'A to B: 5 ways. Then B to C: 4 ways. 5 × 4 = 20.',
      },
    },
    fussy: {
      why: 'If you fill the easy slots first, you may use up something that the strict slot needed. Then the count for the strict slot keeps changing. Filling the strict slot first avoids that: everything after it is simple.',
      steps: [
        'One line for each place or person.',
        'Strict means few options: “must be 5”, “only R or S”, “can’t be 0”.',
        'After each slot is filled, there is one less thing to choose from (if repeats are not allowed).',
        'Check the first slot once more. A number can’t start with 0.',
      ],
      words: [
        [
          ['last slot: 1 way', 'It must be 5. Fill it first.'],
          ['first slot: 4 ways', 'Four digits are left: 1, 2, 3, 4.'],
          ['second slot: 3 ways', 'One more has been used.'],
        ],
        'All the slots are needed, so multiply.',
      ],
      more: {
        q: 'How many 3-digit even numbers can be made from 1, 2, 3, 4, 5 with no repeats?',
        paper: [
          {
            slots: ['4', '3', '2'],
            under: ['2nd', '3rd', 'first: 2 or 4'],
            why: [
              ['last slot: 2 ways', 'An even number must end in 2 or 4.'],
              ['then 4, then 3', 'Four digits are left for the first slot, and three for the middle.'],
            ],
          },
          ['4 × 3 × 2 = 24', 'All three slots must be filled, so multiply the number of choices.'],
          {
            ans: '24',
          },
        ],
      },
      slip: 'Going from left to right out of habit. Start with the slot that has a rule, wherever it is.',
      try: {
        q: 'In how many ways can A, B, C and D stand in a line if A must be first?',
        paper: [
          {
            slots: ['1', '3', '2', '1'],
            under: ['A', '', '', ''],
            why: 'The strict place is the first one: only A can stand there. The others fill the rest.',
          },
          ['3 × 2 × 1 = 6', 'Multiply the choices for the other three places.'],
          {
            ans: '6',
          },
        ],
        a: 'A is fixed. The other three can stand in 6 ways.',
      },
    },
    complement: {
      why: '“Not together” can happen in many different ways, which are hard to list. “Together” is just one situation and is easy to count. Since every arrangement is one or the other, take “together” away from everything.',
      steps: [
        'For n different people in a row, that is n × (n − 1) × … × 1.',
        'Bad means the opposite of what the question asks for.',
        'Good = all − bad.',
        'If A and B must be together, tie them into one parcel. Three people become two parcels. Then multiply by 2, because AB and BA are different.',
      ],
      words: [
        'First count every way to seat A, B and C, without any rule: 3 choices, then 2, then 1.',
        'Now count the bad ones. Tie A and B into one parcel. The parcel and C can stand in 2 ways. Inside the parcel it can be AB or BA, so multiply by 2.',
        'Take the bad ones away from all. What is left is A C B and B C A.',
      ],
      more: {
        q: 'A coin is tossed 3 times. In how many results is there at least one head?',
        paper: [
          [
            'all: 2 × 2 × 2 = 8',
            'Each toss has 2 results and there are 3 tosses, so multiply 2 three times.',
          ],
          [
            'no head: TTT → 1',
            'The opposite of “at least one head” is “no head at all”, and that happens in only one way.',
          ],
          ['8 − 1 = 7', 'All results minus the one bad result leaves the good ones.'],
          {
            ans: '7',
          },
        ],
      },
      slip: 'Forgetting to multiply by 2 for the order inside the parcel.',
      try: {
        q: 'Four friends sit in a row. In how many ways are P and Q not next to each other?',
        paper: [
          ['4 × 3 × 2 × 1 = 24', 'All the ways to seat four friends.'],
          [
            '[PQ] R S → 6 × 2 = 12',
            'Count the bad ones, with P and Q together. Three things can stand in 6 ways, and P and Q can swap: × 2.',
          ],
          ['24 − 12 = 12', 'Take the bad ones away from all.'],
          {
            ans: '12',
          },
        ],
        a: '24 − 12 = 12.',
      },
    },
    repeats: {
      why: 'If the two Ls in LEVEL were painted red and blue, swapping them would give a new arrangement. In plain letters it looks the same. So every real word has been counted 2 times because of the Ls, and 2 times again because of the Es. Dividing removes the copies.',
      steps: [
        'n! means n × (n − 1) × … × 1. So 5! = 120 and 4! = 24.',
        'Three copies of one item means dividing by 3! = 6, not by 3.',
      ],
      words: [
        'Look for letters that repeat. Only these cause copies.',
        '5! = 120 counts the five letters as if all were different. The two Ls can swap in 2 ways and the two Es in 2 ways, so every word was counted 2 × 2 = 4 times. Divide by 4.',
      ],
      more: {
        q: 'How many different words can be made from the letters of BANANA?',
        paper: [
          ['6 letters: A × 3, N × 2, B × 1', 'Count each letter first. As and Ns repeat.'],
          ['6! = 720', 'Arrange 6 letters as if they were all different: 6 × 5 × 4 × 3 × 2 × 1.'],
          [
            '3! × 2! = 6 × 2 = 12',
            'The three As can swap among themselves in 6 ways and the two Ns in 2 ways. So each word was counted 12 times.',
          ],
          ['{720/12} = 60', 'Each real word was counted 12 times, so divide to remove the copies.'],
          {
            ans: '60',
          },
        ],
      },
      slip: 'Dividing by the number of copies instead of its factorial. For three copies divide by 6, not 3.',
      try: {
        q: 'How many different numbers can be made using all the digits 1, 1, 2?',
        paper: [
          [
            '{3!/2!} → {6/2} = 3',
            'Three digits can stand in 3! = 6 ways. The two 1s look the same, so divide by 2.',
          ],
          {
            ans: '3',
          },
        ],
        a: '112, 121, 211.',
      },
    },
    choose: {
      why: 'Picking Asha then Ravi gives the same team as Ravi then Asha. If you count in order, you count every pair twice. That is why you divide by 2 for pairs. For groups of three, each group is counted 3 × 2 × 1 = 6 times.',
      steps: [
        'To choose 2 from 4: 4 × 3 ÷ 2 = 6. To choose 3 from 5: 5 × 4 × 3 ÷ 6 = 10.',
        'Think about what makes the shape. A rectangle has a top, a bottom, a left and a right side. So it needs two lines of each kind.',
        'Points on one straight line can’t make a triangle, so take those groups away.',
      ],
      words: [
        'Draw it. Every rectangle uses two flat lines (top and bottom) and two standing lines (left and right).',
        'The top and the bottom: 3 × 2 ÷ 2 = 3 pairs. Divide by 2 because line 1 with line 2 is the same pair as line 2 with line 1.',
        'The left and the right sides are chosen the same way.',
        'Any top-bottom pair can go with any left-right pair. Both are needed, so multiply.',
      ],
      more: {
        q: '6 people meet and each shakes hands once with every other. How many handshakes are there?',
        paper: [
          [
            '{6 × 5/2} = 15',
            'Each of the 6 people shakes 5 hands, which gives 30. But A with B and B with A is one handshake, so divide by 2.',
          ],
          {
            ans: '15',
          },
        ],
      },
      slip: 'Forgetting to divide. If changing the order gives nothing new, you must divide.',
      try: {
        q: 'There are 5 points and no three are on one line. How many triangles can be drawn?',
        paper: [
          [
            '{5 × 4 × 3/6} = 10',
            'A triangle needs 3 points. 5 × 4 × 3 counts each triangle 6 times, once for every order of its corners. So divide by 6.',
          ],
          {
            ans: '10',
          },
        ],
        a: 'Choose 3 from 5: 10.',
      },
    },
    list: {
      why: 'When the numbers are small, a neat list is faster than any formula. The trick is order. If you always start from the biggest item and move in one direction, nothing is missed or repeated.',
      steps: [
        'The biggest item has the fewest possible values, so the list stays short.',
        'Ask how much is left after using the big item, then how many of the next item fit.',
        'If the smallest item is worth 1, it fills any gap. Then you don’t need to count it separately.',
      ],
      words: [
        [
          ['0 of ₹5 → 12 of ₹1', 'Start with none of the big coin.'],
          ['1 of ₹5 → 7 of ₹1', '12 − 5 = 7.'],
          ['2 of ₹5 → 2 of ₹1', '12 − 10 = 2. Three coins of ₹5 would be ₹15, which is too much.'],
        ],
      ],
      more: {
        q: 'In how many ways can ₹20 be paid with ₹10, ₹5 and ₹1 coins?',
        paper: [
          {
            grid: [
              ['₹10', 'left', '₹5 can be', 'ways'],
              ['0', '20', '0–4', '5'],
              ['1', '10', '0–2', '3'],
              ['2', '0', '0', '1'],
            ],
            why: [
              [
                '0 of ₹10 → 5 ways',
                '₹20 is left. You can use 0, 1, 2, 3 or 4 coins of ₹5. ₹1 coins fill the rest.',
              ],
              ['1 of ₹10 → 3 ways', '₹10 is left: 0, 1 or 2 coins of ₹5.'],
              ['2 of ₹10 → 1 way', 'Nothing is left.'],
            ],
          },
          ['5 + 3 + 1 = 9', 'Each row is a separate case, so add the ways.'],
          {
            ans: '9',
          },
        ],
      },
      slip: 'Forgetting the zero row. “None of this item” is a proper choice unless the question says otherwise.',
      try: {
        q: 'In how many ways can ₹15 be paid with ₹5 and ₹2 coins?',
        paper: [
          ['₹5 × 1 → 10 left ✓', 'One ₹5 coin leaves ₹10, which is five ₹2 coins.'],
          ['₹5 × 3 → 0 left ✓', 'Three ₹5 coins make exactly ₹15.'],
          ['₹5 × 0 or 2 → odd left ✗', 'These leave ₹15 or ₹5. Coins of ₹2 can’t make an odd amount.'],
          {
            ans: '2 ways',
          },
        ],
        a: 'One ₹5 with five ₹2 coins, or three ₹5 coins.',
      },
    },
    worst: {
      why: '“To be sure” means it must work even on your unluckiest day. So imagine someone hands you only useless items until none are left. The very next one has to help.',
      steps: [
        'Ask how many you can pick and still fail. Make that number as big as possible.',
        'If you can fail with 15, then 16 is the smallest number that can’t fail.',
      ],
      words: [
        'Imagine the worst luck: two socks of different colours, so still no pair.',
        'There are only two colours. The third sock has to be the same as one of the first two. The numbers 6 and 4 don’t matter.',
        'The third sock must match one of them. The numbers 6 and 4 don’t matter here.',
      ],
      more: {
        q: 'A box has 5 red, 6 blue and 9 green pens. How many must be taken to be sure of a red one?',
        paper: [
          ['worst luck: 6 + 9 = 15', 'All the blue and all the green pens could come out first.'],
          ['15 + 1 = 16', 'After those 15, only red ones are left. So the next one must be red.'],
          {
            ans: '16',
          },
        ],
      },
      slip: 'Answering with the lucky case. You might get a red pen on the first try, but you can’t be sure of it.',
      try: {
        q: 'How many people are needed to be sure that two were born in the same month?',
        paper: [
          [
            '12 + 1 = 13',
            'The worst luck is 12 people with 12 different months. The next person must repeat one.',
          ],
          {
            ans: '13',
          },
        ],
        a: '12 people could all have different months.',
      },
    },
    probability: {
      why: 'If all results are equally likely, the chance is simply the share of results you want. 2 good results out of 4 is the same as 50 out of 100.',
      steps: [
        'Two coins give 4 results, not 3: HT and TH are different.',
        'Mark the good ones in your list.',
        'A probability is never more than 1. If yours is, something was counted twice.',
      ],
      words: [
        [
          'All 4 results of two coins.',
          ['HT and TH', 'These two have exactly one head.'],
        ],
        'Chance = good results ÷ all results. 2 of the 4 are good.',
      ],
      more: {
        q: 'Two dice are thrown. What is the chance that the total is 7?',
        paper: [
          [
            'all: 6 × 6 = 36',
            'Each die has 6 faces, and any face of one can come with any face of the other.',
          ],
          ['1+6, 2+5, 3+4, 4+3, 5+2, 6+1', '2 + 5 and 5 + 2 are different throws, so count both.'],
          ['{6/36} = {1/6}', 'Good results ÷ all results. Cut by 6.'],
          {
            ans: '{1/6}',
          },
        ],
      },
      slip: 'Treating unequal results as equal. “Total 2” and “total 7” are not equally likely with two dice.',
      try: {
        q: 'One card is numbered 1 to 10. What is the chance that it shows a prime number?',
        paper: [
          ['2, 3, 5, 7 → 4', 'List the good results. 1 is not a prime.'],
          ['{4/10} = {2/5}', 'Good results ÷ all 10 results. Cut by 2.'],
          {
            ans: '{2/5}',
          },
        ],
        a: 'There are 4 primes out of 10 numbers.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Two choices, one after the other. Make a box for each.',
      'For each of the 4 roads you can take any of the 5. So multiply.',
    ],
    '2c': [
      'Count the letters, and see which of them come twice.',
      '4 letters can stand in 4! ways. But changing the two O’s gives the same word, so divide by 2!.',
    ],
    '4c': [
      'Count all the balls that could come out.',
      'Count the ones that we want. Chance is wanted ÷ all.',
    ],
  },

  why: {
    'csat-2011-A-034': [
      [
        ['A → B: 4 ways', 'You must do this part of the trip first.'],
        ['B → C: 6 ways', 'After any of the 4 routes, you still have all 6 choices.'],
      ],
      'Both parts are needed, so multiply: option (a).',
    ],
    'csat-2022-A-027': [
      'Draw the roads. You can go from A to C in two kinds of ways: through B, or directly.',
      'Through B you need two roads: one of 3 and then one of 4. Both are needed, so multiply.',
      'These roads go straight from A to C.',
      'You take one kind of trip or the other, so add. Option (c).',
    ],
    'csat-2020-A-067': [
      'D must be first and I must be last, so there is nothing to choose in those two places.',
      'Three letters are left for the three middle places. First place 3 choices, then 2, then 1: 3 × 2 × 1 = 6.',
      [
        'E, L and H fill the three middle places. 3 choices, then 2, then 1.',
        ['6 words', 'Option (d).'],
      ],
    ],
    'csat-2022-A-018': [
      'Every digit must be odd, so only these five can be used.',
      'Three slots, because it is a 3-digit number. Fill the last slot first, because it has the strictest rule. Then 4 digits are left for the first slot and 3 for the middle.',
      'A number divisible by 5 ends in 0 or 5. 0 is not odd, so it must be 5: only 1 way.',
      'All three digits are needed, so multiply: option (b).',
    ],
    'csat-2017-A-057': [
      [
        'All the ways to stand 4 children in a row.',
        [
          '[GG] B B',
          '“Girls not together” has many cases, so count “girls together” instead. Tie the two girls into one block.',
        ],
      ],
      '“Not together” has many cases, so count “together” first. Tie the two girls into one block. The block and the 2 boys are 3 things to arrange.',
      'Inside the block the two girls can swap places.',
      'What is left is the arrangements with the girls apart. Option (c).',
    ],
    'csat-2021-A-066': [
      'Five digits, so five slots. The first slot decides how big the number is, so start there.',
      'If it starts with 2, it is only twenty-something thousand. So the first digit has to be 3.',
      'One 3 has been used. These four digits go into the other four slots.',
      '4! = 24 arranges them as if all were different. But the two 2s look the same and the two 3s look the same, so divide by 2 for each.',
    ],
    'csat-2019-A-014': [
      'Draw a small one. A parallelogram has two sides from one set of lines and two sides from the other set.',
      'Choose 2 of the 4 lines in the first set. Divide by 2, because lines 1 and 3 are the same pair as lines 3 and 1.',
      'The other set also has 4 lines, so it also gives 6 pairs.',
      'Any pair from the first set can go with any pair from the second. You need both, so multiply: option (d).',
    ],
    'csat-2023-A-066': [
      [
        ['stripe 1: 3 colours', 'Nothing is above it, so any of the three will do.'],
        ['stripe 2: 2 colours', 'It can’t have the colour of stripe 1.'],
        [
          'stripes 3 and 4: 2 each',
          'Each only has to differ from the stripe just above it. Stripe 3 may use the colour of stripe 1 again.',
        ],
      ],
      'A stripe only has to differ from the stripe just above it. So it can take any of the 3 colours except one: 2 choices each. Stripe 3 may repeat the colour of stripe 1.',
      'Option (c). “Some or all of the colours” means you don’t have to use all three.',
    ],
    'csat-2017-A-056': [
      'Write how many balls there are of each colour.',
      'You fail as long as one colour is missing. The longest you can fail is when the smallest group, red, is the one missing.',
      'All the green and all the white balls come out first. 15 balls and still no red.',
      [
        'Only red balls are left, so the next one completes the set. Option (b).',
        [
          'why not the others',
          'If green were missing, you would have at most 7 + 5 = 12 balls. That is less than 15, so red is the worst case.',
        ],
      ],
    ],
    'csat-2018-A-039': [
      'Put the given facts in a table: how many balls of each colour, and what share has each number. For black, 100 − 45 − 30 = 25, so 25% have a 1.',
      'He wins with a red ball numbered 3. 40% of the 15 red balls have a 3.',
      'He also wins with a black 1 or 2. That is 25% + 45% = 70% of the 20 black balls.',
      'Winning balls go on top, all the balls go below.',
      'Cut both by 5: option (b).',
    ],
    'csat-2023-A-005': [
      [
        [
          'fix the sixes first',
          'A six is the biggest score, so it has the fewest possible values: 0, 1, 2, 3 or 4, because 5 sixes would be 30.',
        ],
        [
          '0 sixes → 7 ways',
          '25 runs are left. Fours can be 0 to 6, since 6 × 4 = 24. Singles fill the rest.',
        ],
        ['1 six → 5 ways', '19 left: fours can be 0 to 4.'],
        ['2 sixes → 4 ways', '13 left: fours can be 0 to 3.'],
        ['3 sixes → 2 ways', '7 left: fours can be 0 or 1.'],
        ['4 sixes → 1 way', '1 left: no fours.'],
      ],
      '',
      'Option (b). “Irrespective of the sequence” means the order of the shots doesn’t matter, so you count only how many of each.',
    ],
    'csat-2023-A-068': [
      'One slot for each task. Write the number of people who can do it, starting with the strictest task.',
      'Task 2: only R or S, so 2 ways. Task 1: not P or Q, so T or whichever of R and S is free, 2 ways. Then 3, 2 and 1 people are left for the other tasks.',
      'All five tasks must be given to someone, so multiply: option (d).',
    ],
  },
}
