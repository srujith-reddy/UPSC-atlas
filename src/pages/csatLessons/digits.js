// Lesson: digits and forming numbers. Format: see ./index.js.

export default {
  title: 'Digits and forming numbers',
  intro: 'These questions play with the digits of a number: reverse it, add numbers written with letters, count how many times a digit is used. They look like puzzles, but a few simple ideas solve almost all of them.',

  basics: [
    {
      h: 'Place value: what a digit is worth',
      text: [
        'A digit is worth more or less depending on where it sits. In 347, the 3 is worth 300, the 4 is worth 40 and the 7 is worth 7.',
        'So 347 = 3 × 100 + 4 × 10 + 7. Writing a number like this is the key to most questions here.',
        'With letters: a two-digit number with digits a and b is 10a + b. A three-digit number ABC is 100A + 10B + C.',
      ],
      check: { q: 'Write 5 0 8 using place value.', a: '508 = 5 × 100 + 0 × 10 + 8 = 500 + 0 + 8.' },
    },
    {
      h: 'Reversing a two-digit number',
      text: [
        'Take 72. Reversed, it is 27. In letters: the number is 10a + b and the reverse is 10b + a.',
        'Subtract them: (10a + b) − (10b + a) = 9a − 9b = 9 × (a − b). So the difference is always 9 times the difference of the digits. 72 − 27 = 45 = 9 × (7 − 2). ✓',
        'Add them: (10a + b) + (10b + a) = 11 × (a + b). So the sum is always 11 times the sum of the digits. 72 + 27 = 99 = 11 × 9. ✓',
      ],
      check: { q: 'A number minus its reverse is 63. What is the difference of its digits?', a: '9 × (a − b) = 63, so a − b = 7. The numbers could be 81, 92 (and 70, if a reverse like 07 is allowed).' },
    },
    {
      h: 'How many digits does it take to write numbers?',
      text: [
        '1 to 9: nine numbers, 1 digit each = 9 digits.',
        '10 to 99: ninety numbers, 2 digits each = 180 digits.',
        '100 to 999: nine hundred numbers, 3 digits each = 2,700 digits.',
        'So writing 1 to 99 uses 9 + 180 = 189 digits, and writing 1 to 999 uses 189 + 2,700 = 2,889 digits. Remember these two numbers.',
      ],
      check: { q: 'How many digits to number the pages of a 50-page book?', a: '1–9: 9 digits. 10–50: 41 pages × 2 = 82 digits. Total 91.' },
    },
    {
      h: 'Adding in columns, with carries',
      text: [
        'When you add, each column can “carry” at most 1 to the next column when two numbers are added (two digits add to at most 9 + 9 = 18).',
        'Example: 58 + 67. Units: 8 + 7 = 15, write 5, carry 1. Tens: 5 + 6 + 1 = 12. Answer 125.',
        'Letter sums use this backwards: if AB + CD gives a three-digit number, its first digit must be 1, because two two-digit numbers add to at most 99 + 99 = 198.',
      ],
      check: { q: 'In AB + CD = 1EF, what must the first digit of the answer be?', a: '1. The largest possible sum is 99 + 99 = 198, so it starts with 1.' },
    },
  ],

  spot: {
    routine: [
      'Read the last line: are they asking for a digit, a count of numbers, or a count of digits?',
      'If letters stand for digits (ABC, PQ, ⊗), write the number in place value or add it column by column.',
      'If the question says “reverse”, use 9 × (a − b) for the difference and 11 × (a + b) for the sum.',
      'If the options are small numbers, trying each option is often the fastest way.',
    ],
    cues: [
      ['“reverse the digits”, “interchanging the digits”', 'Reverse formulas: 9 × (a − b), 11 × (a + b)', 'reverse'],
      ['Letters or symbols stand for digits: ABC + DEF, ⊗ + 1⊗', 'Column addition with carries', 'columns'],
      ['“how many digits to number a book”, “the 489th digit”', 'Digit blocks: 9, 180, 2,700', 'blocks'],
      ['“how many times does 5 appear”, “how many 4s”', 'Count place by place', 'places'],
      ['“how many numbers have digits in this order / with this sum”', 'List by the first digit', 'list'],
      ['“how many zeros at the end of a product”', 'Count pairs of 2 and 5', 'zeros'],
      ['A short list of option values to test', 'Try the options', 'options'],
    ],
  },

  tools: [
    {
      id: 'reverse', name: 'Reverse formulas',
      when: 'A number and its reverse are added, subtracted or multiplied.',
      steps: ['Call the digits a (tens) and b (units).', 'Difference = 9 × (a − b). Sum = 11 × (a + b).', 'Solve for a − b or a + b, then list the digit pairs that work.', 'Check if 0 is allowed as a digit: a reversed number like 06 is usually not a two-digit number.'],
      eg: 'Difference 36: 9 × (a − b) = 36, so a − b = 4. Numbers: 51, 62, 73, 84, 95 (and 40, if 04 is allowed).',
    },
    {
      id: 'columns', name: 'Column addition with carries',
      when: 'Letters stand for digits in a sum.',
      steps: ['Start from the units column.', 'Write what each column must add up to, including the carry from the column before.', 'A carry is 0 or 1 when two numbers are added (it can be bigger when you add many numbers).', 'Use “all digits are different” and “not zero” to cut down the choices.'],
      eg: 'AB + BA = 121: 11 × (A + B) = 121, so A + B = 11 (29 + 92, 38 + 83, …).',
    },
    {
      id: 'blocks', name: 'Digit blocks: 9, 180, 2,700',
      when: 'Counting the digits used to write numbers, or finding the n-th digit of 123456789101112…',
      steps: ['Use up the 1-digit block (9 digits), then the 2-digit block (180), then the 3-digit block (2,700).', 'Divide what is left by the number of digits per number.', 'The quotient tells you how many numbers of that size; the remainder tells you which digit of the next number.'],
      eg: '200th digit: 200 − 9 = 191; 191 − 180 = 11. Eleven digits into the 3-digit numbers: 100, 101, 102 use 9 digits, then 103 gives the 10th and 11th digits: 1, 0. So the 200th digit is 0.',
    },
    {
      id: 'places', name: 'Count place by place',
      when: '“How many times is a digit used?”',
      steps: ['Count the digit in the units place.', 'Then in the tens place, then the hundreds place.', 'Add them. Each place is a simple pattern.', 'Fact: from 1 to 999, every digit 1–9 appears exactly 300 times (100 times in each place).'],
      eg: '7s from 1 to 100: units place: 7, 17, …, 97 = 10. Tens place: 70–79 = 10. Total 20.',
    },
    {
      id: 'list', name: 'List by the first digit',
      when: 'Counting numbers whose digits follow a rule (increasing, sum to 10, and so on).',
      steps: ['Fix the first digit.', 'Count how many ways the other digits can follow the rule.', 'Add up over every first digit.', 'For “digits strictly falling”, choosing which digits to use fixes their order, so just count the choices.'],
      eg: 'Numbers from 100 to 199 whose digits add to 5: first digit 1, the other two add to 4: 04, 13, 22, 31, 40. Five numbers.',
    },
    {
      id: 'zeros', name: 'Zeros at the end',
      when: 'How many zeros a big product ends with.',
      steps: ['Each zero at the end comes from one 10 = 2 × 5.', 'Count the 5s in the product (2s are almost always more).', 'Numbers like 25 = 5 × 5 give two 5s, and 125 gives three.'],
      eg: '1 × 2 × … × 30 (30!): multiples of 5: 6, plus extra 5s from 25: 1. Seven zeros.',
    },
    {
      id: 'options', name: 'Try the options',
      when: 'One unknown digit and four small options.',
      steps: ['Put each option into the question.', 'Start with the option that is easiest to check, or the middle one.', 'Stop when one works. In CSAT only one will.'],
      eg: '□ + □ + □ = 1□ (three of the same digit give a number starting with 1): try 5: 15 ✓.',
    },
  ],

  ladder: [
    {
      id: 'csat-2017-A-080', answer: 'b', level: 'Easy', tool: 'blocks',
      notice: '“Total number of digits printed” for pages 1 to 150: use the digit blocks.',
      steps: ['Pages 1–9: 9 digits.', 'Pages 10–99: 90 pages × 2 = 180 digits.', 'Pages 100–150: 51 pages × 3 = 153 digits.', 'Total: 9 + 180 + 153 = 342.'],
      check: '100 to 150 is 51 pages, not 50. Count both ends.',
    },
    {
      id: 'csat-2022-A-066', answer: 'd', level: 'Easy', tool: 'reverse',
      notice: 'A number times its reverse is 2430. The digits must give a product ending in 0, so one digit is 5 and the other is even.',
      steps: ['Try a number with 5: 45 × 54 = 2430. ✓', 'So p and q are 45 and 54.', 'Difference: 54 − 45 = 9. (Or 9 × (5 − 4) = 9.)'],
      check: 'You don’t need to know which one is p. The difference is the same.',
    },
    {
      id: 'csat-2020-A-011', answer: 'b', level: 'Easy', tool: 'options',
      notice: 'One symbol, four small options. Just try them.',
      steps: ['Try ⊗ = 3: 3 + 13 + 53 + 33 + 31 = 133.', 'The right side is 1⊗⊗ = 133. ✓', 'So ⊗ = 3.'],
      check: 'Try 4 to be sure: 4 + 14 + 54 + 44 + 41 = 157, not 144. Only 3 works.',
    },
    {
      id: 'csat-2024-A-045', answer: 'b', level: 'Medium', tool: 'places',
      notice: '“Number of fives used” in pages 1 to 260: count place by place.',
      steps: ['Units place: 5, 15, 25, …, 255. That is 26 numbers.', 'Tens place: 50–59, 150–159, 250–259. That is 3 × 10 = 30.', 'Hundreds place: none (no page from 500).', 'Total: 26 + 30 = 56.'],
      check: 'Numbers like 55 have two 5s. Counting by place counts each 5 once, so 55 is counted twice, correctly.',
    },
    {
      id: 'csat-2019-A-053', answer: 'c', level: 'Medium', tool: 'blocks',
      notice: '3,089 digits in all. Use up the blocks: 9, 180, 2,700.',
      steps: ['Pages 1–999 use 9 + 180 + 2,700 = 2,889 digits.', 'Digits left: 3,089 − 2,889 = 200.', 'Pages from 1000 use 4 digits each: 200 ÷ 4 = 50 pages: 1000 to 1049.', 'The book has 1,049 pages.'],
      check: '50 pages starting at 1000 end at 1049, not 1050.',
    },
    {
      id: 'csat-2026-A-066', answer: 'b', level: 'Medium', tool: 'reverse',
      notice: 'A − B where B is A reversed: the difference is 9 × (a − b). It must be a multiple of 27.',
      steps: ['9 × (a − b) is a multiple of 27, so a − b is a multiple of 3: 3, 6 or 9.', 'B is a two-digit number too, so b can’t be 0.', 'a − b = 3: b = 1 to 6, giving 41, 52, 63, 74, 85, 96. That is 6.', 'a − b = 6: b = 1 to 3, giving 71, 82, 93. That is 3.', 'a − b = 9 needs b = 0, not allowed. Total: 9.'],
      check: 'The words “B is also a 2-digit number” rule out 30, 60 and 90.',
    },
    {
      id: 'csat-2018-A-036', answer: 'c', level: 'Medium', tool: 'list',
      notice: 'Hundreds > tens > units, for 700 to 1000. List by the first digit.',
      steps: ['If you pick two different digits below the first digit, there is exactly one way to put them in falling order.', 'First digit 7: pick 2 from 0–6 (7 digits): 21 ways.', 'First digit 8: pick 2 from 0–7 (8 digits): 28 ways.', 'First digit 9: pick 2 from 0–8 (9 digits): 36 ways.', 'Total: 21 + 28 + 36 = 85. (1000 doesn’t fit.)'],
      check: 'Picking 2 from 7 is 7 × 6 ÷ 2 = 21. See the counting lesson if this is new.',
    },
    {
      id: 'csat-2025-A-048', answer: 'd', level: 'Hard', tool: 'blocks',
      notice: '“The 489th digit of 123456789101112…”: walk through the digit blocks.',
      steps: ['The 1-digit numbers use 9 digits. Left: 489 − 9 = 480.', 'The 2-digit numbers use 180. Left: 480 − 180 = 300.', '300 ÷ 3 = 100 exactly. So the 489th digit is the last digit of the 100th three-digit number.', 'The 100th three-digit number is 100 + 99 = 199. Its last digit is 9.'],
      check: 'The 100th three-digit number is 199, not 200: 100 is the 1st.',
    },
    {
      id: 'csat-2024-A-009', answer: 'd', level: 'Hard', tool: 'zeros',
      notice: 'Zeros at the end of a huge product: count the 5s.',
      steps: ['The product is 1² × 2⁴ × 3⁶ × … × 25⁵⁰: each number k is raised to the power 2k.', 'Only 5, 10, 15, 20 and 25 contain a 5.', '5¹⁰, 10²⁰, 15³⁰, 20⁴⁰ give 10 + 20 + 30 + 40 = 100 fives.', '25⁵⁰ = 5¹⁰⁰ gives 100 more fives. Total: 200.', 'There are many more 2s, so there are 200 zeros.'],
      check: 'Don’t forget that 25 holds two 5s. Missing it gives 150, which isn’t even an option.',
    },
    {
      id: 'csat-2023-A-009', answer: 'd', level: 'Hard', tool: 'columns',
      notice: 'ABC + DEF = 1111 with all digits different and non-zero. Add column by column and track the carries.',
      steps: ['Units: C + F ends in 1. It can’t be 1 (both are at least 1, and different), so C + F = 11, carry 1.', 'Tens: B + E + 1 ends in 1, so B + E = 10, carry 1.', 'Hundreds: A + D + 1 = 11, so A + D = 10.', 'Sum of all six: 11 + 10 + 10 = 31.'],
      check: 'You never need the actual digits. One example that works: 235 + 876 = 1111, and 2 + 3 + 5 + 8 + 7 + 6 = 31.',
    },
  ],

  traps: [
    ['Forgetting 0', 'Is 0 allowed as a digit? A reversed number like 07 is usually not a two-digit number. Read the question.'],
    ['Off by one when counting pages', '100 to 150 is 51 numbers, not 50. Count = last − first + 1.'],
    ['Counting 55 once', 'When counting a digit, a number like 55 or 555 uses it more than once. Counting place by place handles this.'],
    ['Missing extra 5s', 'For zeros at the end, 25 gives two 5s and 125 gives three.'],
    ['Solving fully when you don’t need to', 'If only a sum is asked, column equations often give it without finding each digit.'],
  ],
  speed: 'Most of these take under a minute once you see the tool. Letter puzzles can drag; if you have tried for 90 seconds, try the options instead or move on.',
}
