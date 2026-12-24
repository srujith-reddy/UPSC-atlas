// Fuller explanations for the divisibility lesson. Format: see ../index.js.

export default {
  tools: {
    rules: {
      why: 'You don’t need the whole number to test divisibility. Take 3: 10, 100 and 1000 are each one more than a multiple of 3 (9, 99, 999). So a 5 in the hundreds place leaves the same remainder as a plain 5. That is why you can just add the digits.',
      steps: [
        '3 and 9: add the digits. 4: look at the last two digits. 8: the last three digits. 11: add alternate digits and subtract one total from the other.',
        'Add or place the digits you know, and write the missing one as B. For 57B that gives 12 + B.',
        'Try 0, 1, 2 … 9 in order. Start at 0, because 0 is a digit too. Then count how many worked.',
      ],
      words: [
        'The rule for 3 is “add the digits”. We know 5 and 7, so they make 12. B stays as a letter.',
        [
          '12 is already a multiple of 3. So whatever B adds must also be a multiple of 3, or the total will stop being one.',
          [
            'B = 0, 3, 6, 9',
            'These are the only single digits that are multiples of 3. That gives 4 possible values.',
          ],
        ],
      ],
      more: {
        q: '6B4 is divisible by 9. What is B?',
        paper: [
          [
            '6 + 4 = 10',
            'A number is divisible by 9 only if its digits add to a multiple of 9. So first add the digits you know.',
          ],
          ['10 + B = 18', 'For 9, the total must be a multiple of 9. The first one from 10 upwards is 18.'],
          [
            'B = 18 − 10 = 8',
            'The next multiple is 27, which would need B = 17. That is not a digit, so there is only one answer.',
          ],
          {
            ans: 'B = 8',
          },
        ],
      },
      slip: 'Forgetting 0. When the known digits already add up to a multiple of 3 or 9, B = 0 works too.',
      try: {
        q: '73B6 is divisible by 4. How many values can B take?',
        paper: [
          [
            'only B6 matters',
            'For 4, only the last two digits decide. 100 is a multiple of 4, so the rest doesn’t matter.',
          ],
          ['16, 36, 56, 76, 96 ✓', 'Try every digit for B. These five are multiples of 4.'],
          ['06, 26, 46, 66, 86 ✗', 'These are not multiples of 4, so cross them out.'],
          {
            ans: '5 values',
          },
        ],
        a: 'Only the last two digits matter for 4.',
      },
    },
    hcf: {
      why: 'A bottle that measures out 48 litres exactly must divide 48. If it also measures out 60 litres exactly, it must divide 60. So its size is a number that divides both. The biggest one is the HCF, and every other possible size is a factor of the HCF.',
      steps: [
        'Write the numbers side by side and divide by any prime that goes into all of them. Stop when no prime divides them all.',
        'Multiply the primes on the left of the ladder. 48 = 2 × 2 × 2 × 2 × 3 and 60 = 2 × 2 × 3 × 5. Both have two 2s and one 3, so the HCF is 2 × 2 × 3 = 12.',
        'Read the last line again. “Largest size” wants the HCF. “How many sizes” wants the number of factors of the HCF.',
      ],
      words: [
        [
          ['48 and 60, ÷ 2 → 24 and 30', '2 divides both, so it goes on the left of the ladder.'],
          ['24 and 30, ÷ 2 → 12 and 15', '2 divides both again.'],
          [
            '12 and 15, ÷ 3 → 4 and 5',
            '2 no longer divides both (15 is odd), but 3 does. Now 4 and 5 share nothing, so stop.',
          ],
          [
            '2 × 2 × 3 = 12',
            'Multiply the numbers on the left. The 4 and 5 at the bottom are the number of bottles: 4 of one and 5 of the other.',
          ],
        ],
      ],
      more: {
        q: 'A floor is 6 m by 4.5 m. What is the largest square tile that fits without cutting?',
        paper: [
          ['600 cm and 450 cm', 'Change metres to centimetres first, so you work with whole numbers.'],
          {
            hcf: [600, 450],
            why: 'Divide both by a number that goes into both, and keep going until nothing goes into both.',
          },
          {
            ans: '150 cm',
          },
        ],
      },
      slip: 'Using the LCM because the question looks similar. Ask yourself: am I cutting something into smaller pieces (HCF), or waiting for things to happen together (LCM)?',
      try: {
        q: 'Ropes of 36 m and 84 m are cut into equal pieces with nothing left. What is the longest piece?',
        paper: [
          {
            hcf: [36, 84],
            why: 'The piece must divide both lengths exactly and be as long as possible. That is the HCF: 2 × 2 × 3 = 12.',
          },
          {
            ans: '12 m',
          },
        ],
        a: 'HCF of 36 and 84 = 12 m.',
      },
    },
    lcm: {
      why: 'A bell that rings every 6 minutes rings at 6, 12, 18, 24 … One that rings every 8 minutes rings at 8, 16, 24 … They ring together at a time found in both lists. The first such time is the LCM, and it repeats after every LCM.',
      steps: [
        'Use the ladder: divide by a prime if it goes into at least one number, and copy down the numbers it doesn’t divide.',
        'Go on until the bottom row is all 1s, then multiply everything on the left. In primes: 6 = 2 × 3, 8 = 2³, 12 = 2² × 3, so take 2³ × 3 = 24.',
        '“When will they next ring together?” Add the LCM to the starting time. “How many times in 2 hours?” Divide 120 minutes by the LCM, and add 1 if the start also counts.',
      ],
      words: [
        [
          ['6, 8, 12 ÷ 2 → 3, 4, 6', '2 goes into all three.'],
          ['3, 4, 6 ÷ 2 → 3, 2, 3', '2 doesn’t go into 3, so copy the 3 down.'],
          ['3, 2, 3 ÷ 2 → 3, 1, 3', 'One number still has a 2 in it, so divide by 2 again.'],
          ['3, 1, 3 ÷ 3 → 1, 1, 1', 'All 1s: finished.'],
          [
            '2 × 2 × 2 × 3 = 24',
            'Multiply the left side. Test it: 24 ÷ 6 = 4, 24 ÷ 8 = 3, 24 ÷ 12 = 2. All exact.',
          ],
        ],
      ],
      more: {
        q: 'Three bells ring together at 9:00 am, then every 10, 15 and 20 minutes. When do they next ring together?',
        paper: [
          {
            lcm: [10, 15, 20],
            why: 'Divide by a prime that goes into any of them, until only 1s are left. Multiply the numbers on the left side.',
          },
          [
            '9:00 + 60 min',
            'They were together at 9:00, so the next time is one full gap later. The answer is a clock time, not “60”.',
          ],
          {
            ans: '10:00 am',
          },
        ],
      },
      slip: 'Multiplying all the numbers. 6 × 8 × 12 = 576 is a common multiple, but not the first one.',
      try: {
        q: 'Three friends visit a library every 4, 6 and 10 days. They meet today. After how many days do they meet again?',
        paper: [
          {
            lcm: [4, 6, 10],
            why: 'They all come together on a day that is a multiple of 4, 6 and 10. The first such day is the LCM: 60.',
          },
          {
            ans: '60 days',
          },
        ],
        a: 'LCM of 4, 6, 10 = 60 days.',
      },
    },
    'lcm-rem': {
      why: 'If N leaves remainder 1 with 2, 3 and 4, then N − 1 leaves nothing with any of them. So N − 1 is a multiple of the LCM. The same idea works from the other side: if N is always 2 short of a full multiple, then N + 2 is a multiple of the LCM.',
      steps: [
        'First make the remainder vanish: take it away from N. What is left must be a multiple of the LCM. Then add the remainder back at the end.',
        'Write divisor minus remainder under each one. For 3, 5, 6 with remainders 1, 3, 4: 3 − 1 = 2, 5 − 3 = 2, 6 − 4 = 2. All the same, so N + 2 is a multiple of the LCM.',
        'For “smallest 4-digit number”, find the first multiple of the LCM near 1000, then add the remainder or subtract the gap. Check that the final number still has 4 digits.',
      ],
      words: [
        'First ignore the remainder. Find the smallest number that all of them divide.',
        'Go 1 past a multiple and you leave remainder 1 every time. Test: 13 ÷ 2, 13 ÷ 3 and 13 ÷ 4 all leave 1.',
        'The next multiple gives the next answer. The list goes up by 12 each time.',
      ],
      more: {
        q: 'Find the smallest number that leaves remainders 2, 3 and 4 when divided by 4, 5 and 6.',
        paper: [
          {
            grid: [
              ['÷', '4', '5', '6'],
              ['rem', '2', '3', '4'],
              ['short by', '2', '2', '2'],
            ],
            why: 'In a small table, compare each divisor with its remainder. Here divisor minus remainder is always the same.',
          },
          {
            lcm: [4, 5, 6],
            why: 'So the number is that much short of a common multiple. Find the LCM.',
          },
          [
            '60 − 2 = 58',
            [
              '2 short of 60, which all three divide.',
              ['58 = 4 × 14 + 2', 'Check one: 58 ÷ 4 = 14, remainder 2 ✓.'],
            ],
          ],
          {
            ans: '58',
          },
        ],
      },
      slip: 'Adding when you should subtract. Same remainder: add it to the multiple. Same gap: subtract it from the multiple.',
      try: {
        q: 'What is the smallest number above 3 that leaves remainder 3 when divided by 5, 6 and 8?',
        paper: [
          {
            lcm: [5, 6, 8],
            why: 'Forget the remainder for now. Find the smallest number that 5, 6 and 8 all divide: 120.',
          },
          ['120 + 3 = 123', 'Now add the remainder 3, so that each division leaves 3.'],
          {
            ans: '123',
          },
        ],
        a: 'LCM is 120, so 120 + 3 = 123.',
      },
    },
    rem: {
      why: 'Write 23 as 21 + 2. The 21 part is a multiple of 7, and whatever you multiply it by, it stays a multiple of 7. It can never affect the remainder. Only the 2 matters, so you may put 2 in place of 23.',
      steps: [
        'Divide each number separately and keep only what is left over. 23 → 2, 19 → 5.',
        'Multiply two of them, reduce the answer, then bring in the next. You never handle a big number.',
        'For 100, the hundreds and above are all multiples of 100, so only the last two digits are left. The same goes for 10 and the last digit.',
      ],
      words: [
        '21 is the biggest multiple of 7 inside 23. What is left is 2.',
        'The same for 19: take out 14 and 5 is left.',
        'The remainder of 23 × 19 is the same as the remainder of the two small numbers multiplied. So use 2 and 5 instead of 23 and 19.',
        '10 is bigger than 7, so reduce once more. A remainder must always be smaller than the divisor.',
      ],
      more: {
        q: 'What is the remainder when 47 × 52 × 38 is divided by 5?',
        paper: [
          [
            '47 → 2,  52 → 2,  38 → 3',
            'We only need remainders, so replace each number by its remainder: 47 = 45 + 2, 52 = 50 + 2, 38 = 35 + 3.',
          ],
          ['2 × 2 × 3 = 12', 'Three easy numbers in place of a five-digit product.'],
          ['12 − 10 = 2', 'Reduce at the end, because 12 is more than 5.'],
          {
            ans: 'remainder 2',
          },
        ],
      },
      slip: 'Stopping early. If your “remainder” is equal to or bigger than the divisor, divide once more.',
      try: {
        q: 'What is the remainder when 31 × 44 is divided by 6?',
        paper: [
          ['31 → 1,  44 → 2', 'Replace each number by its remainder: 31 = 30 + 1 and 44 = 42 + 2.'],
          ['1 × 2 = 2', 'Multiply the small remainders. 2 is less than 6, so it is the final remainder.'],
          {
            ans: '2',
          },
        ],
        a: '31 leaves 1 and 44 leaves 2, so 1 × 2 = 2.',
      },
    },
    repeat: {
      why: 'Numbers with a pattern hide a simple multiplication. 444 is 4 hundreds, 4 tens and 4 ones: 4 × (100 + 10 + 1) = 4 × 111. In the same way 253253 is 253 thousand plus 253, which is 253 × 1001.',
      steps: [
        'Learn 111 = 3 × 37. Then 222, 333 … 999 are all multiples of 3 and of 37.',
        'Learn 1001 = 7 × 11 × 13. Any three-digit block written twice carries these three primes with it.',
        'For a long string of the same digit, find a short piece that the divisor divides exactly. Cut the string into those pieces and look only at what is left at the end.',
      ],
      words: [
        'A number made of one repeated digit is that digit × 111. Take the digit out, so that the numbers get smaller.',
        [
          ['4 = 2 × 2', 'Break the small part.'],
          ['111 = 3 × 37', 'Digit sum 1 + 1 + 1 = 3, so 3 divides it. 111 ÷ 3 = 37, and 37 is a prime.'],
        ],
      ],
      more: {
        q: 'Is 356356 divisible by 91?',
        paper: [
          ['356356 = 356 × 1001', 'The block 356 is written twice. 356 × 1000 + 356 is 356 × 1001.'],
          [
            '1001 = 7 × 11 × 13',
            'Break 1001 into its factors. Every number of the form abcabc is a multiple of 1001, so it can be divided by all of these.',
          ],
          [
            '7 × 13 = 91',
            '91 looks like a prime but it is 7 × 13. Both are inside 1001, so 91 divides the number.',
          ],
          {
            ans: 'Yes',
          },
        ],
      },
      slip: 'Using 1001 for a two-digit block. 4747 is 47 × 101, not 47 × 1001. Count the digits in the block.',
      try: {
        q: 'Which prime numbers divide 777?',
        paper: [
          ['777 = 7 × 111', 'Take the repeated digit out.'],
          ['111 = 3 × 37', 'Break 111 too. 3, 7 and 37 are all primes, so stop.'],
          {
            ans: '3, 7 and 37',
          },
        ],
        a: '777 = 7 × 3 × 37.',
      },
    },
    'count-primes': {
      why: 'Think of packing kits. Each 10 needs one 2 and one 5. If you have eight 2s but only three 5s, you can make just three 10s. The part you have least of decides how many you can make.',
      steps: [
        'You can only count primes, so break the divisor down fully. 12 becomes 2 × 2 × 3: each 12 needs two 2s and one 3.',
        'Go through the product number by number and note its primes in a small table. Add each column at the end.',
        'If a prime is needed twice (like the 2s in 12), halve that count first. Then take the smallest.',
        'In 15!, the numbers 3, 6, 9, 12, 15 each give one 3: that is 15 ÷ 3 = 5. But 9 has a second 3, so add 15 ÷ 9 = 1 (ignore the remainder). Total 6.',
      ],
      words: [
        'Zeros at the end come from 10s, and each 10 needs one 2 and one 5. So count the pairs of 2 and 5.',
        '5s are rarer than 2s, so count only the 5s. List the multiples of 5.',
      ],
      more: {
        q: 'How many zeros are at the end of 25! (1 × 2 × 3 × … × 25)?',
        paper: [
          [
            '10 = 2 × 5',
            'Each zero at the end needs a 10. Every second number has a 2, so the 5s run out first.',
          ],
          ['25 ÷ 5 = 5', '5, 10, 15, 20 and 25 each give one 5.'],
          ['25 ÷ 25 = 1', '25 = 5 × 5 gives one extra 5.'],
          [
            '5 + 1 = 6',
            'Add the two rounds: one 5 from each multiple of 5, and one more from the multiple of 25.',
          ],
          {
            ans: '6 zeros',
          },
        ],
      },
      slip: 'Counting only the bigger prime out of habit, or forgetting numbers like 9, 25 and 27 that hold the same prime more than once.',
      try: {
        q: 'What is the highest power of 3 that divides 10! ?',
        paper: [
          ['10 ÷ 3 → 3', '3, 6 and 9 each have one 3.'],
          ['10 ÷ 9 → 1', '9 has a second 3.'],
          ['3 + 1 = 4', 'Add both rounds: four 3s in all.'],
          {
            ans: '3⁴',
          },
        ],
        a: '3 + 1 = 4.',
      },
    },
    divisors: {
      why: 'Suppose 50 sweets are shared equally among d children and 2 are left over. Then 48 sweets were shared out exactly, so d divides 48. And there must be more than 2 children, or the 2 left over could have been shared too.',
      steps: [
        'Take the remainder away first. What is left divides exactly.',
        'If 50 and 74 both leave the same remainder, subtracting them cancels it. So d divides 74 − 50 = 24.',
        'Write the divisors in pairs (1 × 48, 2 × 24 …) so that you don’t miss any. Then cross out every one that is not bigger than the remainder.',
      ],
      words: [
        'Take out the 2 left over. Now d divides 48 exactly.',
        '',
        [
          'All the pairs that make 48. Stop when the two numbers in a pair get close to each other.',
          ['cut 1 and 2', 'You can’t have remainder 2 when dividing by 1 or 2.'],
          ['10 − 2 = 8', '10 divisors, 2 cut: 8 possible values of d.'],
        ],
      ],
      more: {
        q: 'What is the greatest number that leaves the same remainder when it divides 65 and 107?',
        paper: [
          [
            '107 − 65 = 42',
            'The equal remainders cancel, so the number divides 42. The greatest divisor of 42 is 42 itself.',
          ],
          {
            ans: '42',
          },
          ['65 − 42 = 23', 'Check: 65 leaves 23, and 107 also leaves 23.'],
          ['107 − 84 = 23 ✓', 'Check that the remainder comes out right.'],
        ],
      },
      slip: 'Forgetting to remove the small divisors. The divisor must always be bigger than the remainder.',
      try: {
        q: '37 ÷ d leaves remainder 5. How many values can d take?',
        paper: [
          ['37 − 5 = 32', 'Take away the remainder. Now d must divide 32 exactly.'],
          [
            '~~1~~, ~~2~~, ~~4~~, 8, 16, 32',
            'Write the factors of 32. The remainder is 5, so d must be bigger than 5. Cross out the small ones.',
          ],
          {
            ans: '3 values',
          },
        ],
        a: 'd divides 32 and is more than 5: 8, 16, 32.',
      },
    },
    cycle: {
      why: 'Each new remainder comes from the one before it: multiply by the same number, then reduce. There are only a few possible remainders, so sooner or later one comes back. From that point the whole list repeats.',
      steps: [
        'Don’t work out the big power. Take the last remainder, multiply by the base and reduce. Stop when you see a remainder you have already had.',
        'Divide the power by the length of the repeat. The remainder of that division tells you the place in the list. If it is 0, take the last one in the list.',
        'Look for a remainder of 1 early on. Once a power leaves 1, everything becomes easy, because 1 multiplied by itself stays 1.',
      ],
      words: [
        'Write the first few powers and their remainders, until a pattern repeats.',
        [
          '4 is also less than 6.',
          ['8 − 6 = 2', '2³ is 8. The remainder is 2 again, so the list repeats: 2, 4, 2, 4 …'],
          ['10 is even → 4', 'Odd powers give 2 and even powers give 4.'],
        ],
      ],
      more: {
        q: 'What is the remainder when 3⁵⁰ is divided by 7?',
        paper: [
          {
            grid: [
              ['power', '3¹', '3²', '3³', '3⁴', '3⁵', '3⁶'],
              ['rem', '3', '2', '6', '4', '5', '1'],
            ],
            why: 'Write the first few powers and their remainders, until a pattern repeats.',
          },
          ['50 = 6 × 8 + 2', 'The list has 6 entries. 50 is 8 full rounds and 2 more.'],
          ['2nd in the list → 2', 'Two more steps after a full round means the second entry, which is 2.'],
          {
            ans: '2',
          },
        ],
      },
      slip: 'When the power divides exactly by the length of the repeat, taking the first entry. It is the last one.',
      try: {
        q: 'What is the remainder when 2²⁰ is divided by 7?',
        paper: [
          [
            '2, 4, 1, 2, 4, 1 …',
            'Write the remainders of 2, 4, 8, 16 … divided by 7. They repeat after every 3.',
          ],
          [
            '20 = 3 × 6 + 2',
            'Divide the power by 3. The remainder is 2, so take the second number in the list, 4.',
          ],
          {
            ans: '4',
          },
        ],
        a: 'The repeat is 2, 4, 1. 20 leaves 2, so the second entry: 4.',
      },
    },
    count: {
      why: 'If you count multiples of 2 and then multiples of 3, the number 6 gets counted in both lists. So do 12, 18, 24 and 30. Taking away the multiples of 6 once means each number is counted exactly once.',
      steps: [
        'If a number is divisible by 9, it is already in the list for 3. Counting 9 separately adds nothing.',
        'Divide and throw away the decimal part. 100 ÷ 3 = 33.33, so there are 33 multiples: 3, 6 … 99.',
        'The “both” count uses the LCM of the two numbers: for 2 and 3 use 6, but for 4 and 6 use 12, not 24. With three numbers, add back the multiples of all three.',
        'Read the question once more: “divisible by” or “not divisible by”? Subtract from N only for “not”.',
      ],
      words: [
        'Every second number is a multiple of 2, so divide 30 by 2.',
        'Every third number is a multiple of 3, so divide 30 by 3.',
        'Multiples of 6 (6, 12, 18, 24, 30) are in both lists. We have counted them twice.',
        'Add the two lists and take the double-counted ones away once.',
      ],
      more: {
        q: 'How many numbers from 1 to 60 are divisible by neither 4 nor 5?',
        paper: [
          ['60 ÷ 4 = 15', 'Every fourth number is a multiple of 4, so divide 60 by 4.'],
          ['60 ÷ 5 = 12', 'Every fifth number is a multiple of 5, so divide 60 by 5.'],
          ['60 ÷ 20 = 3', '20, 40 and 60 are multiples of both 4 and 5.'],
          ['15 + 12 − 3 = 24', '24 numbers are divisible by at least one of them.'],
          ['60 − 24 = 36', 'The question says “neither”, so take them away from 60.'],
          {
            ans: '36',
          },
        ],
      },
      slip: 'Multiplying the two numbers to find the overlap when they share a factor. For 4 and 6 it is every 12th number, not every 24th.',
      try: {
        q: 'How many numbers up to 50 are divisible by 3 or 5?',
        paper: [
          ['50 ÷ 3 → 16', 'How many multiples of 3 there are up to 50. Drop the fraction.'],
          ['50 ÷ 5 = 10', 'How many multiples of 5.'],
          ['50 ÷ 15 → 3', 'Multiples of 15 are in both lists, so they were counted twice.'],
          ['16 + 10 − 3 = 23', 'Add the lists and take the double-counted ones away once.'],
          {
            ans: '23',
          },
        ],
        a: '16 + 10 − 3 = 23.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Divide and see whether anything is left. Nothing is left, so 7 is a factor.',
    ],
    '1p': [
      'Keep dividing by the smallest prime that goes, until 1 is left.',
      'Collect the primes on the left side. 2 came three times, 3 twice and 5 once.',
    ],
    '1c': [
      'Start with the smallest prime that goes. It is odd, so try 3 first, then 5, then 7.',
    ],
    '2c': [
      'For 4, look only at the last two digits, because 100 can always be divided by 4.',
      'For 9, add all the digits.',
      'If the sum can be divided by 9, so can the number.',
    ],
    '3p': [
      '9 fives are 45, and 2 are left over.',
      'The same thing in one line: number = divisor × times + remainder.',
    ],
    '3c': [
      'When you divide by 10, the remainder is just the last digit.',
      'Multiply the remainders, and take the last digit again.',
    ],
    '4p': [
      'On the left, take out what both numbers share. On the right, collect everything that either of them needs.',
      'A useful check: HCF × LCM is always the product of the two numbers.',
    ],
    '4c': [
      'Divide both by common factors for the HCF, and carry on with what is left for the LCM.',
    ],
  },

  why: {
    'csat-2019-A-075': [
      '“Leaves remainder 0 when divided by 3” means divisible by 3. The rule for 3 is to add the digits, so add the seven digits you can see.',
      '30 = 3 × 10. The known digits already make a multiple of 3, so B must not spoil it. B itself has to be a multiple of 3.',
      [
        'B is a single digit, so go through 0 to 9 and keep the multiples of 3. 0 counts, because 42527460 is a proper number.',
        ['4 values', 'The question asks how many values, not which ones. Count them: 4, option (c).'],
      ],
    ],
    'csat-2020-A-054': [
      'Equal remainders mean the number is a common multiple plus that remainder. So first find the LCM.',
      'Now bring the remainder back. Going 2 past a multiple of 60 leaves 2 for every one of the four divisors. Here k is just 1, 2, 3 and so on.',
      'We want the first number with 4 digits. 1000 ÷ 60 is a little over 16, so try 16 first. 960 + 2 = 962 has only three digits.',
      '960 has only 3 digits, so take the next multiple. This one has 4 digits.',
      'Add the remainder 2. That is option (b).',
    ],
    'csat-2024-A-019': [
      'The bottle size must divide 399 exactly and 532 exactly. So it is a common factor of the two.',
      'The size must divide both numbers, so find their HCF.',
      '',
      [
        'The question asks how many different sizes. Every factor of 133 also divides both quantities, so list the factors.',
        ['1, 7, 19, 133', 'Four sizes, option (b). Don’t leave out 1 and 133.'],
      ],
    ],
    'csat-2023-A-017': [
      [
        [
          'XYZXYZ = XYZ000 + XYZ',
          'Split the number in the middle. The first block stands in the thousands. For example, 253253 = 253000 + 253.',
        ],
        ['= XYZ × (1000 + 1)', 'Both parts contain XYZ, so take it out as common.'],
        ['= XYZ × 1001', 'So every number of this form is a multiple of 1001, whatever X, Y and Z are.'],
      ],
      [
        'Break 1001: 1001 ÷ 7 = 143, and 143 = 11 × 13.',
        [
          '7, 11 and 13',
          'All three divide 1001, so all three divide the number: option (d). The other options say “only”, which leaves one of them out.',
        ],
      ],
    ],
    'csat-2023-A-045': [
      'Write what the question says. Dividing 1186 by some number d gives a quotient q and leaves 31.',
      'Dividend = divisor × quotient + remainder. So take the remainder away first.',
      'Take the 31 away. Now d divides 1155 exactly, so d is a factor of 1155.',
      [
        [
          '1155 = 3 × 5 × 7 × 11',
          'It ends in 5, so 5 divides it. The digit sum is 12, so 3 divides it. What is left is 77 = 7 × 11.',
        ],
        [
          '16 factors',
          'Write them in pairs that multiply to 1155, starting from 1 × 1155. There are 8 pairs, so 16 factors.',
        ],
        [
          'cut 31 and below',
          'A remainder is always smaller than the divisor, so d must be more than 31. That removes 1, 3, 5, 7, 11, 15 and 21.',
        ],
      ],
      'Nine numbers are left, option (d).',
    ],
    'csat-2025-A-035': [
      'Each 35 needs one 5 and one 7. So count how many 5s and how many 7s the whole product has.',
      'Write the remainders of the first few powers, until they repeat.',
      '',
    ],
    'csat-2020-A-056': [
      '1377 = 1300 + 77. The 1300 part is a multiple of 100 and leaves nothing, so only 77 matters. Do this after every multiplication.',
      'Test option (a). Multiply only as far as you need: compare the last digits with the number in the question.',
      'Option (b): test it the same way.',
      'Option (c): test it the same way.',
      'Option (d): test it the same way.',
    ],
    'csat-2023-A-027': [
      [
        [
          'Try six 9s',
          '13 divides 1001, and 999999 = 999 × 1001. So a block of six 9s divides by 13 with nothing left. The long division on the sheet shows the same.',
        ],
        [
          '99 = 6 × 16 + 3',
          'Cut the 99 nines into blocks of six. You get 16 full blocks, and three 9s are left at the end.',
        ],
        [
          '16 blocks → 0',
          'Each block leaves nothing. The zeros that follow a block in the full number don’t change that: a multiple of 13 times 1000 is still a multiple of 13.',
        ],
        ['999 = 13 × 76 + 11', 'Only the last three 9s matter. 13 × 76 = 988, and 999 − 988 = 11.'],
        ['remainder 11', 'Option (a).'],
      ],
    ],
    'csat-2025-A-025': [
      [
        [
          'drop 9',
          'Any multiple of 9 is already a multiple of 3. So “not divisible by 3” takes care of 9.',
        ],
        [
          '50 + 33 + 20 + 14 = 117',
          'Count the multiples of 2, 3, 5 and 7 up to 100. Divide 100 by each and ignore the decimals.',
        ],
        [
          '117 is more than 100',
          'That can’t be right as it is: many numbers were counted twice or more. For example, 6 is in the list for 2 and in the list for 3.',
        ],
        [
          '16 + 10 + 7 + 6 + 4 + 2 = 45',
          'Count the numbers in two lists: multiples of 6, 10, 14, 15, 21 and 35. Take these away.',
        ],
        [
          '3 + 2 + 1 + 0 = 6',
          'Numbers in three lists, such as 30, were added three times and then taken away three times. They are now missing, so add them back.',
        ],
      ],
      'First count the numbers that each prime divides. But a number like 6 is counted under 2 and also under 3. So list the pairs, to take the extra counts away.',
      '78 numbers are divisible by at least one of 2, 3, 5 and 7.',
      'The question asks for the ones not divisible by any of them. Option (c).',
    ],
    'csat-2025-A-018': [
      'Compare each divisor with its remainder, to see what they have in common.',
      'Add 2 to N and every remainder disappears.',
      'N + 2 has to be a common multiple of all the divisors. Find the LCM.',
      '',
      'We need a 4-digit N. 90 × 11 = 990 is too small, so take 12.',
      'Go back from N + 2 to N. Option (c). Notice that 1082, option (d), is there for people who add the 2 instead.',
    ],
  },
}
