// CSAT facts to know by heart, by lesson: results you can write down in the exam instead of working them out.
//   { lesson id: [{ h: heading, use: how it saves time, head: [columns], rows: [[...]], given?: 2 if two columns are the question, eg?: [question, quick answer], pyq?: [question ids] }] }
// Shown in each lesson (between the tools and the PYQs) and all together on /prelims/csat/facts, by CsatFacts.jsx.
// The first column is what you see in the question, the rest is what to remember. Every number is worked out again by
// scripts/check_csat_facts.mjs. pyq: real questions where the fact does most of the work (ids without 'csat-').

export const FACTS = {
  divisibility: [
    {
      h: 'Special numbers and their prime factors',
      use: 'These numbers look hard to break. If you know the factors, half the question is done.',
      head: ['Number', 'Prime factors'],
      rows: [
        ['111', '3 × 37'], ['999', '3 × 3 × 3 × 37'], ['1,001', '7 × 11 × 13'], ['1,111', '11 × 101'], ['9,999', '3 × 3 × 11 × 101'],
        ['10,001', '73 × 137'], ['10,101', '3 × 7 × 13 × 37'], ['11,111', '41 × 271'], ['1,11,111', '3 × 7 × 11 × 13 × 37'],
        ['9,99,999', '3 × 3 × 3 × 7 × 11 × 13 × 37'], ['1,024', '2¹⁰'], ['1,000', '2 × 2 × 2 × 5 × 5 × 5'], ['1,728', '12 × 12 × 12 = 2⁶ × 3³'], ['101', 'prime'],
      ],
      eg: ['Is 5,005 divisible by 13?', '5,005 = 5 × 1,001, and 1,001 has a 13 in it. So yes.'],
      pyq: ['2023-A-027', '2022-A-058'],
    },
    {
      h: 'Numbers with repeated digits',
      use: 'When you see the pattern, write the multiplication at once. The factors come free.',
      head: ['Pattern', 'Is always', 'So it is always divisible by'],
      rows: [
        ['aa (like 77)', 'a × 11', '11'], ['aaa (like 444)', 'a × 111', '3 and 37'], ['aaaa', 'a × 1,111', '11 and 101'],
        ['abab (like 3737)', 'ab × 101', '101'], ['abcabc (like 245245)', 'abc × 1,001', '7, 11 and 13'],
        ['ababab (like 272727)', 'ab × 10,101', '3, 7, 13 and 37'], ['abba (like 4774)', '11 × (91a + 10b)', '11'],
      ],
      eg: ['Which numbers always divide XYZXYZ?', 'XYZXYZ = XYZ × 1,001. So 7, 11 and 13.'],
      pyq: ['2023-A-017', '2015-A-057', '2024-A-015'],
    },
    {
      h: 'Quick tests for more numbers',
      use: 'These go beyond 2, 3, 5 and 9. For 12, 15, 18 and so on, test two smaller numbers.',
      head: ['To test for', 'Do this'],
      rows: [
        ['7', 'Take away 2 × last digit from the rest. 343: 34 − 6 = 28, so yes'],
        ['11', 'Add every second digit, and compare the two sums. The gap must be 0 or a multiple of 11'],
        ['13', 'Add 4 × last digit to the rest. 169: 16 + 36 = 52, so yes'],
        ['7, 11, 13 together', 'Cut into groups of three from the right, then subtract and add. 245245: 245 − 245 = 0, so yes for all three'],
        ['25', 'Ends in 00, 25, 50 or 75'], ['125', 'Last three digits divisible by 125'],
        ['12', '3 and 4'], ['15', '3 and 5'], ['18', '2 and 9'], ['24', '3 and 8'], ['36', '4 and 9'], ['45', '5 and 9'], ['72', '8 and 9'],
        ['99', 'Cut into pairs from the right and add them. 4851: 48 + 51 = 99, so yes'],
      ],
      eg: ['Is 5,616 divisible by 72?', '616 ÷ 8 = 77, and 5 + 6 + 1 + 6 = 18. So yes.'],
      pyq: ['2021-A-006', '2026-A-060', '2020-A-008'],
    },
    {
      h: 'How many multiples up to 100 and 1,000',
      use: 'Overlap questions start with these counts. Divide, and drop the part after the point.',
      head: ['Multiples of', '1 to 100', '1 to 1,000'],
      rows: [
        ['2', '50', '500'], ['3', '33', '333'], ['4', '25', '250'], ['5', '20', '200'], ['6', '16', '166'], ['7', '14', '142'], ['8', '12', '125'],
        ['9', '11', '111'], ['11', '9', '90'], ['12', '8', '83'], ['13', '7', '76'], ['15', '6', '66'],
        ['3 or 5', '47', '467'], ['none of 2, 3, 5', '26', '266'], ['none of 2, 3, 5, 7', '22', '228'],
      ],
      eg: ['How many numbers up to 100 are divisible by 3 or 5?', '33 + 20 − 6 = 47. The 6 are the multiples of 15.'],
      pyq: ['2025-A-025'],
    },
    {
      h: 'LCMs that come again and again',
      use: 'Bells, lights and “leaves the same remainder” questions use small numbers. These LCMs answer most of them.',
      head: ['Numbers', 'LCM'],
      rows: [
        ['1 to 5', '60'], ['1 to 6', '60'], ['1 to 7', '420'], ['1 to 8', '840'], ['1 to 9', '2,520'], ['1 to 10', '2,520'],
        ['6, 8, 12', '24'], ['4, 6, 9', '36'], ['8, 12, 15', '120'], ['6, 9, 12, 15, 18', '180'], ['HCF × LCM', 'first number × second number (only for two numbers)'],
      ],
      eg: ['The least number that leaves 2 when divided by 3, 4, 5 and 6?', 'LCM 60, so 60 + 2 = 62.'],
      pyq: ['2022-A-065', '2020-A-054', '2016-A-013'],
    },
    {
      h: 'How many factors a number has',
      use: 'Write the prime powers, add 1 to each power, and multiply. For example, 72 = 2³ × 3², so 4 × 3 = 12.',
      head: ['Number', 'How many factors'],
      rows: [
        ['24', '8'], ['30', '8'], ['36', '9'], ['48', '10'], ['60', '12'], ['72', '12'], ['84', '12'], ['90', '12'], ['96', '12'], ['100', '9'],
        ['120', '16'], ['144', '15'], ['180', '18'], ['360', '24'], ['1,000', '16'],
        ['Exactly 2 factors', 'a prime number'], ['Exactly 3 factors', 'the square of a prime: 4, 9, 25, 49 …'], ['An odd number of factors', 'a perfect square'],
      ],
      eg: ['In how many ways can 36 be written as a product of two numbers?', '36 has 9 factors. They make 4 pairs, and 6 × 6. So 5.'],
      pyq: ['2023-A-045', '2023-A-025', '2024-A-018'],
    },
    {
      h: 'Powers that leave 1 or −1',
      use: 'Big powers become easy when a small power leaves 1 or −1. Swap that part, and only a little is left.',
      head: ['Divide by', 'Remember', 'Because'],
      rows: [
        ['7', '2³ leaves 1', '8 = 7 + 1'], ['7', '10³ leaves −1', '1,000 = 1,001 − 1'], ['11', '10 leaves −1', '10 = 11 − 1'], ['11', '2⁵ leaves −1', '32 = 33 − 1'],
        ['13', '3³ leaves 1', '27 = 26 + 1'], ['13', '10³ leaves −1', '1,000 = 1,001 − 1'], ['17', '2⁴ leaves −1', '16 = 17 − 1'], ['31', '2⁵ leaves 1', '32 = 31 + 1'],
        ['100', '7⁴ leaves 1', '2,401 = 2,400 + 1'], ['8', 'the square of any odd number leaves 1', '9 = 8 + 1, 25 = 24 + 1'],
        ['6', '4 and 10, to any power, leave 4', '16 = 12 + 4, 100 = 96 + 4'], ['6', '9, to any power, leaves 3', '81 = 78 + 3'],
        ['a prime p', 'aᵖ⁻¹ leaves 1, if p does not divide a', '2⁶ = 64 = 63 + 1, for p = 7'],
      ],
      eg: ['2⁵⁰ divided by 7: what is left?', '50 = 3 × 16 + 2. The 2³ parts leave 1, so only 2² = 4 is left.'],
      pyq: ['2023-A-049', '2025-A-067', '2023-A-074'],
    },
  ],

  digits: [
    {
      h: 'How many times each digit is written',
      use: 'If you know these, you answer at once. Counting by hand takes long, and it is easy to miss one.',
      head: ['Range', 'Each of 2 to 9', 'Digit 1', 'Digit 0'],
      rows: [
        ['1 to 99', '20', '20', '9'], ['1 to 100', '20', '21', '11'], ['10 to 99', '19', '19', '9'], ['100 to 999', '280', '280', '180'],
        ['100 to 1,000', '280', '281', '183'], ['1 to 999', '300', '300', '189'], ['1 to 1,000', '300', '301', '192'],
      ],
      eg: ['How many times is 7 written from 1 to 1,000?', 'Units 100, tens 100, hundreds 100. So 300.'],
      pyq: ['2019-A-009', '2026-A-049'],
    },
    {
      h: 'How many numbers have the digit at least once',
      use: 'This is a different question. 77 has the digit twice, but it is only one number. Read which one is asked.',
      head: ['Range', 'Each of 2 to 9', 'Digit 1', 'Digit 0'],
      rows: [['1 to 100', '19', '20', '10'], ['100 to 999', '252', '252', '171'], ['1 to 999', '271', '271', '180'], ['1 to 1,000', '271', '272', '181']],
      eg: ['How many numbers from 1 to 100 have a 4?', '10 with tens digit 4, and 10 with units digit 4. 44 is in both, so 19.'],
      pyq: ['2020-A-037'],
    },
    {
      h: 'Digits needed to number pages',
      use: 'Learn the running totals. Then you only work on the last block.',
      head: ['Pages', 'How many', 'Digits used', 'Total so far'],
      rows: [['1 to 9', '9', '9', '9'], ['10 to 99', '90', '180', '189'], ['100 to 999', '900', '2,700', '2,889'], ['1,000 to 9,999', '9,000', '36,000', '38,889']],
      eg: ['A book uses 489 digits. How many pages?', '489 − 189 = 300, and 300 ÷ 3 = 100 pages after page 99. So 199.'],
      pyq: ['2019-A-053', '2017-A-080'],
    },
    {
      h: 'How many numbers are there?',
      use: 'These are the starting totals for “how many 3-digit numbers” questions.',
      head: ['Kind', '2-digit', '3-digit', '4-digit'],
      rows: [
        ['All', '90', '900', '9,000'], ['All digits different', '81', '648', '4,536'], ['All digits the same', '9', '9', '9'],
        ['Some digit repeats', '9', '252', '4,464'], ['Same from both ends', '9', '90', '90'], ['All digits odd', '25', '125', '625'],
        ['All digits even', '20', '100', '500'], ['No zero in it', '81', '729', '6,561'], ['Even numbers', '45', '450', '4,500'],
      ],
      eg: ['How many 3-digit numbers have two digits the same, but not all three?', '900 − 648 − 9 = 243.'],
    },
    {
      h: 'Two-digit numbers by the sum of their digits',
      use: 'For a sum up to 9, the count is the sum itself. After that, it is 19 minus the sum.',
      head: ['Sum of digits', 'How many'],
      rows: [['5', '5'], ['7', '7'], ['9', '9'], ['10', '9'], ['12', '7'], ['15', '4'], ['17', '2'], ['18', '1']],
      eg: ['How many 2-digit numbers have digits that add up to 13?', '19 − 13 = 6: 49, 58, 67, 76, 85, 94.'],
    },
    {
      h: 'Reversing a number',
      use: 'If a question reverses a number, write one of these lines at once.',
      head: ['What', 'Always equals'],
      rows: [
        ['ab + ba', '11 × (a + b)'], ['ab − ba', '9 × (a − b)'], ['abc − cba', '99 × (a − c)'], ['number − sum of its digits', 'a multiple of 9'],
        ['abc + bca + cab', '111 × (a + b + c)'],
      ],
      eg: ['A 2-digit number and its reverse differ by 45. What is the gap of the digits?', '45 ÷ 9 = 5.'],
      pyq: ['2020-A-008', '2017-A-079', '2017-A-073'],
    },
    {
      h: 'Multiplications with a pattern',
      use: 'You know the answer before you start. They also help with missing-digit puzzles.',
      head: ['Multiply', 'Answer'],
      rows: [
        ['11 × 11', '121'], ['111 × 111', '12,321'], ['1,111 × 1,111', '12,34,321'], ['37 × 3', '111'], ['37 × 27', '999'],
        ['ab × 11', 'Put a + b between the digits: 35 × 11 = 385'], ['ab × 99', 'ab × 100 − ab: 47 × 99 = 4,653'],
        ['ab × 25', 'ab × 100 ÷ 4: 36 × 25 = 900'], ['ab × 125', 'ab × 1,000 ÷ 8: 48 × 125 = 6,000'],
        ['1,42,857 × 2 to 6', 'the same six digits in a new order: 1,42,857 × 2 = 2,85,714'],
      ],
    },
  ],

  'number-system': [
    {
      h: 'The 25 primes below 100',
      use: 'Learn how many there are in each ten: 4, 4, 2, 2, 3, 2, 2, 3, 2, 1. Together 25.',
      head: ['Range', 'Primes', 'How many'],
      rows: [
        ['1 to 10', '2, 3, 5, 7', '4'], ['11 to 20', '11, 13, 17, 19', '4'], ['21 to 30', '23, 29', '2'], ['31 to 40', '31, 37', '2'], ['41 to 50', '41, 43, 47', '3'],
        ['51 to 60', '53, 59', '2'], ['61 to 70', '61, 67', '2'], ['71 to 80', '71, 73, 79', '3'], ['81 to 90', '83, 89', '2'], ['91 to 100', '97', '1'],
      ],
      eg: ['How many primes are there between 50 and 100?', '2 + 2 + 3 + 2 + 1 = 10.'],
      pyq: ['2025-A-006', '2025-A-027', '2020-A-013'],
    },
    {
      h: 'How many primes up to …',
      use: 'You don’t need to count. Remember 25 and 46, and you have the most used ones.',
      head: ['Up to', 'How many primes'],
      rows: [['10', '4'], ['20', '8'], ['30', '10'], ['50', '15'], ['100', '25'], ['200', '46'], ['500', '95'], ['1,000', '168'],
        ['101 to 200', '21: 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199']],
    },
    {
      h: 'They look prime, but they are not',
      use: 'These are the usual traps in options. Most of them are 7, 11, 13, 17 or 19 times something.',
      head: ['Number', 'Is really'],
      rows: [
        ['51', '3 × 17'], ['57', '3 × 19'], ['87', '3 × 29'], ['91', '7 × 13'], ['119', '7 × 17'], ['133', '7 × 19'], ['143', '11 × 13'], ['161', '7 × 23'],
        ['169', '13 × 13'], ['187', '11 × 17'], ['209', '11 × 19'], ['217', '7 × 31'], ['221', '13 × 17'], ['247', '13 × 19'], ['289', '17 × 17'], ['299', '13 × 23'],
        ['323', '17 × 19'], ['361', '19 × 19'], ['391', '17 × 23'],
      ],
      eg: ['Is 143 prime?', 'No. It is 11 × 13, or 12² − 1.'],
    },
    {
      h: 'Facts about primes',
      use: 'Statement questions on primes are built on these few lines.',
      head: ['Fact', 'What it means'],
      rows: [
        ['1 is not a prime', '2 is the smallest prime, and the only even one'],
        ['Prime + prime = odd', 'one of them must be 2'],
        ['Every prime above 3', 'is one more or one less than a multiple of 6 (but not every such number is prime: 25)'],
        ['To test a number', 'divide by primes up to its square root only. For numbers below 100: 2, 3, 5, 7'],
        ['Square of a prime above 3', 'leaves 1 when divided by 24. 7² = 49 = 48 + 1'],
        ['Primes with a gap of 2, below 100', '8 pairs: 3–5, 5–7, 11–13, 17–19, 29–31, 41–43, 59–61, 71–73'],
      ],
      pyq: ['2019-A-058', '2024-A-020', '2022-A-067'],
    },
    {
      h: 'Sums you should never add by hand',
      use: 'Put n in, and you are done.',
      head: ['Sum', 'Formula', 'Example'],
      rows: [
        ['1 + 2 + … + n', 'n(n + 1) ÷ 2', '1 to 100: 5,050'], ['First n odd numbers', 'n²', '1 + 3 + 5 + 7 + 9 = 25'], ['First n even numbers', 'n(n + 1)', '2 + 4 + 6 + 8 = 20'],
        ['1² + 2² + … + n²', 'n(n + 1)(2n + 1) ÷ 6', '1 to 10: 385'], ['1³ + 2³ + … + n³', 'square of (1 + 2 + … + n)', '1 to 10: 3,025'],
        ['1 to 10', '55', ''], ['1 to 20', '210', ''], ['1 to 50', '1,275', ''],
      ],
      eg: ['1 + 3 + 5 + … + 99 = ?', 'These are 50 odd numbers. So 50² = 2,500.'],
      pyq: ['2024-A-010', '2020-A-014'],
    },
    {
      h: 'Squares from 11 to 30',
      use: 'Know them both ways. When you see 529, you should think of 23.',
      head: ['Number', 'Square', 'Number', 'Square'],
      rows: [
        ['11', '121', '21', '441'], ['12', '144', '22', '484'], ['13', '169', '23', '529'], ['14', '196', '24', '576'], ['15', '225', '25', '625'],
        ['16', '256', '26', '676'], ['17', '289', '27', '729'], ['18', '324', '28', '784'], ['19', '361', '29', '841'], ['20', '400', '30', '900'],
      ],
    },
    {
      h: 'Facts about squares and cubes',
      use: 'Often you can throw out options just by looking at the last digit.',
      head: ['Fact', 'Remember'],
      rows: [
        ['A square never ends in', '2, 3, 7 or 8'], ['A square ending in 5', '35²: 3 × 4 = 12, then write 25, so 1,225'],
        ['Squares from 1 to 100', '10'], ['Squares from 1 to 1,000', '31'], ['Cubes from 1 to 1,000', '10'], ['Both square and cube, up to 1,000', '1, 64, 729'],
        ['Next square − this square', 'sum of the two numbers: 21² − 20² = 21 + 20 = 41'],
        ['Digits of a square add up to', '1, 4, 7 or 9, if you keep adding till one digit is left'],
      ],
      eg: ['Can 1,23,457 be a perfect square?', 'No. It ends in 7.'],
      pyq: ['2017-A-053'],
    },
    {
      h: 'Always divisible',
      use: 'You can say “true” at once, without testing numbers.',
      head: ['Take', 'Always divisible by'],
      rows: [
        ['2 numbers in a row, multiplied', '2'], ['3 numbers in a row, multiplied', '6'], ['4 numbers in a row, multiplied', '24'], ['5 numbers in a row, multiplied', '120'],
        ['3 numbers in a row, added', '3 (it is 3 × the middle one)'], ['n³ − n', '6'], ['2 even numbers in a row, multiplied', '8'],
      ],
    },
    {
      h: 'Repeating decimals and roots',
      use: 'You can compare numbers and options without long division.',
      head: ['Number', 'Value'],
      rows: [
        ['1/3', '0.333…'], ['1/6', '0.1666…'], ['1/7', '0.142857 142857 …'], ['1/9', '0.111…'], ['1/11', '0.0909…'], ['0.abab…', 'ab ÷ 99: 0.2727… = 27/99 = 3/11'],
        ['√2', '1.414'], ['√3', '1.732'], ['√5', '2.236'], ['√6', '2.449'], ['√7', '2.646'], ['√10', '3.162'],
      ],
    },
  ],

  'unit-digits': [
    {
      h: 'Powers of 2',
      use: 'Learn them up to 2¹². Then 512 or 4,096 tells you the power at once.',
      head: ['Power', 'Value', 'Power', 'Value'],
      rows: [['2¹', '2', '2⁷', '128'], ['2²', '4', '2⁸', '256'], ['2³', '8', '2⁹', '512'], ['2⁴', '16', '2¹⁰', '1,024'], ['2⁵', '32', '2¹¹', '2,048'], ['2⁶', '64', '2¹²', '4,096']],
      eg: ['Which is bigger, 2¹⁰⁰ or 10³⁰?', '2¹⁰ = 1,024 is more than 10³. So 2¹⁰⁰ is bigger.'],
      pyq: ['2024-A-054'],
    },
    {
      h: 'Powers of 3, 5, 6, 7 and 11',
      use: 'You need these for comparing powers, and for missing-power questions.',
      head: ['Base', 'Squares, cubes and more'],
      rows: [
        ['3', '3, 9, 27, 81, 243, 729, 2,187'], ['4', '4, 16, 64, 256, 1,024, 4,096'], ['5', '5, 25, 125, 625, 3,125'], ['6', '6, 36, 216, 1,296'], ['7', '7, 49, 343, 2,401'], ['9', '9, 81, 729, 6,561'], ['11', '11, 121, 1,331, 14,641'],
      ],
    },
    {
      h: 'Last digit of a cube',
      use: 'A cube never repeats a last digit. So the last digit of a cube tells you the last digit of the number.',
      head: ['Number ends in', 'Cube ends in'],
      rows: [['0', '0'], ['1', '1'], ['2', '8'], ['3', '7'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '3'], ['8', '2'], ['9', '9']],
      eg: ['Cube root of 4,913?', 'It ends in 3, so the root ends in 7. 10³ is 1,000 and 20³ is 8,000. So 17.'],
    },
    {
      h: 'Last two digits',
      use: 'When a question divides by 100, it asks for the last two digits.',
      head: ['See this', 'Last two digits'],
      rows: [
        ['Any power of 25', '25'], ['Any power of 76', '76'], ['5 to any power from 5²', '25'], ['7⁴', '01'], ['2¹⁰', '24'], ['2²⁰', '76'],
        ['24 to an odd power', '24'], ['24 to an even power', '76'], ['A product with 4 × 25 in it', '00'],
      ],
      eg: ['7¹⁰² divided by 100: what is left?', '7¹⁰⁰ ends in 01, so only 7² = 49 is left.'],
      pyq: ['2020-A-056', '2023-A-007'],
    },
    {
      h: 'Factorials and the zeros at their end',
      use: 'Count the 5s: divide by 5, then by 25, then by 125, and add. For 100: 20 + 4 = 24.',
      head: ['Product', 'Zeros at the end'],
      rows: [['1 × 2 × … × 10', '2'], ['1 × 2 × … × 20', '4'], ['1 × 2 × … × 25', '6'], ['1 × 2 × … × 50', '12'], ['1 × 2 × … × 100', '24'], ['1 × 2 × … × 200', '49'], ['1 × 2 × … × 1,000', '249']],
      eg: ['Last digit of 1! + 2! + 3! + … + 50!?', 'From 5! on, all end in 0. So 1 + 2 + 6 + 24 = 33, and it ends in 3.'],
      pyq: ['2024-A-009', '2024-A-017', '2026-A-019'],
    },
  ],

  counting: [
    {
      h: 'Factorials',
      use: 'n! is the number of ways to put n different things in a row.',
      head: ['n!', 'Value', 'n!', 'Value'],
      rows: [['0!', '1', '5!', '120'], ['1!', '1', '6!', '720'], ['2!', '2', '7!', '5,040'], ['3!', '6', '8!', '40,320'], ['4!', '24', '9!', '3,62,880']],
    },
    {
      h: 'Choosing 2 or 3 from a group',
      use: 'Handshakes, matches, pairs and lines through points are all “choose 2”. Triangles from points are “choose 3”.',
      head: ['From', 'Choose 2', 'Choose 3'],
      rows: [['3', '3', '1'], ['4', '6', '4'], ['5', '10', '10'], ['6', '15', '20'], ['7', '21', '35'], ['8', '28', '56'], ['9', '36', '84'], ['10', '45', '120'], ['12', '66', '220'], ['15', '105', '455'], ['20', '190', '1,140']],
      eg: ['There were 66 handshakes. How many people?', '66 is “12 choose 2”. So 12 people.'],
      pyq: ['2015-A-074'],
    },
    {
      h: 'Ready formulas for counting',
      use: 'Find the kind of question on the left, and put the number in.',
      head: ['Question', 'Formula', 'Example'],
      rows: [
        ['n people round a table', '(n − 1)!', '5 people: 24'], ['Any number of n things (or none)', '2ⁿ', '5 things: 32'], ['At least one of n things', '2ⁿ − 1', '5 things: 31'],
        ['n coins tossed: all results', '2ⁿ', '3 coins: 8'], ['n letters, one comes r times', 'n! ÷ r!', 'APPLE: 60'],
        ['n letters into wrong envelopes', '1, 2, 9, 44', 'for 2, 3, 4 and 5 letters'], ['n different gifts to r people', 'rⁿ', '3 gifts, 4 people: 64'],
        ['n equal sweets to 3 people, at least 1 each', '(n − 1)(n − 2) ÷ 2', '10 sweets: 36'], ['n equal sweets to 3 people, 0 allowed', '(n + 1)(n + 2) ÷ 2', '10 sweets: 66'],
      ],
      pyq: ['2016-A-040'],
    },
    {
      h: 'Squares and rectangles in a grid',
      use: 'You don’t have to count from the picture. For squares, add 1² + 2² + … + n².',
      head: ['Grid', 'Squares', 'All rectangles'],
      rows: [['2 × 2', '5', '9'], ['3 × 3', '14', '36'], ['4 × 4', '30', '100'], ['5 × 5', '55', '225'], ['8 × 8 (chess board)', '204', '1,296']],
      eg: ['4 horizontal and 4 vertical lines: how many rectangles?', '4 lines make a 3 × 3 grid. So 36.'],
      pyq: ['2017-A-038'],
    },
    {
      h: 'Triangles and shortest paths',
      use: 'These figures come again and again with new numbers.',
      head: ['Figure', 'Answer'],
      rows: [
        ['Triangle cut into small triangles, side 2, 3, 4, 5', '5, 13, 27, 48 triangles in all'],
        ['Triangle with n parts on the base, lines from the top', 'n(n + 1) ÷ 2. For 4 parts: 10'],
        ['Shortest paths, 2 × 2 grid', '6'], ['Shortest paths, 3 × 2 grid', '10'], ['Shortest paths, 3 × 3 grid', '20'],
        ['Equilateral triangles from n equal points on a circle', 'n ÷ 3, if 3 divides n. For 24 points: 8'],
        ['Right-angled triangles from n equal points on a circle (n even)', '(n ÷ 2) × (n − 2). For 8 points: 24'],
      ],
      pyq: ['2022-A-056', '2018-A-058', '2011-A-025'],
    },
    {
      h: 'Two dice: ways to get each total',
      use: 'There are 36 results. The ways go up by one to 7, and then down again.',
      head: ['Total', 'Ways', 'Total', 'Ways'],
      rows: [['2', '1', '12', '1'], ['3', '2', '11', '2'], ['4', '3', '10', '3'], ['5', '4', '9', '4'], ['6', '5', '8', '5'], ['7', '6', 'all', '36']],
      eg: ['Chance of a total of 9 with two dice?', '4 of 36, so 1/9.'],
    },
    {
      h: 'A pack of cards',
      use: 'Questions expect you to know the pack.',
      head: ['Kind', 'How many of 52'],
      rows: [['Red, black', '26 each'], ['Hearts, diamonds, clubs, spades', '13 each'], ['Aces', '4'], ['Kings, queens, jacks (face cards)', '12'], ['Number cards 2 to 10', '36']],
    },
  ],

  equations: [
    {
      h: 'Formulas to use backwards and forwards',
      use: 'When a sum looks ugly, one of these usually hides in it.',
      head: ['Formula', 'Quick use'],
      rows: [
        ['(a + b)² = a² + 2ab + b²', '103² = 10,000 + 600 + 9 = 10,609'], ['(a − b)² = a² − 2ab + b²', '98² = 10,000 − 400 + 4 = 9,604'],
        ['a² − b² = (a + b)(a − b)', '65² − 35² = 100 × 30 = 3,000'], ['(a + b)² − (a − b)² = 4ab', 'sum 10 and gap 4: 4ab = 100 − 16 = 84, so ab = 21'],
        ['a³ + b³ = (a + b)(a² − ab + b²)', 'so a³ + b³ is always divisible by a + b'], ['a³ − b³ = (a − b)(a² + ab + b²)', 'so a³ − b³ is always divisible by a − b'],
      ],
    },
    {
      h: 'If you know the sum and the gap',
      use: 'You don’t need x and y. Write the answer directly.',
      head: ['Find', 'Formula'],
      rows: [
        ['Bigger number', '(sum + gap) ÷ 2'], ['Smaller number', '(sum − gap) ÷ 2'], ['x + 1/x = k, so x² + 1/x²', 'k² − 2'],
        ['Sum fixed, biggest product', 'make the two numbers equal'], ['Product fixed, smallest sum', 'make the two numbers equal'],
      ],
      eg: ['Two numbers add up to 50 and differ by 12.', '62 ÷ 2 = 31, and 38 ÷ 2 = 19.'],
    },
    {
      h: 'Heads and legs, right and wrong',
      use: 'Pretend that all are of the small kind. Then share out what is left.',
      head: ['Question', 'Formula'],
      rows: [
        ['Animals with 4 legs, and birds', '4-legged = (legs − 2 × heads) ÷ 2'],
        ['Test with + and − marks', 'wrong = (marks if all right − marks got) ÷ (plus mark + minus mark)'],
        ['Notes of two values', 'bigger notes = (total − small value × notes) ÷ gap of the values'],
      ],
      eg: ['40 heads and 112 legs, cows and hens. How many cows?', '(112 − 80) ÷ 2 = 16.'],
    },
    {
      h: 'Groups that overlap',
      use: 'Write the line first, then put the numbers in.',
      head: ['You want', 'Formula'],
      rows: [
        ['A or B', 'A + B − both'], ['Only A', 'A − both'], ['Exactly one of A, B', 'A + B − 2 × both'], ['Neither', 'total − (A or B)'],
        ['A or B or C', 'A + B + C − (sum of the three pairs) + all three'], ['Exactly two of A, B, C', '(sum of the three pairs) − 3 × all three'],
        ['Least number in both', 'A + B − total (or 0, if that is below 0)'],
      ],
      eg: ['Of 100 people, 70 like tea and 60 like coffee. At least how many like both?', '70 + 60 − 100 = 30.'],
      pyq: ['2015-A-031', '2013-A-063'],
    },
    {
      h: 'When x and y must be whole numbers',
      use: 'You can count the answers without finding them all.',
      head: ['Equation', 'How many answers'],
      rows: [
        ['x + y = n (both at least 1)', 'n − 1. For n = 10: 9'], ['x × y = n (both at least 1)', 'the number of factors of n. For 12: 6'],
        ['ax + by = n', 'find one, then x goes up by b while y goes down by a (if a and b share no factor)'], ['x² − y² = n', 'write n as two factors, both odd or both even'],
      ],
      eg: ['3x + 5y = 47, whole numbers from 1. How many answers?', 'y = 1 gives x = 14. Then (9, 4) and (4, 7). So 3.'],
    },
  ],

  percentages: [
    {
      h: 'Fractions and percentages',
      use: 'This is the biggest time saver in CSAT maths. Change the percentage to a fraction, and the sum gets small.',
      head: ['Fraction', 'Percentage', 'Fraction', 'Percentage'],
      rows: [
        ['1/2', '50%', '2/3', '66⅔%'], ['1/3', '33⅓%', '3/4', '75%'], ['1/4', '25%', '2/5', '40%'], ['1/5', '20%', '3/5', '60%'], ['1/6', '16⅔%', '4/5', '80%'],
        ['1/7', '14²⁄₇%', '5/6', '83⅓%'], ['1/8', '12½%', '3/8', '37½%'], ['1/9', '11¹⁄₉%', '5/8', '62½%'], ['1/10', '10%', '7/8', '87½%'],
        ['1/11', '9¹⁄₁₁%', '1/16', '6¼%'], ['1/12', '8⅓%', '1/20', '5%'], ['1/15', '6⅔%', '1/40', '2½%'],
      ],
      eg: ['37½% of 640?', '3/8 of 640 = 3 × 80 = 240.'],
      pyq: ['2018-A-069'],
    },
    {
      h: 'Two changes, one after the other',
      use: 'Total change = a + b + ab ÷ 100. Use minus for a fall. Remember the usual pairs.',
      head: ['Changes', 'Together'],
      rows: [
        ['+10%, +10%', '+21%'], ['+20%, +20%', '+44%'], ['+10%, +20%', '+32%'], ['+50%, +50%', '+125%'], ['+10%, −10%', '−1%'], ['+20%, −20%', '−4%'], ['+50%, −50%', '−25%'],
        ['+25%, −20%', '0%'], ['+40%, −20%', '+12%'], ['−10%, −10%', '−19%'], ['−10%, −20%', '−28%'], ['−20%, −20%', '−36%'], ['−50%, −50%', '−75%'],
      ],
      eg: ['Discounts of 20% and 10%, one after the other?', '−20 − 10 + 2 = −28. So 28% off, and not 30%.'],
      pyq: ['2014-A-020', '2020-A-047'],
    },
    {
      h: 'Up by this, back by that',
      use: 'It is used for “price rises, how much less must you buy”, and for “A is more than B, so B is less than A by …”.',
      head: ['Goes up by', 'To come back, cut by', 'Because'],
      rows: [
        ['100%', '50%', '1/1 → 1/2'], ['50%', '33⅓%', '1/2 → 1/3'], ['33⅓%', '25%', '1/3 → 1/4'], ['25%', '20%', '1/4 → 1/5'], ['20%', '16⅔%', '1/5 → 1/6'], ['12½%', '11¹⁄₉%', '1/8 → 1/9'], ['10%', '9¹⁄₁₁%', '1/10 → 1/11'],
      ],
      eg: ['Petrol goes up by 25%. By how much must you use less, to spend the same?', '1/4 → 1/5. So 20%.'],
    },
    {
      h: 'Profit, loss and discount',
      use: 'Write the line that fits, and then only one number is missing.',
      head: ['Case', 'Result'],
      rows: [
        ['Cost of x things = selling price of y things', 'profit % = (x − y) ÷ y × 100. If y is bigger, it is a loss'],
        ['Same selling price, x% profit on one and x% loss on the other', 'always a loss of x² ÷ 100 %. For 20%: 4%'],
        ['Buy x, get y free', 'discount = y ÷ (x + y). Buy 3 get 1: 25%'],
        ['Shopkeeper gives 900 g for 1 kg', 'profit = 100 ÷ 900 = 11¹⁄₉%'], ['Gives 800 g for 1 kg', '25%'], ['Gives 750 g for 1 kg', '33⅓%'],
        ['Marked up 25%, then 20% off', 'no profit, no loss'], ['x% of y', 'is the same as y% of x. 16% of 25 = 25% of 16 = 4'],
      ],
      eg: ['The cost of 12 pens is the selling price of 10. Profit?', '12 − 10 = 2, and 2 out of 10 is 20%.'],
    },
    {
      h: 'Simple and compound interest',
      use: 'For compound interest, learn the growth of ₹100. Then multiply.',
      head: ['Rate', '₹100 after 2 years', '₹100 after 3 years'],
      rows: [['5%', '110.25', '115.7625'], ['10%', '121', '133.1'], ['20%', '144', '172.8'], ['25%', '156.25', '195.3125'], ['50%', '225', '337.5'], ['100%', '400', '800']],
      eg: ['Compound interest on ₹5,000 at 10% for 2 years?', '21% of 5,000 = 1,050.'],
      pyq: ['2023-A-044'],
    },
    {
      h: 'Interest formulas',
      use: 'P is the money, r is the rate for a year, and t is the years.',
      head: ['What', 'Formula'],
      rows: [
        ['Simple interest', 'P × r × t ÷ 100'], ['Compound − simple, 2 years', 'P × r² ÷ 10,000. For ₹1,000 at 10%: ₹10'], ['Money doubles, simple interest', '100 ÷ r years. At 10%: 10 years'],
        ['Money triples, simple interest', '200 ÷ r years. At 10%: 20 years'], ['Money doubles, compound interest', 'about 72 ÷ r years. At 8%: about 9 years'],
        ['Doubles in n years, compound', '4 times in 2n years, 8 times in 3n years'],
      ],
    },
  ],

  'ratio-average': [
    {
      h: 'Averages you can write down',
      use: 'If numbers go up in equal steps, the average is the middle one, or (first + last) ÷ 2.',
      head: ['Numbers', 'Average', 'Example'],
      rows: [
        ['First n numbers', '(n + 1) ÷ 2', '1 to 20: 10.5'], ['First n odd numbers', 'n', '1 to 19: 10'], ['First n even numbers', 'n + 1', '2 to 20: 11'],
        ['Equal steps', '(first + last) ÷ 2', '12, 17, 22, 27: 19.5'], ['All 2-digit numbers', '(10 + 99) ÷ 2', '54.5'], ['All 3-digit numbers', '(100 + 999) ÷ 2', '549.5'],
      ],
    },
    {
      h: 'Someone joins, leaves or is replaced',
      use: 'You don’t need the totals. Only the change matters.',
      head: ['Case', 'New (or leaving) person'],
      rows: [
        ['Joins, average goes up by x', 'old average + x × (new count)'], ['Joins, average goes down by x', 'old average − x × (new count)'],
        ['Leaves, average goes up by x', 'old average − x × (count left)'], ['Replaced, average goes up by x', 'person who left + x × (count)'],
        ['Every number + 5 (or × 5)', 'the average also becomes + 5 (or × 5)'],
      ],
      eg: ['24 students, average age 15. With the teacher it becomes 16. Teacher’s age?', '15 + 1 × 25 = 40.'],
    },
    {
      h: 'Mixing two things',
      use: 'Write the low one and the high one, with the average in the middle. The gaps crossed over give the ratio.',
      head: ['Rule', 'How'],
      rows: [
        ['Low : high', '(high − mean) : (mean − low)'], ['Groups of equal size', 'just the plain average'], ['The average is nearer to', 'the bigger group'],
        ['Take out x litres and fill with water, n times', 'milk left = first × (1 − x/total)ⁿ'],
        ['Take out 1/10 twice', '81% is left'], ['Take out 1/5 twice', '64% is left'], ['Take out 1/2 three times', '12½% is left'],
      ],
      eg: ['Rice at ₹40 and ₹60 is mixed to sell at ₹45. Ratio?', '(60 − 45) : (45 − 40) = 15 : 5 = 3 : 1.'],
    },
    {
      h: 'Ratio tricks',
      use: 'They save you from writing equations.',
      head: ['Given', 'So'],
      rows: [
        ['a : b = 2 : 3 and b : c = 4 : 5', 'make b the same: 8 : 12 : 15'], ['A/2 = B/3 = C/4', 'A : B : C = 2 : 3 : 4'], ['2A = 3B = 4C', 'A : B : C = 6 : 4 : 3 (divide 12 by each)'],
        ['a : b is 3 : 5', '(a + b) : (b − a) = 8 : 2 = 4 : 1'], ['Same number added to both parts', 'the ratio moves nearer to 1 : 1'],
        ['Total in a ratio 3 : 5', 'the total must be a multiple of 8 (if they are whole things)'],
      ],
      eg: ['Boys and girls are 3 : 5. Can the class have 50 students?', 'No. 50 is not a multiple of 8.'],
    },
    {
      h: 'Ages',
      use: 'The gap between two people never changes. Start from it.',
      head: ['Fact', 'How it helps'],
      rows: [
        ['The gap stays the same', 'A 30 and B 10: the gap is 20 for ever'], ['A is k times B', 'gap = (k − 1) × B, at that time'],
        ['Father twice as old as the son', 'when the son’s age = the gap'], ['n people, after t years', 'the total grows by n × t'],
      ],
      eg: ['Father 40, son 12. When is the father twice as old?', 'The gap is 28, so when the son is 28. In 16 years.'],
      pyq: ['2016-A-051'],
    },
  ],

  speed: [
    {
      h: 'km/h and m/s',
      use: '18 km/h = 5 m/s. All the others are multiples of it.',
      head: ['km/h', 'm/s', 'km/h', 'm/s'],
      rows: [['18', '5', '72', '20'], ['36', '10', '90', '25'], ['54', '15', '108', '30'], ['45', '12.5', '126', '35'], ['60', '16⅔', '144', '40']],
      eg: ['A 200 m train at 72 km/h passes a pole. Time?', '72 km/h is 20 m/s. 200 ÷ 20 = 10 seconds.'],
    },
    {
      h: 'Minutes as part of an hour',
      use: 'If the speed is in km/h, change the minutes to a fraction first.',
      head: ['Minutes', 'Hour', 'Minutes', 'Hour'],
      rows: [['5', '1/12', '24', '2/5'], ['6', '1/10', '30', '1/2'], ['10', '1/6', '36', '3/5'], ['12', '1/5', '40', '2/3'], ['15', '1/4', '45', '3/4'], ['20', '1/3', '48', '4/5']],
      eg: ['How far in 24 minutes at 60 km/h?', '2/5 of 60 = 24 km.'],
      pyq: ['2012-A-024'],
    },
    {
      h: 'Average speed for equal distances',
      use: 'It is 2ab ÷ (a + b), always a little below the plain average. Remember the usual pairs.',
      head: ['Go at', 'Come back at', 'Average'],
      given: 2,
      rows: [['20', '30', '24'], ['30', '60', '40'], ['40', '60', '48'], ['60', '90', '72'], ['50', '75', '60'], ['10', '15', '12'], ['60', '40', '48'], ['80', '120', '96']],
      eg: ['Goes at 60 and comes back at 90 km/h. Average?', '2 × 60 × 90 ÷ 150 = 72. Not 75.'],
    },
    {
      h: 'Speed changes, time changes',
      use: 'Same distance: turn the fraction upside down.',
      head: ['Speed becomes', 'Time becomes', 'Time changes by'],
      rows: [['1/2', '2', '+100%'], ['2/3', '3/2', '+50%'], ['3/4', '4/3', '+33⅓%'], ['4/5', '5/4', '+25%'], ['5/4', '4/5', '−20%'], ['4/3', '3/4', '−25%'], ['3/2', '2/3', '−33⅓%']],
      eg: ['At 3/4 of his speed he is 20 minutes late. Usual time?', 'The time is 1/3 more, and this 1/3 is 20 minutes. So 60 minutes.'],
    },
    {
      h: 'Trains, boats and races',
      use: 'First decide: which distance, and which speed.',
      head: ['Case', 'Distance or speed'],
      rows: [
        ['Train passes a pole or a man', 'its own length'], ['Train passes a bridge or platform', 'its length + the bridge'], ['Two trains pass each other', 'both lengths'],
        ['Towards each other', 'add the speeds'], ['Same direction', 'subtract the speeds'], ['Boat’s own speed', '(downstream + upstream) ÷ 2'], ['Speed of the river', '(downstream − upstream) ÷ 2'],
        ['Meet, then take a and b hours more', 'speeds are √b : √a'], ['A beats B by 20 m in 100 m', 'speeds are 100 : 80 = 5 : 4'],
      ],
      eg: ['Downstream 15 km/h, upstream 9 km/h.', 'Boat 12, river 3.'],
      pyq: ['2015-A-034'],
    },
    {
      h: 'Running round a track',
      use: 'L is the length of the track.',
      head: ['Question', 'Time or number'],
      rows: [
        ['First meeting, opposite directions', 'L ÷ (sum of speeds)'], ['First meeting, same direction', 'L ÷ (gap of speeds)'], ['Together again at the start', 'LCM of their times for one round'],
        ['Different meeting points, opposite directions', 'a + b, for the speed ratio a : b in lowest terms'], ['Different meeting points, same direction', 'a − b'],
      ],
      eg: ['Speeds 3 : 2, in the same direction. At how many points do they meet?', '3 − 2 = 1. Always at the start.'],
      pyq: ['2022-A-015', '2025-A-037', '2016-A-075'],
    },
  ],

  work: [
    {
      h: 'Two people together',
      use: 'The time is ab ÷ (a + b). Remember these pairs, because UPSC wants whole answers.',
      head: ['A alone', 'B alone', 'Together'],
      given: 2,
      rows: [['3', '6', '2'], ['4', '12', '3'], ['5', '20', '4'], ['6', '12', '4'], ['10', '15', '6'], ['12', '24', '8'], ['12', '36', '9'], ['15', '30', '10'], ['20', '30', '12'], ['10', '40', '8'], ['30', '60', '20'], ['24', '40', '15']],
      eg: ['A takes 10 days and B 15 days. Together?', '150 ÷ 25 = 6 days.'],
    },
    {
      h: 'Three people, and pairs',
      use: 'If the pairs are given, add all three pairs. This counts everybody twice.',
      head: ['Given', 'Result'],
      rows: [
        ['A 10, B 15, C 30 days', 'together 5 days'], ['A 6, B 12, C 12 days', 'together 3 days'], ['A 12, B 15, C 20 days', 'together 5 days'],
        ['A + B 12, B + C 15, C + A 20 days', 'all three 10 days'], ['Rate of all three', 'half of (sum of the rates of the three pairs)'],
      ],
    },
    {
      h: 'Faster worker, fewer days',
      use: 'Same work: the days are the efficiency turned upside down.',
      head: ['Works', 'Days needed'],
      rows: [
        ['twice as fast', '1/2 of the days'], ['3 times as fast', '1/3 of the days'], ['25% faster', '4/5 of the days, so 20% fewer'], ['50% faster', '2/3 of the days, so 33⅓% fewer'], ['20% slower', '5/4 of the days, so 25% more'],
        ['Half of the men leave', 'twice the days for the rest of the work'],
      ],
      eg: ['A takes 20 days. B is 25% faster. B’s days?', '4/5 of 20 = 16.'],
      pyq: ['2013-A-065'],
    },
    {
      h: 'Men, days and hours',
      use: 'Write both sides, and only one number is missing.',
      head: ['Rule', 'How'],
      rows: [
        ['Same work', 'men × days × hours is the same on both sides'], ['Different work', '(men × days × hours) ÷ work is the same on both sides'],
        ['Money is shared', 'like the work done, not like the days'], ['Food for n men', 'men × days is the same. More men come, fewer days'],
        ['x cats kill x rats in x minutes', '1 cat kills 1 rat in x minutes, not in 1'],
      ],
      eg: ['12 men build a wall in 10 days. How many days for 15 men?', '120 ÷ 15 = 8.'],
    },
    {
      h: 'Pipes with a leak',
      use: 'Filling a and emptying b hours: ab ÷ (b − a).',
      head: ['Fills in', 'Leak empties in', 'Full after'],
      given: 2,
      rows: [['4', '12', '6'], ['6', '12', '12'], ['10', '15', '30'], ['8', '24', '12'], ['5', '20', '20⁄3'], ['3', '6', '6']],
      eg: ['A pipe fills in 6 hours. With a leak it takes 8. The leak alone empties it in?', '6 × 8 ÷ 2 = 24 hours.'],
    },
  ],

  geometry: [
    {
      h: 'Right-angled triangles in whole numbers',
      use: 'You see two sides, and you know the third. Multiples work too: 3-4-5 gives 6-8-10 and 30-40-50.',
      head: ['Sides', 'Multiples you will meet'],
      rows: [['3, 4, 5', '6, 8, 10 · 9, 12, 15 · 12, 16, 20 · 15, 20, 25'], ['5, 12, 13', '10, 24, 26 · 15, 36, 39'], ['8, 15, 17', '16, 30, 34'], ['7, 24, 25', '14, 48, 50'], ['20, 21, 29', ''], ['9, 40, 41', ''], ['1, 1, √2', '10, 10, 14.14 (diagonal of a square)']],
      eg: ['A 25 m ladder stands 7 m from the wall. How high does it reach?', '7-24-25. So 24 m.'],
    },
    {
      h: 'Volume and surface',
      use: 'l is the length, b the breadth, h the height, r the radius, and a the side.',
      head: ['Solid', 'Volume', 'Whole surface'],
      rows: [['Cube', 'a³', '6a²'], ['Box', 'l × b × h', '2(lb + bh + hl)'], ['Cylinder', 'πr²h', '2πr(r + h)'], ['Cone', '⅓πr²h', 'πr(l + r), l is the slant side'], ['Ball', '⁴⁄₃πr³', '4πr²'], ['Half ball', '⅔πr³', '3πr²']],
      eg: ['A cone and a cylinder have the same base and height. How many cones fill the cylinder?', '3.'],
    },
    {
      h: 'Longest line inside',
      use: 'It is used for “the longest rod that fits into a room”.',
      head: ['In a', 'Longest line'],
      rows: [['Square of side a', 'a√2'], ['Cube of side a', 'a√3'], ['Rectangle', '√(l² + b²)'], ['Box', '√(l² + b² + h²). For 12, 4, 3: √169 = 13'], ['Equilateral triangle: height', 'a√3 ÷ 2'], ['Equilateral triangle: area', 'a²√3 ÷ 4']],
    },
    {
      h: 'If the sides change',
      use: 'Area goes with the square, and volume with the cube.',
      head: ['All sides', 'Area', 'Volume'],
      rows: [['× 2', '× 4', '× 8'], ['× 3', '× 9', '× 27'], ['half', '1/4', '1/8'], ['+10%', '+21%', '+33.1%'], ['+20%', '+44%', '+72.8%'], ['+50%', '+125%', '+237.5%'], ['−10%', '−19%', '−27.1%']],
      eg: ['The side of a cube is doubled. Its weight?', '8 times.'],
      pyq: ['2020-A-038'],
    },
    {
      h: 'Regular shapes',
      use: 'All angles inside add up to (n − 2) × 180°. The outer angles always add up to 360°.',
      head: ['Sides', 'Each angle', 'Diagonals'],
      rows: [['3', '60°', '0'], ['4', '90°', '2'], ['5', '108°', '5'], ['6', '120°', '9'], ['8', '135°', '20'], ['10', '144°', '35'], ['12', '150°', '54'], ['n', '180° − 360° ÷ n', 'n(n − 3) ÷ 2']],
      eg: ['Each angle is 150°. How many sides?', 'The outer angle is 30°. 360 ÷ 30 = 12.'],
    },
    {
      h: 'Circles with π = 22/7',
      use: 'If the radius is a multiple of 7, or half of 7, the answer is in this table.',
      head: ['Radius', 'Round the edge', 'Area'],
      rows: [['3.5', '22', '38.5'], ['7', '44', '154'], ['14', '88', '616'], ['21', '132', '1,386'], ['28', '176', '2,464'], ['35', '220', '3,850']],
      eg: ['How many turns does a wheel of radius 35 cm make in 1.1 km?', 'One turn is 220 cm. 1,10,000 ÷ 220 = 500.'],
    },
    {
      h: 'Units',
      use: 'Many easy marks are lost here. Areas change with the square, and volumes with the cube.',
      head: ['Unit', 'Is'],
      rows: [
        ['1 m²', '10,000 cm²'], ['1 km²', '10,00,000 m² = 100 hectares'], ['1 hectare', '10,000 m², about 2.47 acres'], ['1 m³', '1,000 litres'], ['1 quintal', '100 kg'], ['1 tonne', '1,000 kg'],
        ['1 inch', '2.54 cm'], ['1 foot', '12 inches = 30.48 cm'], ['1 mile', 'about 1.61 km'], ['1 dozen, 1 gross', '12, and 144'], ['1 cm of rain on 1 hectare', '100 m³ of water'],
      ],
    },
  ],

  data: [
    {
      h: 'Pie chart: degrees and percentages',
      use: '1% is 3.6°. Know the round ones.',
      head: ['Degrees', 'Percentage', 'Part'],
      rows: [['18°', '5%', '1/20'], ['36°', '10%', '1/10'], ['45°', '12½%', '1/8'], ['54°', '15%', '3/20'], ['60°', '16⅔%', '1/6'], ['72°', '20%', '1/5'], ['90°', '25%', '1/4'], ['108°', '30%', '3/10'], ['120°', '33⅓%', '1/3'], ['144°', '40%', '2/5'], ['180°', '50%', '1/2'], ['216°', '60%', '3/5']],
      eg: ['A 72° part is ₹24,000. The total?', '72° is 1/5. So ₹1,20,000.'],
    },
    {
      h: 'What growth means',
      use: 'It stops the most common mistake with percentages.',
      head: ['Words', 'New value'],
      rows: [['increases by 100%', '2 times'], ['increases by 200%', '3 times'], ['increases to 200%', '2 times'], ['becomes 5 times', 'increase of 400%'], ['falls by 50%', 'half'], ['20% to 25%', '5 percentage points, but a growth of 25%']],
    },
    {
      h: 'Comparing fractions fast',
      use: 'You don’t need the decimals.',
      head: ['See', 'Do'],
      rows: [
        ['Same top', 'the bigger bottom is the smaller fraction: 3/7 is more than 3/8'],
        ['Same gap between top and bottom (below 1)', 'the bigger numbers win: 7/8 is more than 5/6'],
        ['Anything else', 'multiply crosswise: 5/9 and 4/7 → 35 and 36, so 4/7 is bigger'],
        ['10% and 1%', 'move the point. 17% of 640 = 64 + 32 + 12.8 = 108.8'],
      ],
    },
    {
      h: 'What a table can’t tell',
      use: 'For “which can be concluded” questions, cross these out first.',
      head: ['Given', 'You still don’t know'],
      rows: [['Only percentages of two groups', 'which has the bigger number (you need the totals)'], ['Only averages of two groups', 'the average of both together (you need the sizes)'], ['Only growth rates', 'which one is bigger in size'], ['Two things rise together', 'that one causes the other']],
      pyq: ['2011-A-014', '2015-A-059'],
    },
  ],

  'data-sufficiency': [
    {
      h: 'Numbers to try first',
      use: 'Most wrong “sufficient” answers come from trying only 2, 3 and 4.',
      head: ['Try', 'It breaks'],
      rows: [['0', '“x² is more than 0”'], ['1', '“x² is more than x”, “x is prime”'], ['1/2', '“the square is bigger”: 1/4 is less than 1/2'], ['−2', '“x² = 4, so x = 2”'], ['2', '“primes are odd”'], ['equal numbers', '“all three are different”']],
    },
    {
      h: 'It looks enough, but it is not',
      use: 'When you see these, there are two answers or more.',
      head: ['Given', 'Why it is not enough'],
      rows: [
        ['x² = 25', 'x = 5 or x = −5'], ['Only a ratio', 'you have no real number'], ['x × y is more than 0', 'both plus, or both minus'],
        ['2x + 3y = 12 and 4x + 6y = 24', 'it is the same line twice'], ['A percentage without the total', 'no real number'], ['P is taller than Q, P is taller than R', 'Q and R are not compared'],
        ['Two sides of a triangle', 'the third can be anything between their gap and their sum'],
      ],
    },
    {
      h: 'It looks too little, but it is enough',
      use: 'These are the opposite trap.',
      head: ['Given', 'Why it is enough'],
      rows: [
        ['A ratio and one real number', 'one part gives all the others'], ['Question: x + y = ? Given: 3x + 3y = 21', 'divide by 3. You don’t need x and y'],
        ['Question: is n odd? Given: n + 1 is even', '“yes” is a full answer. You don’t need n'], ['Question: is x more than 5? Given: x = 3', '“no” is also a full answer'],
        ['One equation, whole numbers only', 'maybe only one pair fits: 5x + 7y = 12 gives only (1, 1), if both are at least 1'], ['Two primes that add up to an odd number', 'one of them is 2'],
      ],
      pyq: ['2024-A-067', '2023-A-059', '2026-A-005'],
    },
    {
      h: 'What each thing needs',
      use: 'Count what you have against this list.',
      head: ['To find', 'You need'],
      rows: [['2 unknowns', '2 different equations'], ['3 unknowns', '3 different equations'], ['Area of a rectangle', 'both sides, or one side and the diagonal'], ['Area of a square', 'any one: side, diagonal or perimeter'], ['Circle', 'any one: radius, area or round the edge'], ['Average', 'only the total and the count'], ['Profit %', 'only the ratio of cost and selling price']],
    },
  ],

  statements: [
    {
      h: 'Two statements joined',
      use: 'A, B and C are groups, and B is in both statements. Learn these eight, and you need few drawings.',
      head: ['First', 'Second', 'You can say'],
      given: 2,
      rows: [
        ['All A are B', 'All B are C', 'All A are C'], ['All A are B', 'No B is C', 'No A is C'], ['Some A are B', 'All B are C', 'Some A are C'], ['Some A are B', 'No B is C', 'Some A are not C'],
        ['All A are B', 'Some B are C', 'nothing about A and C'], ['Some A are B', 'Some B are C', 'nothing'], ['No A is B', 'No B is C', 'nothing'], ['All A are B', 'All C are B', 'nothing'],
      ],
      eg: ['All pens are tools. Some tools are red. Are some pens red?', 'All, then some: nothing. So it does not follow.'],
    },
    {
      h: 'Turn a statement round',
      use: 'It is used in almost every conclusion question.',
      head: ['Statement', 'Turned round', 'Its opposite'],
      rows: [
        ['All A are B', 'Some B are A', 'Some A are not B'], ['No A is B', 'No B is A', 'Some A are B'], ['Some A are B', 'Some B are A', 'No A is B'], ['Some A are not B', 'can’t be turned round', 'All A are B'],
      ],
    },
    {
      h: 'Hidden “if … then”',
      use: 'P and Q are two facts. Change the sentence to an arrow first. The only other safe arrow is “not Q → not P”.',
      head: ['Sentence', 'Arrow'],
      rows: [
        ['If P, then Q', 'P → Q'], ['Only if Q, P', 'P → Q'], ['Only Q can be P', 'P → Q'], ['None but Q are P', 'P → Q'], ['P unless Q', 'not Q → P'], ['Q is needed for P', 'P → Q'], ['P is enough for Q', 'P → Q'], ['No P without Q', 'P → Q'],
      ],
      eg: ['“I watch TV only if I am bored.”', 'TV → bored. So not bored → no TV.'],
      pyq: ['2012-A-039', '2012-A-018', '2012-A-064'],
    },
    {
      h: 'What is the opposite?',
      use: 'The opposite of “all” is not “none”.',
      head: ['Said', 'Opposite'],
      rows: [['All', 'at least one is not'], ['None', 'at least one is'], ['P and Q', 'not P, or not Q'], ['P or Q', 'neither P nor Q'], ['If P, then Q', 'P happens, and Q does not'], ['x is more than y', 'x is less than y, or equal'], ['At least 5', 'at most 4']],
      pyq: ['2016-A-010', '2011-A-010'],
    },
    {
      h: 'Inequality chains',
      use: 'A chain works only if all signs point the same way.',
      head: ['Chain', 'Result'],
      rows: [['A > B > C', 'A > C'], ['A ≥ B > C', 'A > C (one strict sign is enough)'], ['A ≥ B ≥ C', 'A ≥ C'], ['A > B < C', 'nothing about A and C'], ['A ≥ B and B ≥ A', 'A = B']],
      pyq: ['2016-A-032', '2012-A-017'],
    },
  ],

  puzzles: [
    {
      h: 'Places in a row',
      use: 'L is the place from the left, and R the place from the right.',
      head: ['You want', 'Formula'],
      rows: [
        ['Total in the row', 'L + R − 1, for the same person'], ['Place from the other end', 'total − place + 1'], ['People between two (both from the left)', 'gap of the places − 1'],
        ['A from the left, B from the right, not crossing', 'between = total − (L + R)'], ['A from the left, B from the right, crossing', 'between = L + R − total − 2'],
        ['Middle place of n (n odd)', '(n + 1) ÷ 2'],
      ],
      eg: ['Ravi is 12th from the left and 19th from the right. Total?', '12 + 19 − 1 = 30.'],
      pyq: ['2014-A-067', '2011-A-063', '2013-A-034'],
    },
    {
      h: 'Round a table',
      use: 'Fix one person first. Then nothing turns any more.',
      head: ['Fact', 'Remember'],
      rows: [
        ['All look to the centre', 'left is clockwise, right is anticlockwise'], ['All look outside', 'the other way round'], ['n seats, n even', 'the opposite seat is n ÷ 2 places away'],
        ['8 seats', 'opposite: 1–5, 2–6, 3–7, 4–8'], ['6 seats', 'opposite: 1–4, 2–5, 3–6'],
      ],
    },
    {
      h: 'Matches in a tournament',
      use: 'Each match throws out one team. That is the whole trick.',
      head: ['Kind', 'Matches', 'Example'],
      rows: [['Knock-out, n teams', 'n − 1', '64 teams: 63'], ['Everyone plays everyone once', 'n(n − 1) ÷ 2', '8 teams: 28'], ['Everyone plays everyone twice', 'n(n − 1)', '8 teams: 56']],
    },
    {
      h: 'Weighing, cutting and posts',
      use: 'Small facts that turn a puzzle into one line.',
      head: ['Puzzle', 'Answer'],
      rows: [
        ['One bad ball (lighter), two-pan balance', '3 balls: 1 weighing, 9 balls: 2, 27 balls: 3'], ['Rope cut n times', 'n + 1 pieces'], ['Chocolate of m × n squares', 'm × n − 1 breaks'],
        ['Posts along a road, both ends', 'gaps + 1'], ['Posts round a field', 'the same as the gaps'], ['Floors: from 1 to n', 'n − 1 stairs'], ['Pages: one leaf', '2 pages, and their numbers add up to an odd number'],
      ],
      eg: ['Posts every 10 m on a 100 m road. How many?', '10 gaps, so 11 posts.'],
      pyq: ['2026-A-051'],
    },
    {
      h: 'To be sure of a match',
      use: 'Think of the worst luck, and add 1.',
      head: ['To be sure of', 'Take'],
      rows: [['2 socks of one colour, k colours', 'k + 1'], ['2 people with the same birth month', '13 people'], ['2 people with the same birth weekday', '8 people'], ['3 of one colour, k colours', '2k + 1']],
    },
  ],

  coding: [
    {
      h: 'Letters and their numbers',
      use: 'You should know them like a phone number. The two numbers of a letter always add up to 27.',
      head: ['Letter', 'From A', 'From Z', 'Letter', 'From A', 'From Z'],
      rows: Array.from({ length: 13 }, (_, i) => [String.fromCharCode(65 + i), String(i + 1), String(26 - i), String.fromCharCode(78 + i), String(i + 14), String(13 - i)]),
      eg: ['Which letter is 9th from the end?', '27 − 9 = 18, so R.'],
    },
    {
      h: 'Words to remember the places',
      use: 'Start from the nearest letter of E J O T Y. From D on, you need two steps at most.',
      head: ['Word', 'Places'],
      rows: [['E J O T Y', '5, 10, 15, 20, 25'], ['C F I L O R U X', '3, 6, 9, 12, 15, 18, 21, 24'], ['D H L P T X', '4, 8, 12, 16, 20, 24'], ['A E I O U', '1, 5, 9, 15, 21'], ['Middle of the alphabet', 'M | N (13 and 14)']],
      eg: ['What is the place of S?', 'T is 20. So S is 19.'],
    },
    {
      h: 'The usual codes',
      use: 'Test them in this order, from the simplest to the hardest.',
      head: ['Test', 'Example with CAT'],
      rows: [['Same step for all (+1)', 'DBU'], ['Growing steps (+1, +2, +3)', 'DCW'], ['Opposite letters', 'XZG'], ['Written backwards', 'TAC'], ['Sum of the places', '3 + 1 + 20 = 24'], ['Places from Z', '24 + 26 + 7 = 57']],
    },
  ],

  series: [
    {
      h: 'Cubes from 1 to 15',
      use: 'Fast growing numbers are often cubes, or one more or less than a cube.',
      head: ['Number', 'Cube', 'Number', 'Cube', 'Number', 'Cube'],
      rows: [['1', '1', '6', '216', '11', '1,331'], ['2', '8', '7', '343', '12', '1,728'], ['3', '27', '8', '512', '13', '2,197'], ['4', '64', '9', '729', '14', '2,744'], ['5', '125', '10', '1,000', '15', '3,375']],
      pyq: ['2013-A-048'],
    },
    {
      h: 'Series you should know on sight',
      use: 'You see the first three or four numbers, and you know the rule.',
      head: ['Series', 'Rule'],
      rows: [
        ['1, 3, 6, 10, 15, 21, 28', 'add 2, 3, 4 …: n(n + 1) ÷ 2'], ['2, 6, 12, 20, 30, 42', 'n × (n + 1)'], ['0, 3, 8, 15, 24, 35', 'n² − 1'], ['2, 5, 10, 17, 26, 37', 'n² + 1'],
        ['0, 7, 26, 63, 124', 'n³ − 1'], ['2, 9, 28, 65, 126', 'n³ + 1'], ['0, 6, 24, 60, 120', 'n³ − n'], ['2, 10, 30, 68, 130', 'n³ + n'], ['1, 5, 14, 30, 55', 'add the squares 4, 9, 16, 25'],
        ['1, 1, 2, 3, 5, 8, 13, 21', 'the last two added'], ['1, 3, 7, 15, 31, 63', '2ⁿ − 1, or × 2 + 1'], ['1, 2, 6, 24, 120', '× 2, × 3, × 4, × 5'], ['1, 4, 13, 40, 121', '× 3 + 1'],
        ['2, 3, 5, 7, 11, 13', 'primes'], ['4, 6, 8, 9, 10, 12, 14', 'not primes'], ['2, 3, 5, 9, 17, 33', 'add 1, 2, 4, 8, 16'],
      ],
      eg: ['0, 6, 24, 60, 120, ?', 'n³ − n, and next is 6³ − 6 = 210.'],
    },
    {
      h: 'Letters that stand for words',
      use: 'If the gaps make no sense, try these.',
      head: ['Series', 'Stands for'],
      rows: [['J F M A M J J A S O N D', 'months'], ['S M T W T F S', 'days, from Sunday'], ['O T T F F S S E N T', 'one, two, three … ten'], ['V I B G Y O R', 'colours of the rainbow'], ['A E I O U', 'vowels'], ['B C D F G H', 'letters without vowels'], ['B C E G K M Q S', 'places are primes: 2, 3, 5, 7, 11, 13, 17, 19']],
    },
    {
      h: 'nth term and sums',
      use: 'For equal steps (d) from the first number (a).',
      head: ['You want', 'Formula', 'Example: 3, 7, 11 …'],
      rows: [['nth number', 'a + (n − 1)d', '10th: 39'], ['How many numbers', '(last − first) ÷ d + 1', '3 to 39: 10'], ['Sum', 'count × (first + last) ÷ 2', '10 numbers: 210'], ['1 + 2 + 4 + 8 + … (n numbers)', '2ⁿ − 1', '10 numbers: 1,023']],
    },
  ],

  'relations-directions': [
    {
      h: 'Who is that?',
      use: 'Change the long words to one word, from the inside out.',
      head: ['Words', 'Means'],
      rows: [
        ['Mother’s or father’s brother', 'uncle'], ['Mother’s or father’s sister', 'aunt'], ['Father’s or mother’s father', 'grandfather'], ['Uncle’s or aunt’s child', 'cousin'], ['Brother’s or sister’s son', 'nephew'],
        ['Brother’s or sister’s daughter', 'niece'], ['Son’s wife', 'daughter-in-law'], ['Daughter’s husband', 'son-in-law'], ['Husband’s or wife’s brother', 'brother-in-law'], ['Sister’s husband', 'also brother-in-law'],
        ['The only son of my father (a man speaks)', 'himself'], ['The only daughter of my mother (a woman speaks)', 'herself'], ['My father’s wife', 'my mother (if nothing else is said)'], ['The only child of my grandfather', 'my father or my mother'],
      ],
      eg: ['“He is the son of the only son of my father,” says a man. Who is he?', 'The only son of my father is the speaker. So it is his son.'],
    },
    {
      h: 'Turning',
      use: 'Write the four directions as a cross, and turn your pen.',
      head: ['You face', 'Left', 'Right', 'Behind'],
      rows: [['North', 'West', 'East', 'South'], ['East', 'North', 'South', 'West'], ['South', 'East', 'West', 'North'], ['West', 'South', 'North', 'East']],
      eg: ['Face South, turn left, then right.', 'East, then South again.'],
    },
    {
      h: 'Turning by degrees',
      use: 'One step in N, NE, E, SE, S, SW, W, NW is 45°. Clockwise is to the right.',
      head: ['Turn', 'Same as'],
      rows: [['90° clockwise', 'right'], ['180°', 'behind you'], ['270° clockwise', 'left (90° anticlockwise)'], ['225° clockwise', '135° anticlockwise'], ['135° clockwise', '3 steps: North → South-East'], ['360°', 'no change']],
      pyq: ['2024-A-057'],
    },
    {
      h: 'Sun and shadow',
      use: 'The shadow is always on the side away from the sun.',
      head: ['Time', 'Sun', 'Shadow falls to the'],
      rows: [['Morning', 'East', 'West'], ['Evening', 'West', 'East']],
      eg: ['In the morning, A’s shadow falls exactly to his left. Which way does he look?', 'The shadow is in the West. If West is left, he looks North.'],
    },
    {
      h: 'Distances without sums',
      use: 'First find the two straight distances. Then use the third side.',
      head: ['Straight distances', 'Shortest way'],
      rows: [['3 and 4', '5'], ['6 and 8', '10'], ['9 and 12', '15'], ['12 and 16', '20'], ['5 and 12', '13'], ['8 and 15', '17'], ['7 and 24', '25'], ['20 and 21', '29'], ['5 and 5', '5√2, about 7.1'], ['10 and 10', '10√2, about 14.1']],
    },
  ],

  'clocks-calendars': [
    {
      h: 'The formulas for clocks',
      use: 'H is the hour, and M the minutes.',
      head: ['You want', 'Formula'],
      rows: [
        ['Angle between the hands', '30 × H − 5.5 × M (without the minus sign). If it is above 180°, take it from 360°'], ['Hour hand', 'moves 30° an hour, 0.5° a minute'], ['Minute hand', 'moves 6° a minute'],
        ['Minute hand gains', '5.5° a minute'], ['Hands together after H o’clock', '60 × H ÷ 11 minutes'], ['Time in a mirror', '11:60 minus the time. 4:20 looks like 7:40. For 11 and 12 o’clock, use 23:60'],
      ],
      eg: ['Angle at 4:25?', '30 × 4 − 5.5 × 25 = 120 − 137.5. So 17.5°.'],
      pyq: ['2024-A-040', '2021-A-057', '2014-A-012'],
    },
    {
      h: 'Angles you should know',
      use: 'At half past, the hour hand is halfway to the next hour. This is where people slip.',
      head: ['Time', 'Angle', 'Time', 'Angle'],
      rows: [['3:00', '90°', '12:30', '165°'], ['4:00', '120°', '1:30', '135°'], ['5:00', '150°', '2:30', '105°'], ['6:00', '180°', '3:30', '75°'], ['9:00', '90°', '6:30', '15°'], ['10:00', '60°', '9:30', '105°']],
    },
    {
      h: 'How often in a day',
      use: 'These are not 24 or 48. This is the trap.',
      head: ['The hands are', 'In 12 hours', 'In 24 hours'],
      rows: [['together (0°)', '11 times', '22 times'], ['opposite (180°)', '11 times', '22 times'], ['in one line (0° or 180°)', '22 times', '44 times'], ['at a right angle (90°)', '22 times', '44 times']],
      eg: ['How often do the hands meet between 10 a.m. and 2 p.m.?', 'After 10:54, at 12:00, and after 1:05. So 3 times. There is none between 11 and 12.'],
      pyq: ['2024-A-037'],
    },
    {
      h: 'When the hands meet',
      use: 'They meet every 65⁵⁄₁₁ minutes. Between 11 and 1 they meet only at 12:00.',
      head: ['After', 'Time', 'After', 'Time'],
      rows: [['12', '12:00', '6', '6:32⁸⁄₁₁'], ['1', '1:05⁵⁄₁₁', '7', '7:38²⁄₁₁'], ['2', '2:10¹⁰⁄₁₁', '8', '8:43⁷⁄₁₁'], ['3', '3:16⁴⁄₁₁', '9', '9:49¹⁄₁₁'], ['4', '4:21⁹⁄₁₁', '10', '10:54⁶⁄₁₁'], ['5', '5:27³⁄₁₁', '11', 'none']],
    },
    {
      h: 'Bells and wrong clocks',
      use: 'Count the gaps between the strikes, and not the strikes.',
      head: ['Fact', 'Remember'],
      rows: [
        ['n strikes', 'n − 1 gaps'], ['6 strikes in 30 seconds', '5 gaps of 6 s, so 12 strikes take 66 s'], ['Strikes in 12 hours, one for each hour', '78'], ['Strikes in 24 hours', '156'],
        ['12-hour clock is right again', 'when it has gained or lost 12 hours = 720 minutes'], ['Gains 5 minutes a day', 'right again after 720 ÷ 5 = 144 days'],
      ],
      pyq: ['2017-A-031', '2019-A-049', '2017-A-033'],
    },
    {
      h: 'Dates that fall on the same day, every year',
      use: 'Find the weekday of one of them, and you are close to every date in the year.',
      head: ['Month', 'Same weekday'],
      rows: [['Even months', '4/4, 6/6, 8/8, 10/10, 12/12'], ['Odd months', '9/5 and 5/9, 11/7 and 7/11 (date/month, both ways)'], ['March', '7 March, and the last day of February'], ['January', '3 January. In a leap year, 4 January']],
      eg: ['4 April is a Sunday. What day is 15 August?', '8/8 is also a Sunday. So 15 August is a Sunday too.'],
      pyq: ['2021-A-048'],
    },
    {
      h: 'Months that start on the same day',
      use: 'They have the same dates on the same weekdays, too.',
      head: ['Year', 'Months'],
      rows: [['Normal year', 'January = October · February = March = November · April = July · September = December'], ['Leap year', 'January = April = July · February = August · March = November · September = December']],
      pyq: ['2019-A-012'],
    },
    {
      h: 'When does the calendar come again?',
      use: 'Divide the year by 4, and look at the remainder. (It changes only when a year like 2100 lies between.)',
      head: ['Remainder', 'Same calendar after', 'Example'],
      rows: [['0 (leap year)', '28 years', '2028 → 2056'], ['1', '6 years', '2025 → 2031'], ['2', '11 years', '2026 → 2037'], ['3', '11 years', '2027 → 2038']],
      pyq: ['2024-A-038', '2019-A-059'],
    },
    {
      h: 'Odd days for many years',
      use: 'Odd days are the days left after full weeks.',
      head: ['Time', 'Odd days'],
      rows: [['100 years', '5'], ['200 years', '3'], ['300 years', '1'], ['400 years', '0'], ['Normal year', '1, so 1 January and 31 December are the same weekday'], ['Leap year', '2'], ['Not leap years', '1700, 1800, 1900, 2100. But 1600 and 2000 are']],
    },
    {
      h: 'Weekdays to start from',
      use: 'From a known day you need fewer steps.',
      head: ['Date', 'Weekday'],
      rows: [['15 August 1947', 'Friday'], ['26 January 1950', 'Thursday'], ['1 January 2000', 'Saturday'], ['1 January 2026', 'Thursday'], ['1 January 2027', 'Friday'], ['1 January 2028', 'Saturday']],
    },
    {
      h: 'Five times in a month',
      use: 'A month is 4 full weeks and a few days. Only these few days come 5 times.',
      head: ['Month', 'Days that come 5 times'],
      rows: [['31 days', 'the weekdays of the 1st, 2nd and 3rd'], ['30 days', 'the weekdays of the 1st and 2nd'], ['29 days', 'the weekday of the 1st'], ['28 days', 'none. Each comes 4 times']],
      pyq: ['2019-A-012', '2017-A-011'],
    },
  ],

  'non-verbal': [
    {
      h: 'Painted cube: ready numbers',
      use: 'A painted cube is cut so that each edge has n parts. Read the row.',
      head: ['n', 'All', '3 faces', '2 faces', '1 face', 'None'],
      rows: [['2', '8', '8', '0', '0', '0'], ['3', '27', '8', '12', '6', '1'], ['4', '64', '8', '24', '24', '8'], ['5', '125', '8', '36', '54', '27'], ['6', '216', '8', '48', '96', '64'], ['10', '1,000', '8', '96', '384', '512']],
      eg: ['125 small cubes: how many have no paint?', '125 is 5³. So 3³ = 27.'],
      pyq: ['2023-A-018', '2018-A-035', '2017-A-058', '2016-A-059'],
    },
    {
      h: 'Painted box l × b × h',
      use: 'If it is not a cube, take 2 away from each side.',
      head: ['Small cubes with', 'How many'],
      rows: [['3 faces', '8'], ['2 faces', '4 × (l − 2 + b − 2 + h − 2)'], ['1 face', '2 × [(l − 2)(b − 2) + (b − 2)(h − 2) + (h − 2)(l − 2)]'], ['no face', '(l − 2)(b − 2)(h − 2)']],
      eg: ['A 5 × 4 × 3 box: how many have no paint?', '3 × 2 × 1 = 6.'],
      pyq: ['2023-A-079'],
    },
    {
      h: 'Cuts and pieces',
      use: 'The pieces stay in place (not piled up), and all cuts are straight through. Share the cuts as equally as you can among the three directions.',
      head: ['Cuts', 'Most pieces', 'How'],
      rows: [['3', '8', '2 × 2 × 2'], ['4', '12', '3 × 2 × 2'], ['5', '18', '3 × 3 × 2'], ['6', '27', '3 × 3 × 3'], ['7', '36', '4 × 3 × 3'], ['8', '48', '4 × 4 × 3'], ['9', '64', '4 × 4 × 4'], ['12', '125', '5 × 5 × 5']],
      eg: ['Fewest cuts for 60 equal pieces?', '60 = 5 × 4 × 3. So 4 + 3 + 2 = 9 cuts.'],
      pyq: ['2025-A-015', '2024-A-005'],
    },
    {
      h: 'Cube and dice',
      use: 'For “which face is opposite”, use the neighbours: a face you see next to A can’t be opposite A.',
      head: ['Fact', 'Remember'],
      rows: [
        ['A cube has', '6 faces, 12 edges, 8 corners'], ['Usual dice: opposite faces', 'add up to 7: 1–6, 2–5, 3–4'], ['Each face has', '4 neighbours and 1 opposite'], ['In an open cube, a strip of 3 squares', 'the first and the third are opposite'],
        ['All cubes in a 2 × 2 × 2 block', '9 (1³ + 2³)'], ['All cubes in a 3 × 3 × 3 block', '36'], ['All cubes in a 4 × 4 × 4 block', '100'],
      ],
      pyq: ['2012-A-047', '2012-A-049', '2013-A-051'],
    },
    {
      h: 'Capital letters in a mirror',
      use: 'Learn the letters that stay the same. All the others change.',
      head: ['They look the same', 'Letters'],
      rows: [['in a mirror beside them', 'A H I M O T U V W X Y'], ['in water below them', 'B C D E H I K O X'], ['in both', 'H I O X'], ['turned upside down (180°)', 'H I N O S X Z'], ['digits in a mirror beside them', '0 8'], ['digits turned upside down', '0 8, and 6 ↔ 9']],
    },
  ],
}
