// Solved CSAT 2022: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2022-A-005': {
    see: 'Each rule speaks of the number after cutting digits from the right. Start with the easiest rule, for 5.',
    paper: [
      { slots: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], why: 'Use the letters for the seven places. The digits are 1, 2, 4, 5, 7, 8 and 9.' },
      ['ABCDE ÷ 5 → E = 5', 'It must end in 0 or 5, and there is no 0.'],
      ['B, D, F even → 2, 4, 8', 'AB ÷ 2, ABCD ÷ 4 and ABCDEF ÷ 6 all need an even last digit. So A, C and G are from 1, 7 and 9.'],
      ['ABCDEF ÷ 6 → its digits add to 36 − G → G = 9', 'All the digits add up to 36. For 3 to divide it, G must also be divisible by 3.'],
      ['A, C = 1, 7 → 8 + B divisible by 3 → B = 4', 'ABC is divisible by 3. 8 + 4 = 12 works, but 10 and 16 don’t.'],
      ['ABCD ÷ 4 → D = 2', 'The last two digits CD must be divisible by 4. 12 and 72 work, but 18 and 78 don’t.'],
      ['middle three: C + 2 + 5 = 8 or 14', 'C is 1 or 7. Only 8 is in the options.'],
      { ans: '(a) 8' },
    ],
  },
  '2022-A-006': {
    see: 'Draw both paths. After the turns, both run in the first direction again.',
    paper: [
      { draw: { w: 200, h: 150, lines: [[90, 140, 90, 80], [90, 80, 162, 80], [162, 80, 162, 20], [90, 80, 42, 80], [42, 80, 42, 20]], dash: [[42, 20, 162, 20]], text: [[104, 118, '50'], [128, 96, '60'], [66, 96, '40'], [178, 54, '50'], [26, 54, '50'], [40, 14, 'Y'], [164, 14, 'X']] }, why: 'X goes right and then left, so forward again. Y goes left and then right, so also forward again.' },
      ['60 + 40 = 100', 'After the first turn they run away from each other.'],
      ['then both go 50 forward → still 100', 'They run side by side, so the gap does not change.'],
      { ans: '(a) 100 m' },
    ],
  },
  '2022-A-008': {
    see: 'Two facts: the number of notes and the money. Use both to test each statement.',
    paper: [
      ['a + b + c = 50', 'The notes of ₹50, ₹20 and ₹10.'],
      ['50a + 20b + 10c = 1840 → 5a + 2b + c = 184', 'The money, divided by 10.'],
      ['4a + b = 134', 'Take the first line away, so that c goes.'],
      ['1:  a = 25 → b = 34 → 59 notes ✗', '25 + 34 is already more than 50.'],
      ['2:  b = 35 → 4a = 99 ✗', '99 can’t be divided by 4.'],
      ['3:  c = 20 → a + b = 30 → 3a = 104 ✗', '134 − 30 = 104, and it can’t be divided by 3.'],
      ['all three are not correct', 'The question asks for the ones that are not correct.'],
      { ans: '(d) 1, 2 and 3' },
    ],
  },
  '2022-A-010': {
    see: 'The first row can use only 2, 3, 7 and 9. Three times it must still have three digits.',
    paper: [
      ['first row below 334 → starts with 2 or 3', '3 × 334 is more than 999.'],
      ['237, 239, 273, 279, 293, 297, 327, 329', 'All the possible first rows. (372 and more are too big.)'],
      ['units digit: × 2 and × 3 must give new digits', 'For 237, the double 474 repeats 4 ✗. For 239, 478 and 717 ✗. For 279, 558 ✗. For 293, 586 and 879 repeat 9 and 8 ✗.'],
      ['297 → 594 ✗,   329 → 658, 987 ✗', '9 comes again in both.'],
      ['273 → 546, 819 ✓', 'All nine digits, once each.'],
      ['327 → 654, 981 ✓', 'This works too.'],
      { ans: '(c) 2' },
    ],
  },
  '2022-A-019': {
    see: 'Nobody says that x is a whole number. So test a fraction as well.',
    paper: [
      ['x = 1:  {1/3} not whole ✓,  3 whole ✓ → yes', 'Both statements are true, and x is an integer.'],
      ['x = {1/3}:  {1/9} not whole ✓,  1 whole ✓ → no', 'Both statements are true again, but x is not an integer.'],
      ['two answers', 'So even both together don’t decide.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2022-A-024': {
    see: 'Fix the places of A and E first. Then fill the rest.',
    paper: [
      { slots: ['A', '', '', 'E', ''], under: ['1', '2', '3', '4', '5'], why: 'Two letters between them means places 1 and 4, or 2 and 5.' },
      ['2 pairs of places', '1–4 and 2–5.'],
      ['× 2', 'A first or E first.'],
      ['× 3 × 2 × 1 = 6', 'B, C and D fill the other three places in any order.'],
      ['2 × 2 × 6 = 24', 'Multiply the choices.'],
      { ans: '(c) 24' },
    ],
  },
  '2022-A-025': {
    see: '“Brother” tells you about the person named first. Nothing is said about Z.',
    paper: [
      { tree: { nodes: { X: [0, 0, 'm'], Y: [1, 0, 'm'], Z: [2, 0, '?'] } }, why: 'X is a brother of Y, so X is a man. Y is a brother of Z, so Y is a man. Z is dotted.' },
      ['Z = man → brother,  Z = woman → sister', 'Statement 1 allows both.'],
      ['2:  only says siblings', 'It adds nothing about Z.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2022-A-035': {
    see: 'Change each one to seconds. x is common, so work with 1 of each.',
    paper: [
      ['1 minute = 60,   1 hour = 60 × 60 = 3600', 'Go up step by step.'],
      ['1 day = 24 × 3600 = 86400', '24 hours.'],
      ['1 week = 7 × 86400 = 604800', '7 days.'],
      ['604800 + 86400 + 3600 + 60 + 1 = 694861', 'Add week, day, hour, minute and second. The last 1 separates (c) and (d).'],
      { ans: '(d) 694861x' },
    ],
  },
  '2022-A-036': {
    see: 'Draw the tree. Start with T, because two clues give T’s parents.',
    paper: [
      ['T: father P, mother U', 'U is a mother, so a woman. T is P’s daughter. So P and U are a couple.'],
      { tree: { nodes: { Q: [0, 0, '?'], R: [1, 0, '?'], P: [0.5, 1, 'm'], U: [1.5, 1, 'f'], T: [0.5, 2, 'f'], S: [1.5, 2, 'f'] }, couples: [['Q', 'R'], ['P', 'U']], kids: [['Q', ['P']], ['P', ['T', 'S']]] }, why: 'R’s son is P, and Q is R’s spouse. So Q and R are P’s parents.' },
      ['Q, R: man or woman? not told', 'So “grandfather”, “grandmother” and “mother” are not sure ✗.'],
      ['T is a girl, two lines below Q ✓', 'So T is Q’s granddaughter. This is sure.'],
      { ans: '(d) T is the granddaughter of Q' },
    ],
  },
  '2022-A-037': {
    see: 'Two distances from R, but no directions. Draw it in two ways.',
    paper: [
      ['same side of R: 43 − 18 = 25', 'P and Q in one direction from R.'],
      ['opposite sides: 43 + 18 = 61', 'P and Q in opposite directions.'],
      ['anything between is possible too', 'Without directions there is no single answer.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2022-A-038': {
    see: 'Draw circles, and try to break each conclusion.',
    paper: [
      { draw: { w: 214, h: 104, circles: [[60, 52, 44], [52, 62, 22], [140, 52, 44]], text: [[66, 26, 'books'], [52, 67, 'pens'], [146, 57, 'chairs']] }, why: 'Pens are inside books. Chairs must stay away from pens. But they may touch the other books.' },
      ['I  all chairs are books ✗', 'Many chairs can be outside.'],
      ['II  some chairs are pens ✗', 'Statement 2 says just the opposite.'],
      ['III  all books are chairs ✗', 'The books that are pens can’t be chairs.'],
      ['IV  no chair is a book ✗', 'The circles may cross, as in the drawing.'],
      { ans: '(d) none follows' },
    ],
  },
  '2022-A-040': {
    see: '“Definitely” → draw more than one arrangement, and see what changes.',
    paper: [
      ['blocks: E A D  and  B F H', 'A sits between E and D, and F between B and H.'],
      ['C in seat 1 → B, D not in 2, 8 or 5', 'Not next to C, and not opposite.'],
      { grid: [['1', '2', '3', '4', '5', '6', '7', '8'], ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'H'], ['C', 'E', 'A', 'D', 'G', 'B', 'F', 'H']], why: 'Two arrangements that keep all the rules.' },
      ['(a) ✗', 'B always has F on one side, so B can’t sit between A and G.'],
      ['(b) ✗', 'In the first, E is opposite C, and not G. So it is not definite.'],
      ['(c) ✗', 'In the first, E is opposite C. In the second, E is opposite B.'],
      { ans: '(d) none of the above' },
    ],
  },
  '2022-A-045': {
    see: 'Start with P and Q. Two facts speak about just these two.',
    paper: [
      ['P + Q = 21,  Q = P − 5', 'Clues 2 and 3.'],
      ['2P = 26 → P = 13', 'Put P − 5 for Q.'],
      ['X = 13 − 5 = 8', 'P has 5 more than X.'],
      ['Z = 8 + 8 = 16', 'Z has 8 more than X.'],
      ['total: 21 + 28 + 16 = 65', 'P and Q are 21, X and Y are 28. So Y alone is not needed.'],
      ['65 × 40 = 2600', '₹40 each.'],
      { ans: '(a) ₹2,600' },
    ],
  },
  '2022-A-046': {
    see: 'Use only the home clock to find the real driving time. Then compare the village clock with it.',
    paper: [
      ['14:30 → 16:00 = 90 min', 'Both times are from the home clock.'],
      ['90 − 25 = 65 min of driving', 'He stayed for 25 minutes.'],
      ['going: t,  coming back: {1.25/2} t = 0.625t', '1.25 times the distance at twice the speed.'],
      ['1.625t = 65 → t = 40', 'Both drives together.'],
      ['14:30 + 40 min = 15:10', 'The right time when he reached the village.'],
      ['village clock 15:15 → 5 min fast', 'It shows more than the right time.'],
      { ans: '(d) 5 minutes fast' },
    ],
  },
  '2022-A-047': {
    see: 'A’s number must be divisible by 2, 3, 4, 5 and 6.',
    paper: [
      ['LCM of 2, 3, 4, 5, 6 = 60', 'The least number for A.'],
      ['A, B, C, D, E, F = 60, 30, 20, 15, 12, 10', 'B gets a half of A, C a third, and so on.'],
      ['15 is odd ✗', 'All must be even. So double everything.'],
      ['60 + 30 + 20 + 15 + 12 + 10 = 147', 'This is option (a), the trap.'],
      ['147 × 2 = 294', 'Now D has 30, and all are even.'],
      { ans: '(c) 294' },
    ],
  },
  '2022-A-048': {
    see: 'Draw the six seats. When you face the centre, your left is the clockwise side.',
    paper: [
      ['1:  B opp C,  D opp E → A opp F', 'The last two must be opposite each other. But the order is not known ✗.'],
      ['2:  F next to B', 'Nothing about A ✗.'],
      { grid: [['seat', '1', '2', '3', '4', '5', '6'], ['clockwise', 'B', 'F', 'D or E', 'C', 'A', 'E or D']], why: 'Use both. F is on B’s left. C is opposite B, and A is opposite F.' },
      ['left of A = seat 6 → D or E', 'We only know that D and E are opposite each other. They can change places.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2022-A-049': {
    see: 'Difference of ages never changes. A ratio with a difference gives both ages.',
    paper: [
      ['1:  mother − Manisha = 24', 'Only the gap. Not enough.'],
      ['2:  3 : 5 after 5 years', 'Only a ratio. Not enough.'],
      ['5 − 3 = 2 parts = 24 → 1 part = 12', 'Together: after 5 years the gap is still 24.'],
      ['Manisha: 3 × 12 − 5 = 31 ✓', '36 after 5 years, so 31 now. One answer.'],
      { ans: '(c) both together' },
    ],
  },
  '2022-A-050': {
    see: 'Six periods. A, F and C go together as one block.',
    paper: [
      ['1:  A F C in 1–3, 2–4, 3–5 or 4–6 ✗', 'The block can stand in many places.'],
      ['2:  B in the 6th', 'Nothing about the third ✗.'],
      ['both:  A F C in 1–3, 2–4 or 3–5', 'B takes the last one.'],
      ['3rd = C, or F, or A', 'It is different in each case.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2022-A-054': {
    see: 'In all 6 numbers, each digit comes twice in each place.',
    paper: [
      ['x = 2 × (A + B + C) × 111 = 222 × (A + B + C)', '100 + 10 + 1 is 111.'],
      ['least: 1 + 2 + 3 = 6', 'Different digits, and none is 0.'],
      ['222 × 6 = 1332 ✓', 'So this is the least x, and it has 4 digits. Statement 1 is right.'],
      ['888 = 222 × 4 ✗', 'Three different digits can’t add up to 4. So x is never a 3-digit number.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2022-A-055': {
    see: 'The digits go down. So once you choose three digits, their order is fixed. Just count the sets.',
    paper: [
      ['smallest 1:  135, 136, 137, 146, 147, 157', 'The next digits must be at least 2 more each time.'],
      ['smallest 2:  246, 247, 257', 'The same.'],
      ['smallest 3:  357', 'The last one.'],
      ['6 + 3 + 1 = 10', 'Each set gives one PIN. For example, 135 gives 531.'],
      { ans: '(c) 10' },
    ],
  },
  '2022-A-056': {
    see: 'If one side is a diameter, the angle at any other point of the circle is 90°.',
    paper: [
      ['8 points → 4 diameters', 'Each diameter joins two opposite points.'],
      ['third corner: 8 − 2 = 6 points', 'Any of the other points.'],
      ['4 × 6 = 24', 'Each choice gives a new triangle, because a triangle has only one diameter as a side.'],
      { ans: '(a) 24' },
    ],
  },
  '2022-A-058': {
    see: 'Break 1261 into primes, and look for them in the product.',
    paper: [
      ['1261 = 13 × 97', '13 × 97 = 1300 − 39.'],
      ['97 is in the product ✓', 'It is one of the numbers.'],
      ['91 = 7 × 13 ✓', 'Here is the 13.'],
      ['so 1261 divides it → 0', 'Both parts are there, so nothing is left.'],
      { ans: '(d) 0' },
    ],
  },
  '2022-A-059': {
    see: '“It is possible” → find one way of cutting.',
    paper: [
      { draw: { w: 220, h: 94, lines: [[10, 10, 210, 10], [210, 10, 210, 86], [210, 86, 10, 86], [10, 86, 10, 10], [90, 10, 90, 86], [170, 10, 170, 86], [170, 48, 210, 48]], text: [[50, 54, '8 × 8'], [130, 54, '8 × 8'], [190, 34, '4 × 4'], [190, 72, '4 × 4']] }, why: 'Two squares of 8 use 16 cm. A strip of 4 × 8 is left, and it is two squares of 4. In all, 4 squares ✓.' },
      ['2:  20 ÷ 5 = 4 → 5 pieces of 4 × 8', 'Cut the length into 5 equal pieces.'],
      ['each cut corner to corner → 5 × 2 = 10 ✓', 'A diagonal halves each piece. So there are 10 equal triangles.'],
      { ans: '(c) both' },
    ],
  },
  '2022-A-060': {
    see: '“Becomes 165% of y” means that y was there and 65% of y was added.',
    paper: [
      ['0.7x = 0.65y', 'What was added is 70% of x, and it is 65% of y.'],
      ['0.7 > 0.65 → x < y', 'The products are equal. So the one with the bigger multiplier is smaller.'],
      ['0.6x = 0.65z', 'The same for z.'],
      ['0.6 < 0.65 → x > z', 'Now x has the smaller multiplier, so x is bigger.'],
      ['z < x < y', 'Join the two.'],
      { ans: '(a) z < x < y' },
    ],
  },
  '2022-A-064': {
    see: 'Two candidates. So Y got what X did not, and the lead is the difference.',
    paper: [
      ['Y: 100 − 56 = 44%', 'No invalid votes, and no NOTA.'],
      ['56 − 44 = 12% = 1440', 'X’s lead.'],
      ['1% = 120 → votes cast = 12000', '1440 ÷ 12 = 120. This is option (b), the trap.'],
      ['12000 = 80% of the list', 'Only 80% voted.'],
      ['12000 ÷ 0.8 = 15000', 'Go back to the full list.'],
      { ans: '(a) 15000' },
    ],
  },
  '2022-A-065': {
    see: 'Same remainder for all → a common multiple + 3.',
    paper: [
      { lcm: [6, 9, 12, 15, 18], why: 'The smallest number that all of them divide.' },
      ['180 × 5 = 900,   180 × 6 = 1080', 'We need more than 1000.'],
      ['1080 + 3 = 1083', 'Add the remainder.'],
      { ans: '(c) 1083' },
    ],
  },
  '2022-A-067': {
    see: '“Can be” → one example for each. Remember that 2 is an even prime.',
    paper: [
      ['1:  3 × 9 = 27, odd ✓', 'Take both odd.'],
      ['2:  {6/2} = 3, prime ✓', 'q = 6 and p = 2.'],
      ['3:  2 + 9 = 11, prime ✓', 'Use p = 2, so that the sum is odd.'],
      { ans: '(d) 1, 2 and 3' },
    ],
  },
  '2022-A-068': {
    see: 'For each pair of hands, find how much one gains on the other.',
    paper: [
      ['1:  at 3:00 the gap is 3 × 30 = 90', 'The hour hand is 90° ahead.'],
      ['{90/5.5} ≈ 16.4 min ✓', 'The minute hand gains 5.5° a minute. So they meet between 3:16 and 3:17.'],
      ['2:  the second hand goes round once every minute', 'So it passes the minute hand about once each minute.'],
      ['at 4:58 the minute hand is near 58', 'The second hand reaches it after about 59 seconds, just before 4:59 ✓.'],
      { ans: '(c) both' },
    ],
  },
  '2022-A-069': {
    see: 'Both containers have 100 ml again at the end. So what one lost in milk, it got in water.',
    paper: [
      ['Y after the first step: 100 water + 20 milk = 120', '20 ml of milk comes in.'],
      ['20 ml taken back has {1/6} milk', '20 of the 120 is milk. So 3.3 ml of milk and 16.7 ml of water go back.'],
      ['X: 80 + 3.3 = 83.3 milk', 'In 100 ml.'],
      ['Y: 100 − 16.7 = 83.3 water', 'In 100 ml.'],
      ['m = n', 'The two are always equal. The water in X took the place of just as much milk.'],
      { ans: '(a) m = n' },
    ],
  },
  '2022-A-074': {
    see: 'Count how many 3s are in the numbers from 1 to 15.',
    paper: [
      ['3, 6, 9, 12, 15 → 5', 'Each of these has at least one 3.'],
      ['9 = 3 × 3 → 1 more', '9 has a second 3.'],
      ['5 + 1 = 6', 'So 3⁶ divides the product, and no higher power does.'],
      { ans: '(b) 6' },
    ],
  },
  '2022-A-076': {
    see: 'The vowel is first and the consonant is last. So the digit is in the middle.',
    paper: [
      { slots: ['5', '9', '21'], under: ['vowel', 'digit', 'consonant'], why: '5 vowels, 9 digits without 0, and 26 − 5 = 21 consonants.' },
      ['5 × 9 × 21 = 945', 'Every choice goes with every other, so multiply.'],
      { ans: '(c) 945' },
    ],
  },
  '2022-A-077': {
    see: 'Count all the ways, and then take away the bad ones. A row is bad if it has only tea.',
    paper: [
      ['9 = 3 rows × 3 columns', 'Equal numbers of rows and columns.'],
      ['all: {9 × 8 × 7/3 × 2 × 1} = 84', 'Choose 3 of the 9 places for tea.'],
      ['bad: all 3 teas in one row → 3 ways', 'Only then does a row have no coffee. There are 3 rows.'],
      ['84 − 3 = 81', 'Take the bad ones away.'],
      { ans: '(d) 81' },
    ],
  },
  '2022-A-079': {
    see: 'Only X and Y have to be filled.',
    paper: [
      ['X: 9 choices', '1 to 9.'],
      ['Y: 8 choices', 'It must be different from X, and not 0.'],
      ['9 × 8 = 72', 'Multiply.'],
      { ans: '(a) 72' },
    ],
  },
  '2022-A-080': {
    see: 'Average × number = total. Then see what happens to B.',
    paper: [
      ['A + B + C = 3 × 40 = 120', 'The first total.'],
      ['B + D + E = 3 × 42 = 126', 'The second total.'],
      ['120 + 126 = 246', 'If you add them, B is counted twice.'],
      ['F = B', 'So the second B can stand for F. Then we have all six people, once each.'],
      ['{246/6} = 41', 'The average of the six.'],
      { ans: '(c) 41 kg' },
    ],
  },
}
