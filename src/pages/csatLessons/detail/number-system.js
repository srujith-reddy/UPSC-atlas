// Fuller explanations for the number-system lesson. Format: see ../index.js.

export default {
  tools: {
    parity: {
      why: 'An even number can be split into pairs. An odd number has one left over. Put two odd numbers together and the two left-overs make a pair, so the total is even. You never need the real numbers: knowing odd or even is enough.',
      steps: [
        'Write O or E above each letter, so you don’t have to keep it in your head.',
        'Adding and subtracting follow the same rule: same type → even, different types → odd.',
        'One even number is enough to make a whole product even. So look for an even part first and you can often stop there.',
        'So a power never changes odd to even or even to odd. Ignore the small ², ³ on top.',
      ],
      words: [
        'p is odd and r is even. Odd minus even is odd: 5 − 2 = 3.',
        'Odd × odd is odd: 3 × 5 = 15. There is no even number in it.',
        [
          'p is odd and r is even. Different types, so p − r is odd.',
          ['O × O = O', 'Squaring an odd number keeps it odd.'],
          ['O × E = E', 'r is even, so the whole product is even. You could have seen this at once.'],
        ],
      ],
      more: {
        q: 'a and b are odd. Is a × b + a + b odd or even?',
        paper: [
          ['a × b → O × O = O', 'Both are odd, and odd × odd is odd.'],
          ['a + b → O + O = E', 'Odd + odd is even: 3 + 5 = 8.'],
          ['O + E = O', 'Now join the two parts: odd + even is odd.'],
          {
            ans: 'odd',
          },
        ],
      },
      slip: 'Mixing up the rules for adding and multiplying. Odd + odd is even, but odd × odd is odd.',
      try: {
        q: 'n is any whole number. Is n × (n + 1) odd or even?',
        paper: [
          [
            'n and n + 1 → one is even',
            'Even and odd numbers come one after the other. So one of two numbers in a row must be even.',
          ],
          ['O × E = E', 'One even number makes the whole product even.'],
          {
            ans: 'always even',
          },
        ],
        a: 'One of two neighbours is always even.',
      },
    },
    small: {
      why: 'Half of a half is a quarter. When you multiply by a number smaller than 1, you take only a part, so the result shrinks. That is why x² is smaller than x when x is between 0 and 1. Square roots go the other way.',
      steps: [
        '1/4 is a good choice because its square root is neat. 1/2 is not, since √(1/2) is messy.',
        'Square the top and the bottom separately: (1/4)² = 1/16.',
        'With 1 on top, a bigger bottom means a smaller fraction: 1/64 is less than 1/16.',
      ],
      words: [
        'Any value between 0 and 1 will do. Pick an easy one.',
        'Work out each expression with this one number.',
        'Read the row: with a number between 0 and 1, every higher power is smaller.',
      ],
      more: {
        q: 'If x is between 0 and 1, which is bigger: x or 1/x?',
        paper: [
          ['try x = {1/2}', 'Pick any easy number between 0 and 1.'],
          [
            '1 ÷ {1/2} = 2',
            'How many halves are there in 1? Two. So 1/x is more than 1, while x is less than 1.',
          ],
          {
            ans: '1/x is bigger',
          },
        ],
      },
      slip: 'Thinking that squaring always makes a number bigger. That is true only for numbers above 1 (and for negative numbers).',
      try: {
        q: 'x is between 0 and 1. Is x − x² positive or negative?',
        paper: [
          ['x = {1/2}', 'Pick any easy number between 0 and 1.'],
          [
            '{1/2} − {1/4} = {1/4}',
            'x² is a quarter, which is smaller than x. So something positive is left.',
          ],
          {
            ans: 'positive',
          },
        ],
        a: 'x is bigger than x², so it is positive.',
      },
    },
    ranges: {
      why: 'To make a sum as big as possible, make both parts as big as possible. To make a difference as big as possible, start high and take away as little as you can. So the answer always comes from the ends of the ranges.',
      steps: [
        'For the smallest sum, take both smallest values.',
        'The two ends are crossed: big minus small for the largest, small minus big for the smallest.',
        'With sum 10: 1 × 9 = 9, 2 × 8 = 16, 3 × 7 = 21, 4 × 6 = 24, 5 × 5 = 25. The product grows as the numbers come closer.',
        'If x can be from −5 to 3, then x² is largest at −5 (it is 25), and smallest at 0, which is inside the range.',
      ],
      words: [
        'A sum is largest when both numbers are as large as possible.',
        'For the smallest x − y, start as low as possible (x = 4) and take away as much as possible (y = 7).',
      ],
      more: {
        q: 'x is from −3 to 2 and y is from −4 to 5. What is the largest value of x × y?',
        paper: [
          {
            grid: [
              ['x × y', 'y = −4', 'y = 5'],
              ['x = −3', '((12))', '−15'],
              ['x = 2', '−8', '10'],
            ],
            why: [
              [
                'check all four corners',
                'With negative numbers you can’t just take the biggest values. Multiply every end of x with every end of y.',
              ],
              ['−3 × −4 = 12', 'Two negatives make a positive, and 12 is more than 2 × 5 = 10.'],
            ],
          },
          {
            ans: '12',
          },
        ],
      },
      slip: 'Using largest minus largest for “largest difference”. Take away the smallest value instead.',
      try: {
        q: 'x is from 3 to 9 and y is from 1 to 6. What is the largest x − y?',
        paper: [
          [
            '9 − 1 = 8',
            'A difference is largest when the first number is as big as possible and the second as small as possible.',
          ],
          {
            ans: '8',
          },
        ],
        a: 'Biggest x minus smallest y.',
      },
    },
    squares: {
      why: 'x² − y² always splits into (x − y) × (x + y). Test it: 25 − 9 = 16, and (5 − 3) × (5 + 3) = 2 × 8 = 16. So a question about squares becomes a question about pairs of factors, which you can list.',
      steps: [
        'Say it in words: difference times sum.',
        'x − y is smaller than x + y, so the smaller factor is the difference. Go through 1, 2, 3 … and keep those that divide the number.',
        'x is half of (small + big). That is a whole number only if the two factors are both odd or both even.',
      ],
      words: [
        'x² − y² always splits into (x − y)(x + y). So the difference times the sum is 15.',
        'Find two numbers that multiply to 15. The smaller one is x − y and the bigger one is x + y. Add them and halve to get x, then subtract to get y.',
      ],
      more: {
        q: 'How many pairs of natural numbers have squares that differ by 24?',
        paper: [
          {
            grid: [
              ['x − y', 'x + y', 'x', 'y'],
              ['1', '24', '✗', ''],
              ['2', '12', '7', '5'],
              ['3', '8', '✗', ''],
              ['4', '6', '5', '1'],
            ],
            why: 'List the squares next to the condition and tick those that fit.',
          },
          {
            ans: '2 pairs',
          },
        ],
      },
      slip: 'Counting every pair of factors. Leave out the pairs with one odd and one even factor.',
      try: {
        q: 'How many pairs of natural numbers have squares that differ by 21?',
        paper: [
          ['1 × 21 → 11, 10 ✓', '21 = (difference) × (sum). Difference 1 and sum 21 give 11 and 10.'],
          [
            '3 × 7 → 5, 2 ✓',
            'The other way to make 21. Difference 3 and sum 7 give 5 and 2. There are no more ways.',
          ],
          {
            ans: '2',
          },
        ],
        a: '121 − 100 and 25 − 4.',
      },
    },
    decimals: {
      why: 'Let x = 0.2727… Multiply by 100 and the decimal part stays the same: 100x = 27.2727… Subtract, and the endless tail disappears: 99x = 27. So x = 27/99.',
      steps: [
        'The block is the shortest piece that repeats: 27 in 0.2727…, and 6 in 0.666…',
        'One digit → 9, two digits → 99, three digits → 999.',
        'Cut by 3, 9 or 11: these divide the 9s. For 1.27…, work on 0.27… and add the 1 at the end.',
      ],
      words: [
        [
          ['block = 6', 'One digit repeats, so there is one 9 at the bottom.'],
          'Cut by 3.',
        ],
        'Bring back the whole number 2, which is 6/3.',
      ],
      more: {
        q: 'Write 0.4545… as a fraction.',
        paper: [
          ['block = 45 → {45/99}', 'Two digits repeat, so use 99.'],
          ['{45/99} = {5/11}', 'Cut by 9. Anything over 11 repeats in two digits, which is a good sign.'],
          {
            ans: '{5/11}',
          },
        ],
      },
      slip: 'Putting the whole number into the block. 1.2727… is not 127/99. It is 1 + 27/99.',
      try: {
        q: 'Write 0.333… as a fraction.',
        paper: [
          ['{3/9} = {1/3}', 'One digit repeats, so put it over 9. Then cut by 3.'],
          {
            ans: '{1/3}',
          },
        ],
        a: '3/9 = 1/3.',
      },
    },
    consecutive: {
      why: 'In 18, 19, 20, 21, 22 the numbers balance around 20: 19 and 21 average 20, and so do 18 and 22. So the average is always the middle one, however long the run is.',
      steps: [
        'So “mean of five consecutive numbers” simply gives you the third number.',
        'Turn it around to find the middle: sum ÷ how many.',
        'For 4, 5, 6, 7 the average is 5.5, halfway between 5 and 6. For odd numbers like 3, 5, 7, 9 it is 6.',
        'For integers, always try runs that pass through 0, such as −1, 0, 1.',
      ],
      words: [
        'Sum divided by how many gives the average, which is the middle number.',
        '20 is in the middle. Write two numbers before it and two after it.',
        'Add them to check.',
      ],
      more: {
        q: 'Six consecutive even numbers have an average of 15. What is the largest?',
        paper: [
          {
            slots: ['10', '12', '14', '16', '18', '20'],
            under: ['', '', '15 is here', '', '', ''],
            why: 'Put the middle number in the centre and go one step each way.',
          },
          {
            ans: '20',
          },
        ],
      },
      slip: 'Using steps of 1 for odd or even numbers. Consecutive odd numbers go up by 2.',
      try: {
        q: 'Three consecutive odd numbers add up to 63. What is the smallest?',
        paper: [
          ['63 ÷ 3 = 21', 'Total ÷ 3 is the average, which is the middle number.'],
          ['21 − 2 = 19', 'Odd numbers go up in 2s, so the smallest is 2 less than the middle one.'],
          {
            ans: '19',
          },
        ],
        a: '19 + 21 + 23 = 63.',
      },
    },
    overlap: {
      why: 'Imagine 50 chairs. Seat the 30 cricket players on the left and the 35 football players on the right. Together they need 65 chairs, but there are only 50. So at least 15 people must be sitting in both groups.',
      steps: [
        'This is the extra after everyone is squeezed into the total. If A + B is less than the total, the groups may not overlap at all, so the least is 0.',
        'The overlap can’t be bigger than the smaller group, since everyone in it belongs to both.',
      ],
      words: [
        [
          ['30 + 35 = 65', 'Count both groups as if nobody were in both.'],
          ['65 − 50 = 15', 'There are only 50 students, so at least 15 were counted twice.'],
        ],
        'At best, every cricket player also plays football.',
      ],
      more: {
        q: 'Of 100 people, 80 own a phone and 70 own a cycle. At least how many own both?',
        paper: [
          ['80 + 70 = 150', 'Add the two groups, as if nobody were in both.'],
          [
            '150 − 100 = 50',
            'There are only 100 people. The extra 50 must have been counted twice, so at least 50 are in both.',
          ],
          {
            ans: '50',
          },
        ],
      },
      slip: 'Giving one exact number. Unless the question tells you how many are in neither group, you only know “at least” and “at most”.',
      try: {
        q: 'In a group of 60, 25 like tea and 30 like coffee. What is the least number who like both?',
        paper: [
          [
            '25 + 30 = 55 < 60',
            'Even if nobody likes both, only 55 people are needed, and there are 60. So nobody has to be in both.',
          ],
          {
            ans: '0',
          },
        ],
        a: 'They can all fit separately, so the least is 0.',
      },
    },
    gaps: {
      why: 'Hold up your five fingers and count the spaces between them: four. Things in a row always have one more item than gaps. Distance is made of gaps, not of items.',
      steps: [
        'This is for a straight line with an item at both ends. Around a circle, the gaps and the items are equal.',
        'Divide by the gaps. Dividing by the number of poles is the standard mistake.',
        'From the 1st pole to the 4th you cross 3 gaps. From the 3rd to the 8th you cross 8 − 3 = 5.',
      ],
      words: [
        'Draw a few poles and look at the spaces between them.',
        'The first pole has no gap before it. So there is always one gap less than the poles.',
        'The whole distance is shared by 10 equal gaps, so each gap is 10 m.',
        'From the 1st pole to the 4th there are 3 gaps.',
      ],
      more: {
        q: 'A clock takes 6 seconds to strike 4 o’clock. How long does it take to strike 8?',
        paper: [
          ['4 strikes → 3 gaps', 'The time is spent between the strikes, so count gaps here too.'],
          ['6 ÷ 3 = 2', '4 strikes have 3 gaps, and they take 6 seconds. So one gap is 2 seconds.'],
          ['8 strikes → 7 gaps', '8 strikes have one gap less than the strikes.'],
          ['7 × 2 = 14', 'Not 12. Doubling the strikes does not double the gaps.'],
          {
            ans: '14 seconds',
          },
        ],
      },
      slip: 'Dividing the length by the number of plants instead of the number of gaps.',
      try: {
        q: 'Trees stand 5 m apart along one side of a 60 m path, with one at each end. How many trees are there?',
        paper: [
          ['60 ÷ 5 = 12 gaps', 'First count the gaps of 5 m.'],
          ['12 + 1 = 13', 'There is a tree at both ends, so there is one more tree than gaps.'],
          {
            ans: '13',
          },
        ],
        a: '12 gaps, so 13 trees.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '2c': [
      '0.6 × 0.6 = 0.36, so the root is 0.6.',
      'Compare them. For a number between 0 and 1, the root is always bigger.',
    ],
    '3c': [
      'Give the number a name.',
      'Multiply by 10, so that the same tail comes after the point.',
      'Subtract, and the endless tail goes away. Then divide by 9.',
    ],
    '4c': [
      'A difference of two squares can always be split in this way.',
      'Now there are only easy numbers. No squaring is needed.',
    ],
  },

  why: {
    'csat-2025-A-079': [
      '“Between 0 and 1” tells you to try a fraction. 1/4 has an easy square root.',
      'Work out each power for x = 1/4.',
      '1/16 is bigger than 1/64, so this one is true.',
      '',
    ],
    'csat-2022-A-026': [
      'Draw a small number line. It shows which end of each range matters.',
      'The plants stand in a line, so there is one gap fewer than plants. The odd-looking 101 is a hint.',
      'Change 1.01 km to 1010 m, then divide by the gaps.',
      'From the first to the fifth plant you cross 4 gaps.',
      'Option (b). 50.5 is for people who use 5 gaps.',
    ],
    'csat-2020-A-053': [
      'Give the decimal a name, so that we can multiply it and subtract.',
      'Two digits repeat, so move the point two places. The tail after the point is unchanged.',
      'Take the first line from the second. The repeating part is the same in both, so it cancels: 127 − 1 = 126.',
      [
        'Cut both by 9. Option (b).',
        ['quick way', '27 repeats, so 0.2727… = 27/99 = 3/11. Add 1, which is 11/11: 14/11.'],
      ],
    ],
    'csat-2024-A-039': [
      'Replace each letter by its type. The question only asks odd or even.',
      's is even, and it is multiplied in. One even number makes the whole product even.',
      'Again there is an even number, s, in the product. So it is even.',
      'q + r is odd + even, which is odd. An odd number squared is odd, and odd × odd is odd.',
    ],
    'csat-2021-A-035': [
      'Draw the groups. The smallest overlap comes when the people outside the groups are all different people.',
      'Add the two groups as if nobody were in both.',
      'There are only 120 people. So at least 30 must have been counted twice: they are Indians who speak English.',
      [
        [
          'it can be more',
          'Nothing says that all 40 foreigners speak English. If fewer do, more of the 70 are Indian. So 30 is the least, not the exact number.',
        ],
        ['30 or more', 'Option (d). Option (b), exactly 30, is the trap.'],
      ],
    ],
    'csat-2020-A-075': [
      'The difference of two squares is the difference times the sum.',
      'Put the two facts in a table, so that you can compare them.',
      'Adding the two cancels y and leaves 2x. Half of it is x.',
    ],
    'csat-2017-A-035': [
      'Write the odd numbers in a row, with the middle one in the centre.',
      'There are 6 numbers on each side of the 7th.',
      'From the 1st to the 7th is 6 steps of 2. Option (a). Or go from the 3rd: 39 + 4 × 2 = 47.',
    ],
    'csat-2020-A-014': [
      'The total of all page numbers from 1 to n. It must be a little more than 195, because one sheet is missing.',
      'Try a number of pages. This total is smaller than 195, but the full total can’t be less than what is left.',
      'Try the next number. This total is a little more than 195, so the booklet had 20 pages.',
      'Full total minus what is left = the two page numbers on the torn sheet.',
      'The front and back of a sheet are two numbers in a row, with the odd one first. So 7 and 8, option (b).',
    ],
    'csat-2022-A-078': [
      'And 1 × 2 × 3 = 6 as well. That is the first one.',
      'Start with the smallest natural numbers. 1 + 2 + 3 is also 6 ✓.',
      'The question says integers, so 0 and negative numbers are allowed. Here the sum is 0 and the product is 0.',
      'The negative copy of 1, 2, 3. Three negatives multiply to a negative, so both are −6.',
      'Try the next set to see if there are more. First the sum.',
      'The product is already much bigger than the sum, and after this it grows even faster. So there are only 3 sets.',
    ],
    'csat-2025-A-076': [
      [
        [
          'Value I: 5 × 5 = 25',
          'p and q are positive and add to 10. The product is largest when they are equal. (4 × 6 = 24 and 3 × 7 = 21 are smaller.)',
        ],
        [
          'Value II: −6 × 16 = −96',
          'Now p can go down to −6. But if one number is negative and the sum is 10, the other is positive, so the product is negative.',
        ],
        ['still 5 × 5 = 25', 'The wider range adds only smaller products. 5 and 5 are allowed here too.'],
        ['25 = 25', 'The two values are equal, option (c).'],
      ],
    ],
  },
}
