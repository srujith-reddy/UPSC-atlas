// Fuller explanations for the unit-digits lesson. Format: see ../index.js.

export default {
  tools: {
    cycle: {
      why: 'The last digit of a product depends only on the last digits you multiply. So for powers of 13 you keep multiplying by 3: 3, 9, 7 (from 27), 1 (from 21), then 3 again. Once the first digit comes back, the same four repeat for ever.',
      steps: [
        'For 57242 use 2. For 13 use 3. The other digits only affect tens and above.',
        'Learn these: 2 → 2, 4, 8, 6. 3 → 3, 9, 7, 1. 7 → 7, 9, 3, 1. 8 → 8, 4, 2, 6. For 4 it is 4, 6 and for 9 it is 9, 1. The digits 0, 1, 5 and 6 never change.',
        'To divide a long power by 4, use only its last two digits, because 100 is a multiple of 4.',
        'Remainder 0 means the power finishes a full round, so you are at the 4th digit, not the 1st.',
      ],
      words: [
        'Only the last digit of 13 decides the last digit of the answer. So forget the 1.',
        'The last digits of the powers of 3 go 3, 9, 7, 1 and then start again.',
        [
          'Six full rounds, then 2 more.',
          ['2nd → 9', 'The second digit in the cycle.'],
        ],
      ],
      more: {
        q: 'What is the last digit of 7¹⁰⁰?',
        paper: [
          {
            slots: ['7', '9', '3', '((1))'],
            under: ['1st', '2nd', '3rd', '4th'],
            why: 'Write the cycle of last digits for this number.',
          },
          [
            '100 = 4 × 25',
            [
              'There is no remainder.',
              ['4th → 1', 'A full round ends on the 4th digit.'],
            ],
          ],
          {
            ans: '1',
          },
        ],
      },
      slip: 'With remainder 0, taking the first digit of the cycle. It is always the last one.',
      try: {
        q: 'What is the last digit of 2³⁵?',
        paper: [
          [
            '35 = 4 × 8 + 3',
            'The last digits of the powers of 2 repeat after every 4. So divide the power by 4 and take the remainder, 3.',
          ],
          {
            slots: ['2', '4', '((8))', '6'],
            under: ['1st', '2nd', '3rd', '4th'],
            why: 'Remainder 3 means the third one in the cycle.',
          },
          {
            ans: '8',
          },
        ],
        a: 'Remainder 3, so the 3rd digit: 8.',
      },
    },
    product: {
      why: 'When you multiply 37 by 24, the tens digits only produce tens, hundreds and more. The last digit comes from 7 × 4 = 28 alone. So you may throw away everything except the last digit at every step.',
      steps: [
        'Go from left to right, and don’t write the full product.',
        '15 becomes 5, 35 becomes 5. The numbers stay below 100 the whole time.',
        'Look for a 5 and an even number before you start. If both are there, the answer is 0 at once.',
      ],
      words: [
        'Only the last digits decide the last digit of the answer. Start with the first two.',
        'Bring in the next number and keep only the last digit, 5.',
        'Keep the 5. An odd number times 5 always ends in 5.',
      ],
      more: {
        q: 'What is the last digit of 23 × 47 × 89?',
        paper: [
          ['3 × 7 = 2__1__', 'Multiply only the last digits, and keep only the last digit.'],
          ['1 × 9 = __9__', 'Then the last digit of 89.'],
          {
            ans: '9',
          },
        ],
      },
      slip: 'Starting to multiply before looking for a 5 with an even number. That one glance often finishes the question.',
      try: {
        q: 'What is the last digit of 12 × 35 × 77 × 91?',
        paper: [
          [
            '12 is even, 35 has a 5',
            'An even number and a 5 make 10 together. So the product ends in 0, whatever the rest is.',
          ],
          {
            ans: '0',
          },
        ],
        a: 'An even number times 5 gives 0 at the end.',
      },
    },
    tens: {
      why: 'Every zero at the end is one 10, and every 10 is one 2 with one 5. Think of 2s and 5s as left and right shoes. The number of pairs is limited by the side you have fewer of.',
      steps: [
        'Change the base first: 25 = 5², 32 = 2⁵, 75 = 3 × 5². Then multiply the powers: 25³ = 5⁶.',
        'Powers of the same prime add up when the numbers are multiplied.',
        'Any 2s or 5s that are left over make no zeros.',
      ],
      words: [
        '25 is 5 × 5, and there are three of them. So six 5s.',
        'Break 8 also, because we need to count the 2s: there are three.',
        '10 = 2 × 5. So every pair of a 2 and a 5 gives one zero.',
        '',
      ],
      more: {
        q: 'How many zeros are at the end of 15⁴ × 8²?',
        paper: [
          ['15⁴ → 5⁴', '15 = 3 × 5. Ignore the 3s, because they make no zeros.'],
          ['8² = 2⁶', '8 = 2³, and 3 × 2 = 6.'],
          [
            '5s: four, 2s: six',
            'Each zero needs one 5 and one 2. There are fewer 5s, so the 5s decide: four zeros.',
          ],
          {
            ans: '4 zeros',
          },
        ],
      },
      slip: 'Adding the powers when you should multiply. (5²)³ is 5⁶, not 5⁵.',
      try: {
        q: 'How many zeros are at the end of 4⁵ × 5⁸?',
        paper: [
          ['4⁵ = 2¹⁰', '4 = 2², and 2 × 5 = 10. So there are ten 2s.'],
          ['5s: 8, 2s: 10', 'Each zero needs one 2 and one 5. The 5s are fewer, so they decide.'],
          {
            ans: '8 zeros',
          },
        ],
        a: 'The 5s are fewer: 8.',
      },
    },
    compare: {
      why: 'You can’t compare 16⁵ and 8⁷ directly, because both the base and the power are different. Make one of them the same. Then only one thing is left to compare.',
      steps: [
        'Powers of a power multiply: 16⁵ = (2⁴)⁵ = 2²⁰. With the same base, the bigger power wins.',
        'Divide both powers by a number that goes into each. For 3²¹ and 2³⁶, use 3: 3²¹ = (3⁷)³ and 2³⁶ = (2¹²)³. Now compare 3⁷ with 2¹².',
      ],
      words: [
        'To compare powers, write both with the same base. 16 = 2⁴, and 4 × 5 = 20.',
        [
          '8 = 2³, and 3 × 7 = 21.',
          ['21 > 20', 'The base is the same, so 8⁷ is bigger. In fact it is exactly double.'],
        ],
      ],
      more: {
        q: 'Which is bigger, 2³⁰ or 3²⁰?',
        paper: [
          [
            '2³⁰ = (2³)¹⁰ = 8¹⁰',
            'The powers, 30 and 20, are both multiples of 10. So write both with the power 10.',
          ],
          ['3²⁰ = (3²)¹⁰ = 9¹⁰', 'The same for the other number.'],
          ['8 < 9', 'The powers are the same now, so the bigger base wins.'],
          {
            ans: '3²⁰',
          },
        ],
      },
      slip: 'Deciding by the power alone. 2³⁰ has the bigger power, but 3²⁰ is the bigger number.',
      try: {
        q: 'Which is bigger, 9⁴ or 3⁷?',
        paper: [
          ['9⁴ = 3⁸', 'Write 9 as 3², so that both have the base 3. Now 3⁸ is bigger than 3⁷.'],
          {
            ans: '9⁴',
          },
        ],
        a: '9⁴ = 3⁸, which is more than 3⁷.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Only the last digits make the last digit of the answer. Multiply the first two.',
      'Take that 8, and multiply it by the last digit of the third number.',
    ],
    '1c': [
      'Write the last digits of 3, 9, 27 and 81. After that they repeat.',
      'So take out the full rounds of 4. The remainder tells you the place in the round.',
    ],
    '2c': [
      'Write the last digits of 2, 4, 8 and 16. After that they repeat.',
      '100 is exactly 25 full rounds, so it ends on the last one.',
    ],
    '3c': [
      'The powers are different, so make them the same. 30 is 3 × 10.',
      'And 20 is 2 × 10.',
      'With the same power, the bigger base wins.',
    ],
  },

  why: {
    'csat-2025-A-020': [
      'Every number here is odd. Go on multiplying only the last digits.',
      'Multiply by the next odd number. As soon as 5 comes in, the last digit is 5.',
      'Still 5. An odd number times 5 always ends in 5.',
      'Every number after this is odd as well, so the last digit never changes. Option (c).',
    ],
    'csat-2026-A-042': [
      'Find the last digit of each part separately.',
      'Multiply the two last digits and keep only the last digit of the result.',
    ],
    'csat-2023-A-008': [
      'Only the last digit, 2, matters. The last digits of its powers repeat after every 4.',
      'First work out how big the power is: 63 × 15 = 945.',
      'Digits repeat after every 4, so divide the power by 4 and look at the remainder. The last two digits are enough: 45 ÷ 4 leaves 1.',
      'The remainder is 1, so take the first number in the cycle.',
    ],
    'csat-2024-A-020': [
      [
        'These are the only primes below 10. 1 is not a prime, and 9 is 3 × 3.',
        [
          'leave out one each time',
          'Picking three from four numbers is the same as leaving one out, so there are only 4 sums.',
        ],
      ],
      'Go through every set of three. This one ends in 0, so statement 1 is possible.',
      'The next set of three. It ends in 2.',
      'The next set. It ends in 4.',
      'The last set. It ends in 5, so statement 3 is possible.',
      'Look at your sums and test each last digit the question asks about.',
    ],
    'csat-2026-A-045': [
      [
        ['three-digit: 100 to 999', 'We want powers of 2 between these two.'],
        'Too small.',
      ],
      'Three digits, so it counts.',
      'Three digits, so it counts.',
      'Three digits, so it counts.',
      'Four digits, so stop. That gives 3 numbers, option (c).',
    ],
    'csat-2024-A-017': [
      'Split 30 into 3 × 10. The 10³⁰ part only adds 30 zeros at the end.',
      'So the digit just before the zeros is the last digit of 3³⁰.',
      'The cycle of last digits for 3.',
      [
        'The cycle for 3 is 3, 9, 7, 1. Remainder 2 gives the 2nd digit.',
        ['9', 'Option (d).'],
      ],
    ],
    'csat-2022-A-009': [
      'To compare, write 4 as a power of 2: 4 = 2², and 2 × 18 = 36.',
      '8 = 2³, and 3 × 12 = 36. So these two are equal. Two equal numbers can’t both be “the smallest”, so neither is the answer.',
      [
        [
          '2⁴⁰ > 2³⁶',
          'So 2⁴⁰ is out as well. Already only 3²¹ is left. The rest of the sheet just proves it.',
        ],
        ['3²¹ = (3⁷)³', 'To compare with 2³⁶, make both powers 3.'],
        ['3⁷ = 2187', '3⁴ = 81 and 3³ = 27, and 81 × 27 = 2187.'],
        ['2¹² = 4096', '2187 is less than 4096, so 3²¹ is the smallest. Option (b).'],
      ],
      'Both powers are multiples of 3: 21 = 7 × 3 and 36 = 12 × 3. So write both as something to the power 3. Then you only have to compare the insides.',
      'Compare the two numbers inside the brackets. Their powers are the same, so the smaller one gives the smaller result.',
    ],
    'csat-2026-A-019': [
      'n is not divisible by 10, so every 10 on the right side is inside 10ᵐ × 1000. Count the 10s on the right.',
      '75 = 3 × 5 × 5. Each 75 has two 5s: 2 × 25 = 50.',
      'Two 5s each: 2 × 32 = 64.',
      '32 = 2⁵, and 5 × 75 = 375.',
      'The 5s are far fewer than the 2s, so there are 114 tens.',
      'Each 10 needs one 2 and one 5. There are more 2s than 5s, so the 5s decide how many tens there are.',
      'The left side has 10 to the power m, and 1000 is 10³. Powers of the same number add up.',
      '1000 already takes three of them, so m = 111. Option (b).',
    ],
  },
}
