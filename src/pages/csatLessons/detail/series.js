// Fuller explanations for the number and letter series lesson. Format: see ../index.js.

export default {
  tools: {
    gaps: {
      why: 'A series is like a staircase. You may not see the rule in the height of the steps, but you will see it in how much you climb each time. So write the climbs, and look at them as a new series.',
      steps: [
        'Write them under and between the numbers, with + or −.',
        'If the first gaps grow slowly, the second gaps are often all the same.',
        'Primes: 2, 3, 5, 7, 11, 13, 17. Odd numbers: 1, 3, 5, 7, 9. They look alike, but 9 is not a prime.',
      ],
      words: [
        'Write the gap between each pair of numbers. The gaps are the odd numbers: 1, 3, 5, 7.',
        'The next odd number is 9, so add it to the last term.',
      ],
      more: {
        q: '4, 7, 13, 22, 34, ?',
        paper: [
          { grid: [['4', '7', '13', '22', '34'], ['', '+3', '+6', '+9', '+12']], why: 'Write the gaps. They go up by 3 each time.' },
          ['34 + 15 = 49', 'The next gap is 15.'],
          { ans: '49' },
        ],
      },
      slip: 'Stopping after two gaps. +2 and +3 may be going to 4 or to 5 (primes). Look at all of them.',
      try: {
        q: '50, 48, 44, 38, 30, ?',
        paper: [['−2, −4, −6, −8', 'Write the gaps.'], ['30 − 10 = 20', 'The next gap is −10.'], { ans: '20' }],
        a: '20.',
      },
    },
    ratios: {
      why: 'Adding makes a series grow slowly. Multiplying makes it run. If each number is about two or three times the one before, multiplying is at work, perhaps with a little added after it.',
      steps: [
        'Do it for at least three pairs.',
        'The multiplier itself may go up in steps.',
        'If the ratio is a little more than 3 each time, try × 3 and see what is left over.',
      ],
      words: [
        'Each number is about double the one before. Try × 2: 1 × 2 = 2, and we need 3. So + 1.',
        'Test the same rule on the next pair. It works.',
        'And again.',
        'And again. Now we can trust the rule.',
        'Use it once more for the missing number.',
      ],
      more: {
        q: '3, 8, 23, 68, ?',
        paper: [
          ['3 × 3 − 1 = 8', 'The numbers grow by about 3 times. 9 is one too many, so − 1.'],
          ['8 × 3 − 1 = 23', 'It works again.'],
          ['23 × 3 − 1 = 68', 'And again.'],
          ['68 × 3 − 1 = 203', 'The missing number.'],
          { ans: '203' },
        ],
      },
      slip: 'Trusting the rule after one pair. Any two numbers fit many rules. Test it on the third and fourth.',
      try: {
        q: '2, 4, 12, 48, ?',
        paper: [['× 2, × 3, × 4', 'Divide each number by the one before.'], ['48 × 5 = 240', 'The next multiplier is 5.'], { ans: '240' }],
        a: '240.',
      },
    },
    powers: {
      why: 'Squares and cubes are the most common hidden numbers. If you know 1, 4, 9, 16, 25, 36 and 1, 8, 27, 64, 125, 216 by heart, then 26 looks like 25 + 1 and 60 looks like 64 − 4.',
      steps: [
        'Put the term number, 1, 2, 3 …, next to each term.',
        'See what must be added or multiplied to reach the term, and look for a pattern in that.',
        'It is a hint, not a proof. Then test the cubes.',
      ],
      words: [
        'Try to write each term with the square of its place. The first is 1² × 2.',
        'The second is 2² × 3.',
        'The third is 3² × 4.',
        'The fourth is 4² × 5. So the rule is: the square of the place × the next number.',
        'The fifth fits too.',
        'So the sixth is 36 × 7.',
      ],
      more: {
        q: '2, 9, 28, 65, ?',
        paper: [
          ['1³ + 1 = 2', 'All the numbers are close to cubes. 1 more than 1.'],
          ['2³ + 1 = 9', '1 more than 8.'],
          ['3³ + 1 = 28', '1 more than 27.'],
          ['4³ + 1 = 65', '1 more than 64.'],
          ['5³ + 1 = 126', 'So the next is 1 more than 125.'],
          { ans: '126' },
        ],
      },
      slip: 'Not knowing the cubes. Learn them up to 10. Most of these questions take ten seconds after that.',
      try: {
        q: '0, 3, 8, 15, 24, ?',
        paper: [['1² − 1, 2² − 1, 3² − 1 …', 'Each is one less than a square.'], ['6² − 1 = 35', 'The sixth term.'], { ans: '35' }],
        a: '35.',
      },
    },
    alternate: {
      why: 'If a series goes up, down, up, down, there are probably two quiet series mixed together, like cards from two packs. Separate the packs and each one becomes easy.',
      steps: [
        'Put a circle around the 1st, 3rd, 5th … terms.',
        'They may have two very different rules.',
        'Count carefully whether the blank is in an odd or an even place.',
      ],
      words: [
        'Take the 1st, 3rd, 5th and 7th terms. They go up by 2. The blank is the 7th, so it belongs here.',
        'The even places go down by 2. We don’t need them, but they show that the split is right.',
      ],
      more: {
        q: '3, 40, 6, 35, 12, 30, 24, ?',
        paper: [
          ['odd places: 3, 6, 12, 24', 'These double.'],
          ['even places: 40, 35, 30, ((25))', 'These fall by 5. The blank is the 8th, so it is in this series.'],
          { ans: '25' },
        ],
      },
      slip: 'Continuing the wrong one. Count the place of the blank before you answer.',
      try: {
        q: '1, 9, 2, 7, 3, 5, ?',
        paper: [['odd places: 1, 2, 3, ((4))', 'The blank is the 7th, an odd place.'], { ans: '4' }],
        a: '4.',
      },
    },
    blocks: {
      why: 'A long string of letters is usually one short word written again and again. Find the length of that word, cut the string into pieces of that length, and put them one under the other. Then each column has just one letter, and the blanks fill themselves.',
      steps: [
        'Count the letters and blanks. The length must divide this number.',
        'Use one row for each block.',
        'If a column has two different letters, the length is wrong. Try another.',
      ],
      words: [
        'There are 9 places, so try blocks of 3. Each block starts with a b.',
        'The blank is always in the third place. For the word to be the same each time, it takes one new letter, c.',
      ],
      more: {
        q: 'Fill the blanks: a_ba_bb_abba (the block has 4 letters)',
        paper: [
          ['a_ba / _bb_ / abba', 'There are 12 places, so three blocks of 4.'],
          ['a__b__ba / __a__bb__a__ / abba', 'The last row has no blank, so copy it into the others.'],
          { ans: 'b, a, a' },
        ],
      },
      slip: 'Filling the blanks one by one from left to right. Cut into blocks first.',
      try: {
        q: 'Fill the blanks: xy_xy_xyz',
        paper: [['xy_ / xy_ / xyz', 'Blocks of 3. The last one is complete.'], { ans: 'z, z' }],
        a: 'z and z.',
      },
    },
    counting: {
      why: 'The blocks grow: 1 letter, then 2, then 3. To find the 100th letter you don’t have to write them all. Jump over the full blocks with the formula for 1 + 2 + 3 + … + n, and then walk the last few steps.',
      steps: [
        'After 4 blocks: 1 + 2 + 3 + 4 = 10 = 4 × 5 ÷ 2.',
        'Double the place and look for two numbers in a row that multiply to just under it. For 100: 200 is just over 13 × 14 = 182.',
        'What is left is the place inside the next block.',
      ],
      words: [
        'Add the lengths of the blocks until you are just below 20. Five blocks use 15 letters.',
        'We need 5 more letters.',
        'The sixth block starts again from A. Its 5th letter is E.',
      ],
      more: {
        q: 'In 1, 2, 2, 3, 3, 3, 4, 4, 4, 4 …, which number is in the 50th place?',
        paper: [
          ['{9 × 10/2} = 45', 'After the nines there are 45 numbers.'],
          ['50 − 45 = 5', 'So the 50th is the 5th one in the next group.'],
          ['next group: 10, 10, 10 …', 'Ten tens come after the nines.'],
          { ans: '10' },
        ],
      },
      slip: 'Answering with the block number instead of the letter inside it.',
      try: {
        q: 'In A AB ABC ABCD …, which letter is 12th?',
        paper: [['1 + 2 + 3 + 4 = 10', 'Four blocks use 10 letters.'], ['12 − 10 = 2', 'The 2nd letter of the next block.'], { ans: 'B' }],
        a: 'B.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Write the gaps. They grow by 1 each time.',
      'So the next gap is 5.',
    ],
    '1c': [
      'The numbers grow fast, so divide each by the one before. The multipliers are 2, 3 and 4.',
      'The next multiplier is 5.',
    ],
    '2c': [
      'Each number is close to a square. 3 is one less than 4.',
      '8 is one less than 9.',
      '15 is one less than 16.',
      '24 is one less than 25.',
      'The squares were of 2, 3, 4 and 5. Next comes 6.',
    ],
    '3c': [
      'It goes up and down, so there are two series. Take the 1st, 3rd and 5th. The blank is the 7th, so it is here.',
      'The other series, just to check that the split is right.',
    ],
    '4c': [
      'Change the letters to their places and write the gaps. They grow by 1.',
      'The 15th letter is O.',
    ],
  },

  why: {
    'csat-2026-A-057': [
      'Each number is the sum of the two before it. So the 3rd is the 1st + the 2nd.',
      'The 4th is the 2nd + the 3rd. Always use the last two.',
      'The 5th is the 3rd + the 4th.',
      'The 6th is the 4th + the 5th: option (d). Write the place of each number, so that you don’t stop at 29, the 5th.',
    ],
    'csat-2019-A-048': [
      'The numbers fall slowly, so write the gaps.',
      'They look like odd numbers, but 9 is missing: 3, 5, 7, 11, 13. So they are primes. The next prime is 17.',
      'Take 17 away from the last number: option (c). If you had taken them as odd numbers, you would have gone wrong.',
    ],
    'csat-2025-A-060': [
      'The numbers rise slowly, so write the gaps.',
      '2, 3, 5 and 7 are primes, so the next gaps are 11 and 13.',
      'Add 11 to get X.',
      'The question gives the number after X, so use it to check: it is 42 ✓. Option (c).',
    ],
    'csat-2022-A-004': [
      'It falls, stays the same, and then runs up. Gaps won’t show anything, so divide each number by the one before. 10 is half of 20.',
      '10 is 1 times 10.',
      '15 is 1.5 times 10. Now a pattern shows: 0.5, 1, 1.5.',
      'The next multiplier is 2. It fits.',
      'Then 2.5. It fits.',
      'So the next one is 3: option (d).',
    ],
    'csat-2025-A-036': [
      'X is near the beginning, so the rule is easier to see at the other end.',
      'Divide 18 by 12.',
      'The multiplier goes up by 0.5.',
      'And again by 0.5. So the rule is clear.',
      'Go back in the same steps: before 1.5 comes 1, and before that 0.5.',
      'The first multiplier is 0.5. So X is half of 24.',
      'Check the next one: 12 × 1 = 12 ✓. Option (b).',
    ],
    'csat-2021-A-050': [
      'Each number is a little more than 3 times the one before. 2 × 3 = 6, and we need 7, so + 1.',
      'Test it on the next pair ✓.',
      'And the next ✓.',
      'And the next ✓. The rule is sure.',
      'Use it to get X.',
      'The question gives the number after X, so check with it ✓. Option (c).',
    ],
    'csat-2022-A-075': [
      'The numbers grow fast but not by a fixed ratio. So try squares. The first is 1² × 2.',
      'The second is 4 × 3.',
      'The third is 9 × 4.',
      'The fourth is 16 × 5. The rule: the square of the place × the next number.',
      'The fifth is 25 × 6 ✓.',
      'So the sixth is 36 × 7: option (b).',
    ],
    'csat-2024-A-079': [
      'Write the gaps in the second row. They go 11, 25, 45, and show no clear pattern. So write the gaps of the gaps in the third row.',
      'The third row starts 14, 20. It goes up by 6, so continue it: 26, 32.',
      'Go back up. The next gap is 45 + 26.',
      'Add this gap to 84 to get the missing number.',
      'Check with the last number. The next gap is 71 + 32 = 103, and it reaches 258 ✓. Option (b).',
    ],
    'csat-2022-A-029': [
      'Cut the string into blocks. Each one starts from A and is one letter longer.',
      'So the number of letters used after n blocks is 1 + 2 + … + n.',
      'Find the last full block before place 100. 13 blocks use 91 letters, and 14 would use 105.',
      'So we need the 9th letter of the next block.',
      'The 14th block starts from A again. The 9th letter is I: option (c).',
    ],
    'csat-2023-A-055': [
      'Count the groups. Z comes 2 times, Y 3 times, X 4 times. A is the 26th letter from Z, so it comes 27 times.',
      'The total is 2 + 3 + … + 27. The formula starts from 1, so take the 1 away.',
      'There are 377 terms in all.',
      'The middle of 377 terms is the 189th, with 188 on each side.',
      'We need the letter at place 189. After k letters, 2 + 3 + … + (k + 1) terms are used. That is the usual formula plus k.',
      'Try k = 18. It uses exactly 189 terms. So the 189th term is the last one of the 18th letter.',
      'Count 18 letters back from Z. Z is 26, so the 18th is 27 − 18 = 9, which is I: option (b).',
    ],
  },
}
