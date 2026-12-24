// Fuller explanations for the digits lesson. Format: see ../index.js.

export default {
  tools: {
    reverse: {
      why: 'A two-digit number with digits a and b is really 10a + b. Its reverse is 10b + a. Take one from the other and you get 9a − 9b. Add them and you get 11a + 11b. So the difference is always a multiple of 9 and the sum is always a multiple of 11.',
      steps: [
        'For 52, a = 5 and b = 2, and 52 = 10 × 5 + 2. Writing it this way is what makes the formulas work.',
        'Check once with 52: 52 − 25 = 27 = 9 × 3, and 52 + 25 = 77 = 11 × 7.',
        'If a − b = 4, start from the smallest b (0 or 1) and go up: 51, 62, 73 …, until a reaches 9.',
        'Look for words like “both are two-digit numbers”. They rule out numbers ending in 0.',
      ],
      words: [
        'The difference of a number and its reverse is always 9 × (difference of the digits). Put 36 there and divide by 9.',
        [
          'Try b = 1, 2, 3, 4, 5. With b = 6, a would be 10, which is not a digit.',
          ['51 − 15 = 36', 'Check one of them.'],
        ],
      ],
      more: {
        q: 'A two-digit number and its reverse add up to 132. The digits differ by 2. What are the numbers?',
        paper: [
          ['11(a + b) = 132', 'The sum of a number and its reverse is always 11 × (sum of the digits).'],
          ['132 ÷ 11 = 12', 'The sum is 11 times the digit total, so the digits add to 12.'],
          [
            'a + b = 12, a − b = 2',
            'Now you know the sum and the difference of the digits. Add them: 2a = 14, so a = 7 and b = 5.',
          ],
          [
            'a = 7, b = 5',
            [
              'Two digits that add to 12 and differ by 2. Half of 12 is 6; go 1 up and 1 down.',
              ['75 + 57 = 132', 'Check ✓.'],
            ],
          ],
          {
            ans: '75 and 57',
          },
        ],
      },
      slip: 'Counting 40 when both numbers must have two digits. The reverse of 40 is 04, which is just 4.',
      try: {
        q: 'A two-digit number minus its reverse is 54. What is the difference between its digits?',
        paper: [
          ['54 ÷ 9 = 6', 'A number minus its reverse is 9 × (difference of the digits). So divide by 9.'],
          {
            ans: '6',
          },
        ],
        a: '54 = 9 × 6.',
      },
    },
    columns: {
      why: 'This is the addition you learnt in school, with letters in place of digits. Each column gives one small fact. A column can only show one digit, so anything from 10 upwards sends a 1 to the next column.',
      steps: [
        'The units column has no carry coming in, so it is the cleanest place to begin.',
        'If the units column ends in 1, the two digits add to 1 or 11. Usually only one of these is possible.',
        'Two digits plus a carry are at most 9 + 9 + 1 = 19. So the carry is never more than 1.',
        'The first letter of a number can’t be 0. If letters stand for different digits, cross out the digits already used.',
      ],
      words: [
        'Write the sum in columns, the way you do in school.',
        'Write each number by its place value. In AB the A stands for tens, so AB is 10A + B.',
        [
          'There are 10A + A = 11A and B + 10B = 11B.',
          [
            '121 ÷ 11 = 11',
            'So A + B = 11. The question wants only the total, so you don’t need A and B themselves.',
          ],
        ],
      ],
      more: {
        q: 'In A5 + 3B = 92, what are A and B?',
        paper: [
          {
            col: ['A5', '+3B', '92'],
            carry: '1 ',
            why: 'Write it in columns, so that you can go digit by digit.',
          },
          [
            '5 + B = 12 → B = 7',
            'The units column ends in 2. 5 + B can’t be 2, so it is 12, and 1 is carried to the tens.',
          ],
          ['A + 3 + 1 = 9 → A = 5', 'Tens column: don’t forget the carried 1.'],
          ['55 + 37 = 92 ✓', 'Put the digits back to check.'],
          {
            ans: 'A = 5, B = 7',
          },
        ],
      },
      slip: 'Forgetting the carry in the next column. Write it above the column as soon as you find it.',
      try: {
        q: 'In 4A + A4 = 99, what is A?',
        paper: [
          [
            '11(4 + A) = 99',
            'A number plus its reverse is 11 × (sum of the digits). The digits are 4 and A.',
          ],
          ['99 ÷ 11 = 9', 'Undo the × 11 to get the sum of the digits.'],
          ['9 − 4 = 5', 'One digit is 4, so the other is what is left.'],
          {
            ans: 'A = 5',
          },
        ],
        a: '45 + 54 = 99.',
      },
    },
    blocks: {
      why: 'Numbers with one digit use 1 digit each, numbers from 10 to 99 use 2 each, and so on. So instead of counting every page, you count whole blocks: 9 × 1 = 9, then 90 × 2 = 180, then 900 × 3 = 2,700.',
      steps: [
        'Take 9 away first, then 180, then 2,700, for as long as you can. What is left belongs to the next block.',
        'If you are inside the 3-digit block, each number uses 3 digits. So divide what is left by 3.',
        'Quotient 100 means 100 full numbers: 100, 101 … 199. With remainder 0, the answer is the last digit of the last full number. With remainder 1 or 2, go into the next number.',
      ],
      words: [
        'The numbers 1 to 9 use up the first 9 digits.',
        '10 to 99 are 90 numbers with 2 digits each: 180 digits.',
        [
          [
            '11 = 3 × 3 + 2',
            'The remaining 11 digits are in the 3-digit block. That is three full numbers (100, 101, 102) and 2 more digits.',
          ],
          ['2nd digit of 103', 'The next number is 103, and its second digit is 0.'],
        ],
      ],
      more: {
        q: 'A book uses 300 digits for its page numbers. How many pages does it have?',
        paper: [
          ['300 − 9 = 291', 'The numbers 1 to 9 use 9 digits. Take them away from the 300 digits we have.'],
          [
            '291 − 180 = 111',
            '10 to 99 are 90 numbers with 2 digits each: 180 digits. Take them away too.',
          ],
          ['111 ÷ 3 = 37', 'Each page from 100 on uses 3 digits, so there are 37 such pages.'],
          ['99 + 37 = 136', '99 pages before them, plus these 37.'],
          {
            ans: '136 pages',
          },
        ],
      },
      slip: 'Being one off at the end. The 1st three-digit number is 100, so the 37th is 136, not 137.',
      try: {
        q: 'How many digits are needed to number the pages of a 120-page book?',
        paper: [
          [
            '9 + 180 = 189',
            'Pages 1 to 9 use 9 digits. Pages 10 to 99 are 90 pages with 2 digits each: 180.',
          ],
          ['120 − 99 = 21', 'The pages from 100 to 120. The first 99 are already counted.'],
          ['21 × 3 = 63', 'Each of these pages has 3 digits.'],
          ['189 + 63 = 252', 'Add the blocks.'],
          {
            ans: '252',
          },
        ],
        a: '9 + 180 + 63 = 252.',
      },
    },
    places: {
      why: 'A number like 77 has two 7s. If you count numbers, you will count it once and be wrong. If you count places, the units 7 is counted in one list and the tens 7 in the other, so nothing is missed.',
      steps: [
        'In the units place, each digit comes once in every ten numbers.',
        'In the tens place, a digit comes ten times in a row (70 to 79) in every hundred. In the hundreds place it comes a hundred times in a row.',
        'Don’t take away the numbers you “counted twice”. 77 really does have two 7s.',
        'This is a useful check. If you ever get more than 300 for a book under 1,000 pages, look again.',
      ],
      words: [
        'One in each group of ten, and there are ten groups up to 100.',
        'Here the 7 stands in the tens place.',
        '77 is in both lists, which is right because it has two 7s.',
      ],
      more: {
        q: 'How many times is the digit 2 written from 1 to 250?',
        paper: [
          ['units: 2, 12 … 242 → 25', '250 numbers make 25 groups of ten, with one 2 in each.'],
          [
            'tens: 20–29, 120–129, 220–229 → 30',
            'In these numbers the 2 stands in the tens place. There are 10 of them in each hundred, and three such groups up to 250.',
          ],
          [
            'hundreds: 200–250 → 51',
            'From 200 to 250 every number has a 2 in the hundreds place: 250 − 199 = 51.',
          ],
          [
            '25 + 30 + 51 = 106',
            'Add the three places. A number like 222 is counted three times, which is right because it has three 2s.',
          ],
          {
            ans: '106',
          },
        ],
      },
      slip: 'Forgetting to stop at the last page. If the book ends at 254, the run 250–259 is only half there.',
      try: {
        q: 'How many times is the digit 3 written from 1 to 99?',
        paper: [
          ['units: 3, 13 … 93 → 10', 'One in every ten numbers ends in 3.'],
          ['tens: 30–39 → 10', 'All ten numbers in the thirties have a 3 in front.'],
          ['10 + 10 = 20', 'Add both places. 33 is in both lists, which is right because it has two 3s.'],
          {
            ans: '20',
          },
        ],
        a: '10 in the units and 10 in the tens.',
      },
    },
    list: {
      why: 'Guessing at random misses cases. If you hold the first digit still and go through the rest in order, every number has its own place in the list. You will not miss one or write one twice.',
      steps: [
        'Usually there are only a few first digits to try. Write each on its own line.',
        'Now you have a smaller question. For example, “two digits that add to 4”.',
        'Look for a pattern in the counts (5, 6, 7 …). It lets you skip the later lines.',
        'If the digits must fall, then from 5, 2 and 8 you can only make 852. So one set of digits gives exactly one number.',
      ],
      words: [
        'Draw the slots, and note the rule on each one.',
        '',
        [
          'Let the middle digit go 0, 1, 2, 3, 4. The last digit is then fixed. Zero is allowed here because it is not the first digit.',
          ['5 numbers', '104, 113, 122, 131, 140.'],
        ],
      ],
      more: {
        q: 'How many two-digit numbers have a tens digit bigger than the units digit?',
        paper: [
          [
            'tens 1: 10 → 1',
            'Go by the tens digit. If it is 1, the units digit must be smaller than 1: only 0.',
          ],
          ['tens 2: 20, 21 → 2', 'If it is 2, the units digit can be 0 or 1.'],
          ['tens 9: 90 … 98 → 9', 'The pattern is clear: tens digit 9 gives 9 numbers.'],
          ['1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = 45', 'Add up all the cases. Quick way: {9 × 10/2} = 45.'],
          {
            ans: '45',
          },
        ],
      },
      slip: 'Allowing 0 as the first digit, or forgetting to allow it in the other places.',
      try: {
        q: 'How many two-digit numbers have digits that add to 6?',
        paper: [
          [
            '15, 24, 33, 42, 51, 60',
            'Go by the tens digit from 1 upwards. The units digit is what is needed to make 6. Don’t miss 60.',
          ],
          {
            ans: '6',
          },
        ],
        a: '06 is not a two-digit number, so 6 in all.',
      },
    },
    zeros: {
      why: 'A number ends in one zero for every 10 inside it, and 10 = 2 × 5. In a long product like 1 × 2 × 3 …, every second number brings a 2 but only every fifth brings a 5. The 5s run out first, so they decide.',
      steps: [
        'So count pairs of one 2 and one 5.',
        'If the product has very few even numbers, count the 2s as well and take the smaller number.',
        'Count the multiples of 5, then the multiples of 25, then of 125, and add them. Each extra round picks up one more hidden 5.',
      ],
      words: [
        '',
        '5, 10, 15, 20, 25 and 30 each have at least one 5.',
        '25 has a second 5 that was not counted yet. So add 1.',
        'Seven 5s, and more than enough 2s: seven zeros.',
      ],
      more: {
        q: 'How many zeros are at the end of 5 × 10 × 15 × 20 × 25?',
        paper: [
          {
            grid: [
              ['', '5', '10', '15', '20', '25', 'total'],
              ['5s', '1', '1', '1', '1', '2', '6'],
              ['2s', '–', '1', '–', '2', '–', '3'],
            ],
            why: [
              ['5s: 6', 'One from each number, two from 25.'],
              ['2s: 3', 'One from 10 and two from 20. Here there are fewer 2s than 5s.'],
              [
                '3 zeros',
                'Take the smaller count. This is why you should check the 2s when the numbers are mostly odd.',
              ],
            ],
          },
          ['only three 2s', 'the 2s finish first'],
          {
            ans: '3 zeros',
          },
        ],
      },
      slip: 'Counting 25, 50, 75 and 100 as having one 5 each. They have two.',
      try: {
        q: 'How many zeros are at the end of 1 × 2 × 3 × … × 50?',
        paper: [
          ['50 ÷ 5 = 10', 'Zeros come from 5s. Each multiple of 5 gives one 5.'],
          ['50 ÷ 25 = 2', '25 and 50 have a second 5 in them.'],
          ['10 + 2 = 12', 'Add both rounds. There are always more than enough 2s.'],
          {
            ans: '12',
          },
        ],
        a: '10 + 2 = 12.',
      },
    },
    options: {
      why: 'The answer is printed on the page: it is one of four. When there is a single unknown digit, testing a digit takes a few seconds, and it is safer than building an equation.',
      steps: [
        'Replace the symbol everywhere, including places like 1□, where it is only part of a number.',
        'If the middle option comes out too small, go to the bigger ones. You rarely need to try all four.',
        'Once an option fits exactly, mark it and move on.',
      ],
      words: [
        'With 4 in the box, the right side 1□ becomes 14. 12 is not 14, so 4 fails.',
        'With 5 in the box, the right side is 15. It matches.',
      ],
      more: {
        q: '□2 × 3 = 1□6, with the same digit in both boxes. Is □ 4, 5 or 6?',
        paper: [
          ['42 × 3 = 126 ✗', 'With 4, the right side should be 146. No.'],
          ['52 × 3 = 156 ✓', 'With 5, the right side is 156. Yes.'],
          {
            ans: '□ = 5',
          },
        ],
      },
      slip: 'Changing the symbol on one side only. It stands for the same digit wherever it appears.',
      try: {
        q: '□ × □ = 3□. Is □ 5, 6 or 7?',
        paper: [
          ['5 × 5 = 25 ✗', 'Try 5. The answer should start with 3 and end in 5. It doesn’t.'],
          ['6 × 6 = 36 ✓', 'Try 6. It starts with 3 and ends in 6, so it fits.'],
          {
            ans: '6',
          },
        ],
        a: '6 × 6 = 36.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Put each digit in its own column.',
      '5 hundreds, 0 tens and 8 ones.',
    ],
    '1c': [
      'Write both numbers with place value: the tens digit counts 10 times.',
      'The difference is always 9 times the difference of the digits.',
      'So divide 63 by 9.',
    ],
    '2c': [
      'The first nine pages have one digit each.',
      'The other pages have two digits each.',
      'Add the two groups.',
    ],
    '3c': [
      'Take the biggest numbers with two digits, to see how far the sum can go.',
      'It is a number of three digits below 200. So it must start with 1.',
    ],
  },

  why: {
    'csat-2017-A-080': [
      'Pages 1 to 9 have one digit each.',
      [
        'Pages 10 to 99 are 99 − 9 = 90 pages, with two digits each.',
        ['150 − 99 = 51', 'Pages 100 to 150. Subtract 99, not 100, because page 100 itself is counted.'],
      ],
      'Three digits on each of these pages.',
      'Add the three blocks to get all the digits typed.',
    ],
    'csat-2022-A-066': [
      'The last digit of p × q comes from the two digits multiplied together. To get 0, one digit is 5 and the other is even. (A digit 0 is out, because then the reverse would not have two digits.)',
      'p × q is 2430 with the last step undone: break it into its factors, so that you can see how two 2-digit numbers make it.',
      'One number has a 5 in it. Try a group that gives a two-digit number containing the digit 5.',
      'What is left makes 54, which is 45 reversed. That is the pair we want.',
      'Multiply the two numbers to check that they really give 2430.',
      'The difference, option (d). The reverse formula agrees: 9 × (5 − 4) = 9.',
    ],
    'csat-2020-A-011': [
      'One symbol, and four small digits to choose from. Testing is the fastest way.',
      [
        [
          '2 + 12 + 52 + 22 + 21 = 109',
          'Put 2 for every ⊗. The right side 1⊗⊗ becomes 122. 109 is not 122.',
        ],
        ['3 + 13 + 53 + 33 + 31 = 133', 'Put 3. The right side becomes 133. It matches, so option (b).'],
        [
          'algebra way',
          'With x for the symbol: x + (10 + x) + (50 + x) + 11x + (10x + 1) = 24x + 61. The right side is 100 + 11x. So 13x = 39 and x = 3.',
        ],
      ],
    ],
    'csat-2024-A-045': [
      'One number in every ten ends in 5. 260 pages make 26 tens.',
      'Now the tens place. Each hundred has ten numbers with 5 in the tens place, and there are three hundreds.',
      '',
      'Option (b). The 55 and 57 in the options catch people who miss one or count one extra.',
    ],
    'csat-2019-A-053': [
      'One-digit pages: 9 pages, 1 digit each.',
      'Two-digit pages: 99 − 9 = 90 pages, 2 digits each.',
      'Three-digit pages: 999 − 99 = 900 pages, 3 digits each.',
      '',
      'Each of those pages uses 4 digits, so there are 50 such pages.',
      'Add them to the first 999 pages. Option (c). Page 1000 is the 1st of the 50, so the last one is 1049.',
    ],
    'csat-2026-A-066': [
      'The reverse formula. a is the tens digit of A and b is its units digit.',
      'For 9(a − b) to be a multiple of 27, a − b must be a multiple of 3.',
      'Fix the difference first. For each difference, list how many pairs of digits have it.',
      'Add the cases.',
    ],
    'csat-2018-A-036': [
      'Draw three slots: the middle digit has to be the biggest of the three, as the question says.',
      'Once you pick the digits, their order is fixed by the rule. So you only have to count the choices, not the arrangements.',
      'For 7 _ _, pick from 0 to 6, which is 7 digits. The first pick has 7 ways and the second 6. Divide by 2, because picking 4 then 1 is the same as 1 then 4.',
      'For 8 _ _, pick from 0 to 7.',
      'For 9 _ _, pick from 0 to 8.',
      'Add the cases, because the first digit can be any one of these: option (c).',
    ],
    'csat-2025-A-048': [
      'The digits 1 to 9 take the first 9 places.',
      '10 to 99 take the next 180 places.',
      'We are now among 3-digit numbers. 300 digits make exactly 100 numbers with nothing left over.',
      'The 100th number after 99 is 199.',
      'Nothing is left over, so the place we want is the very last digit of 199, which is 9. Option (d).',
    ],
    'csat-2024-A-009': [
      '1², 2⁴, 3⁶ … 25⁵⁰: the power is always double the number.',
      'A zero needs a 2 and a 5. The even numbers have huge powers here, so there are plenty of 2s.',
      'Only multiples of 5 have a 5 in them. List each one with its power. 25 has two 5s, so its power counts twice.',
      'Add up all the 5s. Each one makes a zero, so there are 200 zeros: option (d).',
    ],
    'csat-2023-A-009': [
      'Write the sum in columns.',
      'The units column ends in 1. Two different non-zero digits add to at least 3, so the total is 11 and not 1. Carry 1.',
      'The tens column also ends in 1, and it includes the carry. So B + E = 10. Carry 1 again.',
      'The left part of 1111 is 11, and it includes the carry. So A + D = 10.',
      'The question asks for all six digits together. Add the three pairs: option (d). You never need to find the digits one by one.',
    ],
  },
}
