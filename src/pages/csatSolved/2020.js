// Solved CSAT 2020: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2020-A-007': {
    see: 'A zero needs one 2 and one 5. Here the 5s are many, so the 2s decide.',
    paper: [
      ['5s: 5, 10, 15 … 60 → 12', 'Each of these has a 5.'],
      ['25 and 50 have one more → 12 + 2 = 14', '25 = 5 × 5 and 50 = 2 × 5 × 5.'],
      ['2s: 10 → 1, 20 → 2, 30 → 1, 40 → 3, 50 → 1, 60 → 2', 'Only the even numbers have 2s.'],
      ['1 + 2 + 1 + 3 + 1 + 2 = 10', 'There are fewer 2s than 5s.'],
      ['pairs: 10', 'After ten pairs no 2 is left. Option (c), 14, counts only the 5s.'],
      { ans: '(a) 10' },
    ],
  },
  '2020-A-008': {
    see: 'In the three numbers, each digit comes once in each place.',
    paper: [
      ['sum = 111 × (X + Y + Z)', '100 + 10 + 1 for each digit.'],
      ['111 = 3 × 37', 'So 3, 37 and (X + Y + Z) always divide it. Options (a), (c) and (d) are out.'],
      ['9 = 3 × 3', 'It needs two 3s. 111 has only one.'],
      ['X + Y + Z has no 3 ✗', 'The question says that it is not a multiple of 3. So 9 can’t divide.'],
      { ans: '(b) 9' },
    ],
  },
  '2020-A-009': {
    see: 'All four are equal. Call the value k.',
    paper: [
      ['p = k + 2016', 'Move 2016 to the other side.'],
      ['q = k − 2017', 'Here it was plus, so it becomes minus.'],
      ['r = k + 2018', 'The most is added here.'],
      ['s = k − 2019', 'The most is taken away here.'],
      ['r is the largest', '2018 is more than 2016.'],
      { ans: '(c) r' },
    ],
  },
  '2020-A-010': {
    see: 'All five digits are used every time. So the sum of the digits is always the same.',
    paper: [
      ['1 + 2 + 3 + 4 + 5 = 15', 'For every order.'],
      ['15 is divisible by 3', 'So every such number is divisible by 3.'],
      ['no primes', 'A prime can’t be divided by 3 (except 3 itself).'],
      { ans: '(a) zero' },
    ],
  },
  '2020-A-012': {
    see: 'With two sticks you can add and take away their lengths again and again. The least you can get is the HCF.',
    paper: [
      ['7.5 = 750,   3.25 = 325', 'Make whole numbers: multiply both by 100.'],
      { hcf: [750, 325], why: 'Take the smaller out of the larger, and go on with what is left.' },
      ['{25/100} = 0.25 foot', 'Go back to feet.'],
      ['check: 7.5 − 3.25 − 3.25 = 1,   3.25 − 3 = 0.25 ✓', 'So you can really measure it with the sticks.'],
      { ans: '(b) 0.25 foot' },
    ],
  },
  '2020-A-013': {
    see: '“With respect to prime numbers” → see how far each number is from a prime.',
    paper: [
      ['14, 18, 20, 24, 30, 32', 'All are even, so none is a prime.'],
      ['− 1 → 13, 17, 19, 23, 29, 31', 'Take 1 away. All are primes, one after the other.'],
      ['next prime: 37', '33 and 35 are not primes.'],
      ['37 + 1 = 38', 'Add the 1 again.'],
      { ans: '(c) 38' },
    ],
  },
  '2020-A-015': {
    see: 'Write the letters of the odd places and of the even places separately.',
    paper: [
      { grid: [['even', 'b', 'b', 'b', 'b', 'b', 'd', 'd', 'd', 'd', 'd'], ['odd', 'a', 'a', '?', '?', 'c', '?', 'c', 'c', 'e', '?']], why: 'There are 20 places. In the even places b comes five times, and then d five times.' },
      ['odd: c must also come five times', 'b and d come 5 times each, and so does c.'],
      ['a a a c c c c c e e', 'The five c’s fill the 4th to the 8th of the odd places. So a stays before them, and e goes on after them.'],
      ['blanks: a, c, c, e', 'Read them in order.'],
      { ans: '(c) a, c, c, e' },
    ],
  },
  '2020-A-016': {
    see: 'Six letters and six digits: 4, 5, 6, 7, 8, 9. So all of them are used.',
    paper: [
      { col: [' A3BC', '+DE2F', '15902'], why: 'Start with the units.' },
      ['C + F = 12', 'It must end in 2. Two such digits make at least 9 and at most 17. A 1 is carried.'],
      ['B + 2 + 1 = 10 → B = 7', 'The tens end in 0. So a 1 is carried again.'],
      ['3 + E + 1 = 9 → E = 5', 'The hundreds. Nothing is carried, as 19 is not possible.'],
      ['A + D = 15 → 9 and 6', '8 and 7 is not possible, because B is 7.'],
      ['9 − 6 = 3', 'The difference. C and F are 4 and 8, which fits.'],
      { ans: '(c) 3' },
    ],
  },
  '2020-A-017': {
    see: 'Find the least and the most figures that the book can have.',
    paper: [
      ['S1:  at most 2 × 51 = 102', 'It can be any number up to 102. Not enough.'],
      ['S2:  at least 1 × 51 = 51', 'It can also be much more. Not enough.'],
      ['both:  51 to 102', 'More than 100 is possible (101 or 102), but 60 is possible too.'],
      ['yes or no? not sure', 'So even both don’t give the answer.'],
      { ans: '(c) not even with both' },
    ],
  },
  '2020-A-019': {
    see: 'Q is a mother-in-law, so Q is a woman in the first generation. R is married to Q’s child.',
    paper: [
      ['married: Q and R', 'Q is a mother, and R has a mother-in-law. T is not married.'],
      ['P and Q are the older couple', 'U is P’s daughter, so P is in the first generation too. There are only two generations.'],
      { tree: { nodes: { P: [0, 0, 'm'], Q: [1, 0, 'f'], R: [0, 1, 'f'], S: [1, 1, 'm'], T: [2, 1, 'm'], U: [3, 1, 'f'] }, couples: [['P', 'Q'], ['R', 'S']], kids: [['P', ['S', 'T', 'U']]] }, why: 'T and U are the two unmarried ones. So R’s partner is S, who is a man.' },
      ['men P, S, T,  women Q, R, U ✓', 'Three and three, as the question says.'],
      ['if R were U’s husband → 4 men ✗', 'P, R, S and T would all be men. So option (a) is wrong.'],
      { ans: '(b) R is S’s wife' },
    ],
  },
  '2020-A-020': {
    see: 'Count the days from 12 January to 12 July, once for a leap year and once for a normal year.',
    paper: [
      ['leap: 31 + 29 + 31 + 30 + 31 + 30 = 182', 'January to June.'],
      ['182 = 7 × 26 → Sunday ✓', 'Exactly 26 weeks. So 12th July is a Sunday again.'],
      ['normal year: 181 → Saturday', 'One day less.'],
      ['15th July: Wednesday or Tuesday ✗', 'Three days after the 12th. So (a) and (b) are wrong.'],
      { ans: '(c) 12th July is a Sunday in a leap year' },
    ],
  },
  '2020-A-028': {
    see: 'Cross out the numbers that can’t be the largest.',
    paper: [
      ['S1:  ~~P~~  ~~Q~~', 'R is greater than both. But S may be greater than R. Not enough.'],
      ['S2:  ~~S~~', 'Only one is out. Not enough.'],
      ['both:  ~~P~~  ~~Q~~  ~~S~~  → ((R))', 'Only R is left ✓.'],
      { ans: '(c) both together' },
    ],
  },
  '2020-A-029': {
    see: 'The list is short: 11 to 19. Write what each statement leaves.',
    paper: [
      ['S1:  11, 13, 17, 19', 'The primes. Four numbers.'],
      ['S2:  13, 17', '12 + 1 and 16 + 1. Two numbers.'],
      ['both:  13, 17', 'Both are primes too. So two numbers are still left.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2020-A-030': {
    see: 'Sum and product together fix two numbers.',
    paper: [
      ['S1:  21 = 3 × 7 = 1 × 21', 'More than one pair. Not enough.'],
      ['S2:  10 = 3 + 7 = 4 + 6 …', 'Many pairs. Not enough.'],
      ['both:  3 × 7 = 21 and 3 + 7 = 10 ✓', 'Only 3 and 7 fit both.'],
      { ans: '(c) both together' },
    ],
  },
  '2020-A-031': {
    see: 'The house faces East, so its back is towards the West.',
    paper: [
      { path: [['W', 25, '25'], ['N', 50, '50'], ['W', 25, '25']], start: 'S', end: 'E', why: 'He starts at S and goes West. Right of West is North. Then left of North is West again.' },
      ['50 West and 50 North', '25 + 25 to the West.'],
      ['so North-West', 'Up and to the left on the map.'],
      { ans: '(d) North-West' },
    ],
  },
  '2020-A-032': {
    see: 'Take the statements as true, even if they are not true in real life.',
    paper: [
      ['divisible by 2 and by 3 → by 6 ✓', '2 and 3 have no common factor, so 2 × 3 = 6 divides too.'],
      ['divisible by 4? needs 2 × 2', 'We know of only one 2.'],
      ['6 → 2 ✓  3 ✓  4 ✗', 'One example that breaks conclusion II.'],
      { ans: '(a) only Conclusion-I' },
    ],
  },
  '2020-A-034': {
    see: 'Look for two odd numbers side by side. Go through the line once.',
    paper: [
      ['5 1 | 4 | 7 3 9 | 8 | 5 7 | 2 6 | 3 1 5 | 8 6 | 3 | 8 | 5 | 2 2 4 | 3 | 4 | 9 | 6', 'Cut the line wherever odd and even change.'],
      ['5 1 → 1', 'A group of 2 odd numbers has 1 pair.'],
      ['7 3 9 → 2', 'A group of 3 has 2 pairs: 7–3 and 3–9.'],
      ['5 7 → 1,   3 1 5 → 2', 'The same way.'],
      ['1 + 2 + 1 + 2 = 6', 'The single odd numbers give nothing.'],
      { ans: '(b) 6' },
    ],
  },
  '2020-A-036': {
    see: 'Write the statements as > signs. Then find who is last.',
    paper: [
      ['S1:  D > C > A, B', 'The last is A or B. Not enough.'],
      ['S1 + S2', 'S2 says that D is the oldest. S1 tells us that already ✗.'],
      ['S2 + S3:  D first, A > B', 'C may be younger than B ✗.'],
      ['S1 + S3:  D > C > A > B ✓', 'A full chain. B is the youngest.'],
      { ans: '(d) S1 and S3 together' },
    ],
  },
  '2020-A-037': {
    see: 'First count all with a 4. Then take away those that 4 divides.',
    paper: [
      ['4 in the units: 4, 14, 24 … 94 → 10', 'One in each group of ten.'],
      ['4 in the tens: 40 to 49 → 10', 'The forties.'],
      ['10 + 10 − 1 = 19', '44 was counted twice.'],
      ['divisible by 4: 4, 24, 40, 44, 48, 64, 84 → 7', 'Go through the 19 numbers.'],
      ['19 − 7 = 12', 'Take them away.'],
      { ans: '(c) 12' },
    ],
  },
  '2020-A-038': {
    see: 'If the side doubles, the volume becomes 2 × 2 × 2 = 8 times.',
    paper: [
      ['P: volume 1, mass 1 → u = 1', 'Take the easiest numbers.'],
      ['Q: volume 8, mass 2', 'The side is 2 times and the mass is 2 times.'],
      ['v = {2/8} = {1/4}', 'Mass ÷ volume.'],
      ['u = 4v', '1 is four times 1/4. Option (d) turns it round.'],
      { ans: '(a) u = 4v' },
    ],
  },
  '2020-A-039': {
    see: 'Average × number of people = total.',
    paper: [
      ['4 × 20 = 80', 'The teacher and three students.'],
      ['3s + (s + 20) = 80', 's is the age of each student. The teacher is 20 years older.'],
      ['4s = 60 → s = 15', 'Take 20 away, and divide by 4.'],
      ['15 + 20 = 35', 'The teacher’s age.'],
      { ans: '(c) 35 years' },
    ],
  },
  '2020-A-047': {
    see: 'Each discount and each tax is a multiplication. The order of multiplying makes no difference.',
    paper: [
      ['1:  0.9 × 0.8 × 1.1 = 0.792', '10% off is × 0.9, 20% off is × 0.8, and a tax of 10% is × 1.1.'],
      ['2:  0.8 × 0.9 × 1.1 = 0.792', 'The same numbers in another order.'],
      ['3:  1.1 × 0.8 × 0.9 = 0.792', 'And again.'],
      ['all pay 79.2%', 'So no option is better.'],
      { ans: '(d) all equally good' },
    ],
  },
  '2020-A-048': {
    see: 'Write the letters as numbers side by side, and compare with the code.',
    paper: [
      ['GHI → 789', 'G is 7, H is 8, I is 9.'],
      ['{1578/789} = 2', 'So the code is twice the number.'],
      ['DEF → 456,   456 × 2 = 912 ✓', 'It works for the second one too.'],
      ['ABC → 123,   123 × 2 = 246', 'Use the rule.'],
      { ans: '(d) 246' },
    ],
  },
  '2020-A-049': {
    see: 'Compare letter by letter, and count the steps.',
    paper: [
      ['A → B +1,   C → E +2,   P → S +3,   Q → U +4', 'The steps go up by one each time.'],
      ['M + 1 = N', 'Use the same steps on MNGI.'],
      ['N + 2 = P', 'N, O, P.'],
      ['G + 3 = J', 'H, I, J.'],
      ['I + 4 = M', 'J, K, L, M.'],
      { ans: '(d) NPJM' },
    ],
  },
  '2020-A-050': {
    see: 'A minus in the power turns the fraction upside down.',
    paper: [
      ['(a) 2⁶ = 64', '1/2 becomes 2.'],
      ['(b) 4³ = 64', '1/4 becomes 4.'],
      ['(c) 3⁴ = 81', '1/3 becomes 3.'],
      ['(d) 6² = 36', '1/6 becomes 6.'],
      ['81 is the largest', 'Compare them.'],
      { ans: '(c) (1/3)⁻⁴' },
    ],
  },
  '2020-A-051': {
    see: '“Greatest length that goes into both” → HCF. First give both the same denominator.',
    paper: [
      ['3½ = {14/4},   8¾ = {35/4}', 'Write both in quarters.'],
      ['14 = 2 × 7,   35 = 5 × 7', 'So the HCF of 14 and 35 is 7.'],
      ['x = {7/4} = 1¾ m', 'Seven quarters.'],
      ['check: 2 × 1¾ = 3½,   5 × 1¾ = 8¾ ✓', 'Both are whole multiples.'],
      { ans: '(d) 1¾ m' },
    ],
  },
  '2020-A-058': {
    see: 'Try n = 0, 1, 2. The case n = 0 separates the options.',
    paper: [
      ['n = 0:  1 + 1 = 2 → sum 2 ✓', '10⁰ is 1. So 0 is allowed too, and (c) is out.'],
      ['n = 1:  11 → 1 + 1 = 2 ✓', 'So (a) is out.'],
      ['n = 2:  101 → 2 ✓,   n = 3:  1001 → 2 ✓', 'There is always a 1, then zeros, and a 1.'],
      ['n = {1/2} ✗', 'It gives a decimal without end. So (d) is out.'],
      { ans: '(b) any whole number n' },
    ],
  },
  '2020-A-059': {
    see: 'The question asks about the class, and not about a group.',
    paper: [
      ['A, B, C are all inside the class', 'The students only change their groups.'],
      ['total weight: same,   number: same', 'Nobody comes, and nobody leaves.'],
      ['average = {total/number} → same', 'Nothing in it has changed.'],
      { ans: '(c) it remains the same' },
    ],
  },
  '2020-A-060': {
    see: 'Choose 3, 4 or all 5 of the notes. Then see whether two choices can give the same sum.',
    paper: [
      ['3 of 5: {5 × 4 × 3/3 × 2 × 1} = 10', 'The order doesn’t matter.'],
      ['4 of 5: 5', 'Leave out one each time.'],
      ['5 of 5: 1', 'All of them.'],
      ['10 + 5 + 1 = 16', 'Add the choices.'],
      ['50 + 100 + 200 = 350 < 500', 'Each big note is more than all the smaller ones together. So no two sums are equal ✓.'],
      { ans: '(a) 16' },
    ],
  },
  '2020-A-072': {
    see: 'The distance is the same four times. Average speed = total distance ÷ total time.',
    paper: [
      ['take v = 12 → speeds 12, 24, 36, 48', 'An easy number.'],
      ['take the distance as 144', '12, 24, 36 and 48 all divide it.'],
      ['{144/12} + {144/24} + {144/36} + {144/48} = 25', 'The hours: 12 + 6 + 4 + 3.'],
      ['{4 × 144/25} = 23.04', 'Total distance ÷ total time.'],
      ['12 < 23.04 < 24', 'So it lies between v and 2v. The plain average, 2.5v, gives (c), the trap.'],
      { ans: '(b) between v and 2v' },
    ],
  },
  '2020-A-073': {
    see: 'Draw both cases: as few points as possible, and as many as possible.',
    paper: [
      { draw: { w: 210, h: 90, lines: [[10, 15, 70, 15], [70, 15, 70, 75], [70, 75, 10, 75], [10, 75, 10, 15], [130, 15, 190, 15], [190, 15, 190, 75], [190, 75, 130, 75], [130, 75, 130, 15]], circles: [[40, 45, 16], [160, 45, 35]] }, why: 'Left: the circle is inside the square and does not touch it. Right: it cuts every side.' },
      ['1:  minimum = 0 ✗', 'The left drawing. So it is not 2.'],
      ['2:  4 sides × 2 = 8 ✓', 'A line can cut a circle at most 2 times, and the right drawing reaches it.'],
      { ans: '(b) 2 only' },
    ],
  },
  '2020-A-076': {
    see: 'Adding the same number to top and bottom pulls a fraction towards 1. The nearer it is to 1, the less it moves.',
    paper: [
      ['gaps to 1:  {1/3}, {1/4}, {1/5}, {1/6}', 'All the fractions are one part short of 1.'],
      ['{5/6} is the nearest to 1', 'It has the smallest gap.'],
      ['check: {10/11} − {5/6} ≈ 0.076', 'The change in 5/6.'],
      ['{7/8} − {2/3} ≈ 0.208', 'The change in 2/3 is much bigger ✓.'],
      { ans: '(d) 5/6' },
    ],
  },
  '2020-A-077': {
    see: '“A digit” is only 0 to 9. So find n itself.',
    paper: [
      ['more than 3, divisible by 3 → 6, 9', 'The two possible digits.'],
      ['not by 6 → n = 9', '6 is out.'],
      ['2n = 18 ✗,   3n = 27 ✗', '4 does not divide them.'],
      ['2n + 4 = 22 ✗', 'Not this one either.'],
      ['3n + 1 = 28 = 4 × 7 ✓', 'This works.'],
      { ans: '(d) 3n + 1' },
    ],
  },
  '2020-A-078': {
    see: 'Change litres into cubic mm, and kg into gm.',
    paper: [
      ['1 litre = 10 cm × 10 cm × 10 cm', 'A cube with a side of 10 cm.'],
      ['100 × 100 × 100 = 1000000 cubic mm', '10 cm is 100 mm.'],
      ['this weighs 1000 gm', '1 kg.'],
      ['1 gm → 1000000 ÷ 1000 = 1000', 'Cubic mm for one gram.'],
      ['0.1 gm → 1000 ÷ 10 = 100', 'A tenth of it.'],
      { ans: '(c) 100' },
    ],
  },
}
