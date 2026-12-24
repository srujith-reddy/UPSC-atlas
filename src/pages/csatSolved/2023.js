// Solved CSAT 2023: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

// tiles on the 400 × 220 cm floor of Q67, drawn at 0.6 px a cm: [left, top, width, height]
const tile = ([x, y, w, h]) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].map((l) => l.map((n) => n * 0.6 + 4))
const TILES = [[0, 0, 60, 140], [60, 0, 60, 140], [280, 80, 60, 140], [340, 80, 60, 140], [0, 160, 140, 60], [140, 160, 140, 60], [120, 0, 140, 60], [260, 0, 140, 60], [130, 80, 140, 60]]

export default {
  '2023-A-004': {
    see: '“Maximum number of attempts” → think of the worst luck. A pair needs one left and one right shoe.',
    paper: [
      ['white + black: 18 + 16 = 34', '9 pairs and 8 pairs. In the worst case all of these come out first.'],
      ['red, all left: 10', 'Then he may pick 10 red shoes for the same foot. Still no pair.'],
      ['34 + 10 + 1 = 45', 'The next one must be for the other foot, because nothing else is left.'],
      { ans: '(d) 45' },
    ],
  },
  '2023-A-006': {
    see: 'Think of the last letter: once the others are placed, it has only one place to go.',
    paper: [
      ['1:  3 right → the 4th is also right ✗', 'If just one letter were wrong, the other three would be right. Then only its own envelope is left for it.'],
      ['2:  choose the 2 right ones → {4 × 3/2} = 6', 'Pick 2 letters out of 4. The order doesn’t matter, so divide by 2.'],
      ['the other two must change places → 1 way', 'They both have to be wrong, so each goes into the other’s envelope.'],
      ['6 × 1 = 6 ✓', 'So statement 2 is right.'],
      { ans: '(b) 2 only' },
    ],
  },
  '2023-A-007': {
    see: '100 = 25 × 4. So look for two 5s and two 2s in the product.',
    paper: [
      ['85 = 5 × 17,   95 = 5 × 19', 'Two 5s make 25.'],
      ['96 = 4 × 24', 'Here is the 4.'],
      ['25 × 4 = 100 ✓', 'So the whole product is a multiple of 100, and nothing is left. There is no need to multiply.'],
      { ans: '(a) 0' },
    ],
  },
  '2023-A-010': {
    see: 'Number ÷ sum of digits must be small. So take a small number with a large sum of digits.',
    paper: [
      ['hundreds digit = 1', 'It makes the number big, but adds little to the sum. So keep it the least.'],
      ['tens and units = 9, 9', 'They add the most to the sum, and hardly make the number bigger.'],
      ['{199/19} ≈ 10.5', '1 + 9 + 9 = 19.'],
      ['check: {189/18} = 10.5,  {198/18} = 11', '199 gives 10.47, a little less than 10.5 ✓. A hundreds digit of 2 gives more: 299 ÷ 20 is about 15.'],
      ['9 − 1 = 8', 'Units digit minus hundreds digit.'],
      { ans: '(c) 8' },
    ],
  },
  '2023-A-014': {
    see: 'Only odd or even matters. Plus and minus make no difference for that.',
    paper: [
      ['1:  even + even + even + odd + odd = even ✓', 'All five numbers are used once. The two odds make an even, whatever the order and the signs.'],
      ['2:  2p, 2r, 2s are always even', 'Twice any number is even. So they can be left out.'],
      ['only q + t matters', 'These two decide.'],
      ['q, t = odd, even → odd', 'Possible.'],
      ['q, t = even, even → even', 'Also possible. So it is not “definitely” odd ✗.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2023-A-015': {
    see: 'Each statement says “can be”. One example is enough.',
    paper: [
      ['1:  p = 3, c = 9: {3 + 9/3 − 9} = {12/−6} = −2 ✓', '−2 is even.'],
      ['2:  p = 3, c = 9: 6 + 9 = 15 ✓', '2p is always even. So take an odd composite number, like 9.'],
      ['3:  3 × 9 = 27 ✓', 'Odd × odd is odd.'],
      { ans: '(d) 1, 2 and 3' },
    ],
  },
  '2023-A-016': {
    see: '37DD is 3700 + 11D. It must be divisible by D.',
    paper: [
      ['11D is divisible by D → 3700 must be too', 'So D is a one-digit factor of 3700: 1, 2, 4 or 5.'],
      ['D = 1, 2 ✗', '3711 and 3722 ÷ 2 = 1861 have four digits, but ABC has three.'],
      ['D = 5:  3755 ÷ 5 = 751 ✗', 'Here B is 5, the same as D. The digits must be different.'],
      ['D = 4:  3744 ÷ 4 = 936 ✓', '9, 3, 6 and 4 are all different.'],
      ['9 + 3 + 6 = 18', 'A + B + C.'],
      { ans: '(a) 18' },
    ],
  },
  '2023-A-019': {
    see: 'Odd digits have their own places, and so do even digits. So there are two separate small jobs.',
    paper: [
      { slots: ['odd', 'even', 'odd', 'even', 'odd', 'even', 'odd', 'even'], under: ['1', '2', '3', '4', '5', '6', '7', '8'], why: '4 odd places for 1, 1, 3, 3, and 4 even places for 2, 2, 4, 4.' },
      ['1, 1, 3, 3: {4!/2! × 2!} = 6', '4 things in 4! ways. But changing the two 1s, or the two 3s, gives the same number.'],
      ['2, 2, 4, 4: 6', 'The same for the even digits.'],
      ['6 × 6 = 36', 'Any way of the first goes with any way of the second.'],
      { ans: '(c) 36' },
    ],
  },
  '2023-A-024': {
    see: 'The answers are small, though the numbers are bigger. Try the sum of the digits.',
    paper: [
      ['7 + 9 + 10 = 26 → 2 + 6 = 8 ✓', 'Add the numbers, and then add the digits of the total.'],
      ['9 + 11 + 30 = 50 → 5 + 0 = 5 ✓', 'The rule works for the second.'],
      ['11 + 17 + 21 = 49 → 4 + 9 = 13 ✓', 'And for the third.'],
      ['23 + 4 + 15 = 42 → 4 + 2 = 6', 'Use it on the new one.'],
      { ans: '(a) 6' },
    ],
  },
  '2023-A-025': {
    see: '7x is always divisible by x. So only 96 matters.',
    paper: [
      ['x must divide 96', 'If the sum and 7x are both divisible by x, then 96 is too.'],
      ['96 = 2⁵ × 3', 'Break it into primes to count the factors.'],
      ['(5 + 1) × (1 + 1) = 12', 'Add 1 to each power and multiply.'],
      ['1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 96 ✓', 'Listing them gives 12 too.'],
      { ans: '(c) 12' },
    ],
  },
  '2023-A-026': {
    see: 'If the sum of two numbers is fixed, their product is greatest when they are equal.',
    paper: [
      ['take 9, 8, 7, 6', 'The biggest four digits.'],
      ['9 + 8 + 7 + 6 = 30', 'The total of both brackets.'],
      ['15 + 15:  (9 + 6)(8 + 7)', 'Share it equally. It is possible.'],
      ['15 × 15 = 225', 'Compare 16 × 14 = 224 and 17 × 13 = 221. Both are less, and both are there as traps.'],
      { ans: '(b) 225' },
    ],
  },
  '2023-A-028': {
    see: 'Squares of 11, 111, 1111 have a pattern.',
    paper: [
      ['11² = 121,   111² = 12321', 'The digits go up to the number of 1s, and come down.'],
      ['nine 1s → 12345678987654321', 'So here they go up to 9.'],
      ['1 to 9: {9 × 10/2} = 45', 'The way up.'],
      ['8 to 1: {8 × 9/2} = 36', 'The way down. 9 comes only once.'],
      ['45 + 36 = 81', 'Quick check: 11 gives 1 + 2 + 1 = 4 = 2², and 111 gives 9 = 3². So nine 1s give 9² ✓.'],
      { ans: '(c) 81' },
    ],
  },
  '2023-A-029': {
    see: 'Add the tens digits and the units digits separately. Keep 100 for the end.',
    paper: [
      ['1 + 2 + … + 9 = 45', 'We will need it for both places.'],
      ['tens: 45 × 10 = 450', 'Each tens digit comes ten times. For example, 1 comes in 10 to 19.'],
      ['units: 45 × 9 = 405', 'Each group of ten has all the units digits once, and there are 9 groups (10s to 90s).'],
      ['100 → 1', 'The digits of 100 add up to 1. Option (a) forgets this.'],
      ['450 + 405 + 1 = 856', 'Add all.'],
      { ans: '(b) 856' },
    ],
  },
  '2023-A-030': {
    see: 'Any 3 points make a triangle, unless they are on one line. So check that first.',
    paper: [
      { draw: { w: 130, h: 130, lines: [[20, 20, 110, 20], [110, 20, 110, 110], [110, 110, 20, 110], [20, 110, 20, 20]], circles: [[60, 20, 3], [72, 110, 3], [110, 48, 3], [110, 84, 3], [20, 42, 3], [20, 78, 3]] }, why: '1 + 1 + 2 + 2 = 6 points. No side has three of them, so no three are on one line.' },
      ['{6 × 5 × 4/3 × 2 × 1} = 20', 'Choose 3 out of 6. The order of the corners doesn’t matter, so divide by 3!.'],
      { ans: '(c) 20' },
    ],
  },
  '2023-A-036': {
    see: '“Must contain” → take the worst luck, and then draw one more.',
    paper: [
      ['14 + 20 + 26 + 28 + 38 + 54 = 180', 'All the balls.'],
      ['1:  worst: one ball short in each colour', 'No colour is complete, though we have drawn as many as we can.'],
      ['180 − 6 = 174', 'There are 6 colours, so 6 balls are still in the box.'],
      ['174 + 1 = 175 ✓', 'The next ball completes some colour.'],
      ['2:  worst: the smallest colour comes last', 'Black has only 14. We may draw all the others first.'],
      ['180 − 14 = 166,  166 + 1 = 167 ✓', 'After 166 balls there may be no black. The next one must be black.'],
      { ans: '(c) both' },
    ],
  },
  '2023-A-039': {
    see: 'Draw the family with all the statements. Then see whether any can be left out.',
    paper: [
      { tree: { nodes: { D: [1, 0, 'm'], B: [0, 1, 'm'], A: [1, 1, 'f'], C: [2, 1, 'f'], E: [3, 1, 'm'] }, couples: [['B', 'A']], kids: [['D', ['A', 'C', 'E']]] }, why: 'A and C are sisters, and D is C’s father. So D is A’s father too. E is D’s son, so he is A’s brother. B is A’s husband.' },
      ['E is the brother of B’s wife ✓', 'So the relation is brother-in-law.'],
      ['without 4: A is not joined to C ✗', 'Then E and B are in two separate families.'],
      ['without 2: C is not joined to D ✗', 'Again the chain is broken. So we need all four.'],
      { ans: '(c) all four together' },
    ],
  },
  '2023-A-040': {
    see: 'All the numbers look like primes. So search for one that is not.',
    paper: [
      ['test by 2, 3, 5, 7', 'All are below 100. If none of these four divides a number, it is a prime.'],
      ['91 = 7 × 13', '91 looks like a prime, but it is not.'],
      ['17, 37, 47, 97 ✓   31, 41, 53, 67 ✓   71, 73, 79, 83 ✓', 'All of these are primes.'],
      { ans: '(d) 83, 89, 91, 97' },
    ],
  },
  '2023-A-044': {
    see: 'Half-yearly compounding gives interest on interest. Try easy numbers.',
    paper: [
      ['R = 20:  100 → 110 → 121', 'Half-yearly means 10% two times in a year.'],
      ['so S = 21', 'Yearly, one single step must take 100 to 121.'],
      ['20 < 21 → R < S', 'The yearly rate must be a little higher to reach the same amount.'],
      { ans: '(c) R < S' },
    ],
  },
  '2023-A-046': {
    see: 'pp is 11 × p. And tt0 is 110 × t.',
    paper: [
      ['11(p + q + r) = 110t → p + q + r = 10t', 'Divide by 11.'],
      ['sum = 10 or 20', 'The largest sum is 9 + 8 + 7 = 24, so 30 is not possible.'],
      ['10: (1, 2, 7), (1, 3, 6), (1, 4, 5), (2, 3, 5)', 'List them with p < q < r.'],
      ['20: (3, 8, 9), (4, 7, 9), (5, 6, 9), (5, 7, 8)', 'The same for 20.'],
      ['p: 1, 2, 3, 4, 5 → 5 ✓', 'The first numbers.'],
      ['q: 2, 3, 4, 6, 7, 8 → 6 ✓', 'The middle numbers.'],
      { ans: '(c) both' },
    ],
  },
  '2023-A-047': {
    see: 'Less than 2000 → the first digit must be 1. Then add place by place.',
    paper: [
      { slots: ['1', '', '', ''], under: ['Th', 'H', 'T', 'U'], why: '2, 3 and 4 fill the other three places.' },
      ['3 × 2 × 1 = 6 numbers', 'The ways of placing 2, 3 and 4.'],
      ['thousands: 6 × 1000 = 6000', 'Every number has the 1 there.'],
      ['each other place: 2 × (2 + 3 + 4) = 18', 'In 6 numbers each of the 3 digits comes twice in each place.'],
      ['18 × 111 = 1998', 'Hundreds, tens and units together are 100 + 10 + 1.'],
      ['6000 + 1998 = 7998', 'Add both.'],
      { ans: '(a) 7998' },
    ],
  },
  '2023-A-048': {
    see: 'In a circle there is no end. So every selection is fixed by where it starts.',
    paper: [
      ['start at 1 → 1 to 10', 'One selection.'],
      ['start at 2 → 2 to 11,  … start at 12 → 12, 1, 2 … 9', 'In a circle you can go on after 12.'],
      ['12 starting points → 12', 'Every start gives a different selection.'],
      ['in a line it would be 3', 'Then you could start only at 1, 2 or 3. This is option (a), the trap.'],
      { ans: '(c) 12' },
    ],
  },
  '2023-A-050': {
    see: 'From green to green is one green + one red. So double each time first.',
    paper: [
      ['25 × 2 = 50,  39 × 2 = 78,  60 × 2 = 120', 'Green and red last equally long. Forgetting this is the main mistake.'],
      { lcm: [50, 78, 120], why: 'They turn green together after a time that all three divide.' },
      ['{7800/60} = 130 min', 'Change the seconds into minutes.'],
      ['2:00 + 2 h 10 min = 4:10', '130 minutes is 2 hours and 10 minutes.'],
      { ans: '(b) 4:10 p.m.' },
    ],
  },
  '2023-A-058': {
    see: 'Everyone takes tea, coffee, or only milk. So find the first two groups first.',
    paper: [
      ['tea or coffee: 75 + 60 − 15 = 120', '15 were counted twice.'],
      ['party = 120 + only milk', 'Those who take milk with coffee are already in the 120.'],
      ['1:  50 took milk ✗', 'Some of them may also take coffee. So “only milk” is not known.'],
      ['2:  120 + m = 5m', 'm is the number who took only milk.'],
      ['4m = 120 → m = 30,  party = 150 ✓', 'One answer. So statement 2 alone is enough.'],
      { ans: '(a) one statement alone (2)' },
    ],
  },
  '2023-A-059': {
    see: 'Which three digits have the same sum and product? 1, 2, 3.',
    paper: [
      ['1:  1 + 2 + 3 = 6 = 1 × 2 × 3', 'These digits can stand in 6 orders: 123, 132, 213 and so on. Not enough.'],
      ['2:  many numbers', 'For example 100, 111 and 200. Not enough.'],
      ['1 + 2:  divisible by 6', 'The sum of the digits is 6. So the number must be even: 132 or 312.'],
      ['132 ÷ 6 = 22 ✓,   312 ÷ 6 = 52 ✓', 'Both work. There are still two numbers.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2023-A-060': {
    see: 'The gaps are fixed. So everything depends on one age.',
    paper: [
      ['a, a + 2, a + 4, a + 6, a + 8', 'Write all the ages from the youngest.'],
      ['1:  a + 8 = 3a → a = 4 ✓', 'One equation and one unknown. Enough.'],
      ['2:  average = middle one = a + 4 = 8 → a = 4 ✓', 'With equal gaps, the average is the middle age. This is enough too.'],
      { ans: '(b) either alone' },
    ],
  },
  '2023-A-065': {
    see: '99% of 400 is 396. So count how the 4 lost marks can be shared.',
    paper: [
      ['400 − 396 = 4 marks lost', 'It is easier to count the lost marks than the marks scored.'],
      ['a + b + c + d = 4', 'The marks lost in P, Q, R and S. Each can be 0 or more.'],
      ['● ● ● ● and 3 bars → 7 places', 'Put the 4 marks in a line, and use 3 bars to cut them into 4 papers.'],
      ['{7 × 6 × 5/3 × 2 × 1} = 35', 'Choose 3 of the 7 places for the bars.'],
      { ans: '(d) 35' },
    ],
  },
  '2023-A-067': {
    see: 'Work in cm: the floor is 400 × 220. First find the most that could fit, and then try to draw it.',
    paper: [
      ['across the width 220: 140 + 60 = 200 at most', '60 + 60 + 60 is only 180, and 140 + 140 is too much. So on every line across, at least 20 cm stay empty.'],
      ['400 × 200 = 80000,  one tile: 140 × 60 = 8400', 'So at most 80000 square cm can be covered.'],
      ['80000 ÷ 8400 ≈ 9.5 → 9 at most', 'You can’t place half a tile. Now see if 9 really fit.'],
      { draw: { w: 250, h: 142, lines: [[0, 0, 400, 220], ...TILES].flatMap(tile), label: 'Nine tiles placed on the floor' }, why: 'Mix both directions: two standing tiles at the left, two at the right, and five lying ones. All nine fit ✓.' },
      { ans: '(d) 9' },
    ],
  },
  '2023-A-069': {
    see: '“Buy” means only adding. “Weigh” lets you put coins on both pans of the balance.',
    paper: [
      ['1:  units digit 8 → four 2s (2 × 4 = 8)', 'All the other coins end in 0 or 5. So at least four 2s are needed.'],
      ['78 − 8 = 70 = 50 + 10 + 10', 'The fewest coins for the rest: 3.'],
      ['4 + 3 = 7 ✓', 'So at least 7 coins must be bought.'],
      ['2:  50 + 25 + 5 − 2 = 78', 'Put the 2 gm coin on the other pan, and it is taken away.'],
      ['4 coins ✓', 'This is less than 7.'],
      { ans: '(c) both' },
    ],
  },
  '2023-A-070': {
    see: 'Turn the symbols into ordinary signs. Then it is just one chain.',
    paper: [
      ['+ is >,  − is ≤,  × is ≥,  ÷ is <,  ± is =', '“Neither smaller nor equal” is greater. “Not greater” is ≤, and so on.'],
      ['P ≥ Q,  P ≤ T,  T < R,  R = S', 'Write the statement again.'],
      ['Q ≤ P ≤ T < R = S', 'Join them at P, T and R.'],
      ['1:  Q = T ✗', 'Q may be smaller than T.'],
      ['2:  S > Q ✓', 'All the signs go one way, and one of them is strict (<).'],
      { ans: '(b) only Conclusion-2' },
    ],
  },
  '2023-A-074': {
    see: 'Try small powers of 2, and look for a pattern in the remainders.',
    paper: [
      ['2¹ → 2,   2² = 4 → 4', 'The remainders on dividing by 6.'],
      ['2³ = 8 → 2,   2⁴ = 16 → 4', 'The pattern is 2, 4, 2, 4.'],
      ['even power → 4', 'Odd powers leave 2, and even powers leave 4.'],
      ['192 is even → 4', 'So we don’t need the big number.'],
      { ans: '(d) 4' },
    ],
  },
  '2023-A-075': {
    see: 'There are 20 places. Try blocks of 5.',
    paper: [
      { grid: [['A', 'B', 'C', '?', '?'], ['A', 'B', 'C', '?', 'D'], ['A', 'B', 'B', 'C', 'D'], ['?', 'A', 'B', 'C', 'D']], why: 'Each block has A, B, C, D and one letter more.' },
      ['3rd block: A __B__ __B__ C D', 'B is doubled here.'],
      ['4th: __A__ __A__ B C D', 'Then A. So the doubled letter goes back by one each time.'],
      ['2nd: A B __C__ __C__ D,   1st: A B C __D__ __D__', 'So before B comes C, and before that D.'],
      ['blanks: D, D, C, A', 'Read them in order.'],
      { ans: '(d) DDCA' },
    ],
  },
  '2023-A-076': {
    see: 'Nine different digits, and two are given. Start with the addition, because it fixes most of them.',
    paper: [
      { col: [' D08', '+GHI', ' 975'], why: 'E is 0 and F is 8.' },
      ['8 + I = 15 → I = 7,  1 + H = 7 → H = 6', 'The units must end in 5, so there is a carry of 1 to the tens.'],
      ['D + G = 9 → (4, 5) or (5, 4)', '0, 6, 7 and 8 are used. So 9 can’t be 1 + 8, 2 + 7, 3 + 6 or 9 + 0.'],
      ['B × D ends in 8 → D = 4, B = 2', 'AB × CD ends in 8. With D = 5, it would end in 0 or 5. 4 × 7 also ends in 8, but 7 is used.'],
      ['A2 × C4 = 408 → 12 × 34 ✓', 'So A = 1 and C = 3.'],
      ['1 + 2 + 3 = 6', 'A + B + C.'],
      { ans: '(a) 6' },
    ],
  },
  '2023-A-077': {
    see: 'A false statement is useful too. Its opposite is true.',
    paper: [
      ['false: “at least one of R and S”', 'So neither R nor S was selected.'],
      ['true: one of P and Q', 'One person from here.'],
      ['T: may be or may not be', '“At most two of R, S and T” is true in both cases.'],
      ['selected: 1 or 2 people', 'P or Q, and perhaps T.'],
      ['1:  at least four ✗     2:  S ✗', 'Both go against what we found.'],
      { ans: '(d) neither' },
    ],
  },
  '2023-A-080': {
    see: 'Number the letters of the word. Then write them from Z to A, and compare place by place.',
    paper: [
      { grid: [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], ['I', 'N', 'C', 'O', 'M', 'P', 'R', 'E', 'H', 'E'], ['T', 'S', 'S', 'R', 'P', 'O', 'N', 'N', 'M', 'L']], why: 'The second row is the word, and the third is the new order. T comes first, then two S, R, P, O, two N, M and L. No match so far.' },
      { grid: [['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21'], ['N', 'S', '((I))', 'B', '((I))', 'L', 'I', 'T', 'I', 'E', 'S'], ['I', 'I', '((I))', 'I', '((I))', 'H', 'E', 'E', 'E', 'C', 'B']], why: 'Then come five I, H, three E, C and B. The I’s fill places 11 to 15.' },
      ['places 13 and 15', 'Only there is the letter the same in both rows.'],
      { ans: '(c) two' },
    ],
  },
}
