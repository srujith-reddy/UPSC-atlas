// Solved CSAT 2019: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2019-A-009': {
    see: 'Count the 5s place by place: units, tens, hundreds.',
    paper: [
      ['write 000 to 999', 'These are 1000 numbers of three digits. The zeros in front change nothing, and 1000 itself has no 5.'],
      ['units: {1000/10} = 100', 'Each of the ten digits comes equally often in a place.'],
      ['tens: 100,   hundreds: 100', 'The same for the other two places.'],
      ['100 + 100 + 100 = 300', 'A number like 55 is counted twice, and that is right, because we count digits and not numbers. (271 is how many numbers have a 5.)'],
      { ans: '(c) 300' },
    ],
  },
  '2019-A-010': {
    see: '32 small cubes and 4 big ones. First find the size of the full cube.',
    paper: [
      ['4 × 4 × 4 = 64 = 32 + 4 × 8', 'If a small cube is 1 unit, a big one of 2 × 2 × 2 has 8 units. So the full cube is 4 units long.'],
      { draw: { w: 130, h: 130, lines: [[15, 15, 115, 15], [115, 15, 115, 115], [115, 115, 15, 115], [15, 115, 15, 15], [15, 40, 115, 40], [15, 90, 115, 90], [65, 40, 65, 90], [40, 15, 40, 40], [65, 15, 65, 40], [90, 15, 90, 40], [40, 90, 40, 115], [65, 90, 65, 115], [90, 90, 90, 115]], label: 'Front view: small, big, small layers' }, why: 'Front view. The big cubes have no blue. So blue is on top and at the bottom, and the four big cubes lie in the middle.' },
      ['top layer: 16 small,   bottom layer: 16 small', 'Together 32 ✓.'],
      ['only one face painted: the middle 4 of a layer', 'In a 4 × 4 layer, the cubes at the edge also have a side face painted. 2 × 2 = 4 are inside.'],
      ['4 + 4 = 8', 'Two layers. The big cubes are at the corners, so they have two painted faces each.'],
      { ans: '(c) 8' },
    ],
  },
  '2019-A-011': {
    see: 'The 60% is of A. But the question asks for a percentage of A + B.',
    paper: [
      ['A = 100,   B = 60', 'Placing B adds 60% of A’s weight.'],
      ['A + B = 160', 'The new total.'],
      ['{60/160} = 0.375 = 37.5%', 'B is removed, so 60 out of 160 goes away.'],
      { ans: '(d) 37.5%' },
    ],
  },
  '2019-A-012': {
    see: 'A 5th Monday or a 5th Thursday can come only on the last days of a month.',
    paper: [
      ['5th day of its kind → on the 29th or 30th', 'April and November have 30 days. Four full weeks end on the 28th.'],
      ['29 Nov = Thursday or 30 Nov = Thursday', 'Two cases. April will decide.'],
      ['30 April to 30 Nov = 31 + 30 + 31 + 31 + 30 + 31 + 30 = 214', 'May to November.'],
      ['214 = 7 × 30 + 4', 'So a date in November is 4 days later in the week than the same date in April.'],
      ['30 April Monday → 30 Nov Friday → 29 Nov Thursday ✓', 'It fits. With 29 April as Monday, 29 Nov is a Friday, and the last Thursday is the 28th ✗.'],
      ['29 Nov + 21 days = 20 Dec → Thursday', '21 days are exactly 3 weeks.'],
      { ans: '(b) Thursday' },
    ],
  },
  '2019-A-013': {
    see: 'Draw the circles, and try to break each conclusion.',
    paper: [
      { draw: { w: 270, h: 100, circles: [[44, 50, 34], [98, 50, 34], [152, 50, 34], [228, 50, 34]], text: [[38, 55, 'rats'], [98, 55, 'cats'], [156, 55, 'dogs'], [228, 55, 'cows']] }, why: 'Only dogs and cows must stay apart. All the others may touch or not.' },
      ['I  no cow is a cat ✗', 'The cow circle may cross the cats outside the dogs.'],
      ['II  no dog is a rat ✗', 'Dogs may cross the rats.'],
      ['III  some cats are rats ✓', 'It is statement 1, turned round.'],
      { ans: '(c) only III' },
    ],
  },
  '2019-A-015': {
    see: 'Football and cricket → divisible by 4 and by 6 → by their LCM.',
    paper: [
      { lcm: [4, 6], why: 'Not 4 × 6 = 24, because 4 and 6 share a 2.' },
      ['12, 24, 36, 48, 60, 72, 84, 96', 'Multiples of 12 up to 100.'],
      ['8 numbers', 'Quick way: 100 ÷ 12 is 8 and something.'],
      { ans: '(b) 8' },
    ],
  },
  '2019-A-017': {
    see: '₹9000 is 75% of the price. So go from 75% to 100%.',
    paper: [
      ['75% = 9000 → 25% = 3000', '25% is one third of 75%.'],
      ['price = 9000 + 3000 = 12000', '75% + 25%.'],
      ['9000 + 2000 = 11000', 'What he has after borrowing.'],
      ['11000 < 12000', '₹1000 is still missing.'],
      { ans: '(a) still not enough' },
    ],
  },
  '2019-A-019': {
    see: 'Only the totals are known. So take both persons together.',
    paper: [
      ['1300 + 1500 = 2800', 'The money for 10 balls and 10 rackets.'],
      ['1 racket = 3 balls → 10 rackets = 30 balls', 'Change all into balls.'],
      ['10 + 30 = 40 balls = 2800', 'Now there is just one unknown.'],
      ['{2800/40} = 70', 'The price of a ball. This is option (a), the trap.'],
      ['70 × 3 = 210', 'A racket costs three times as much.'],
      { ans: '(c) ₹210' },
    ],
  },
  '2019-A-020': {
    see: '“At least” → put as many as possible into the other group. What is left must be Indian.',
    paper: [
      ['100 − 70 = 30 not Indian', 'The other group.'],
      ['1:  60 − 30 = 30 ✓', 'Even if all 30 of them are vegetarian, 30 more vegetarians must be Indian.'],
      ['100 − 60 = 40 non-vegetarian', 'For the second statement.'],
      ['2:  40 − 30 = 10 ✓', 'Even if all 30 are non-vegetarian, 10 more must be Indian.'],
      { ans: '(c) both' },
    ],
  },
  '2019-A-029': {
    see: 'Four colours are used on five floors. So exactly one colour comes twice.',
    paper: [
      ['3:  I = red, V = red', 'Red is the colour that comes twice.'],
      ['II, III, IV = the other three colours, once each', 'All four colours must be used. So no two neighbours are the same ✓. Statement 3 is enough alone.'],
      ['1:  II, III, IV different', 'But I may have the colour of II ✗.'],
      ['2:  II and IV different', 'But III may have the colour of II ✗.'],
      ['1 + 2 ✗', 'Statement 2 is already inside statement 1, so it adds nothing.'],
      { ans: '(b) only statement 3' },
    ],
  },
  '2019-A-031': {
    see: '10% stayed in the hotel. So 90% went out, for one or for both.',
    paper: [
      ['80 + 50 − 90 = 40', 'Those who did both are counted twice. So the extra is “both”.'],
      { venn: { names: ['Shopping', 'Sightseeing'], n: [40, 40, 10], out: '10' }, why: 'Only shopping is 80 − 40 = 40. Only sightseeing is 50 − 40 = 10.' },
      ['1:  both = 40% ✓', 'It is right.'],
      ['2:  only shopping = 40%, not 20% ✗', 'It is wrong.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2019-A-032': {
    see: 'The question asks what can NOT be concluded. So look for gaps in the facts.',
    paper: [
      ['not cricket → football → two-wheeler', 'This is all that we know. It is about the 40% who don’t play cricket.'],
      ['cricketers: football? two-wheeler?', 'Nothing is said. They may play football too, and they may have a two-wheeler.'],
      ['1:  60% have no two-wheeler', 'Can’t be concluded.'],
      ['2:  no cricketer has one', 'Can’t be concluded.'],
      ['3:  cricketers don’t play football', 'Can’t be concluded.'],
      { ans: '(d) 1, 2 and 3' },
    ],
  },
  '2019-A-033': {
    see: 'Write the number as 10a + b and the reverse as 10b + a.',
    paper: [
      ['7(10a + b) = 4(10b + a)', 'Cross-multiply 4 : 7.'],
      ['70a + 7b = 40b + 4a', 'Open the brackets.'],
      ['66a = 33b → b = 2a', 'So the second digit is twice the first.'],
      ['12, 24, 36, 48', 'a can be 1, 2, 3 or 4. With 5, b would be 10.'],
      { ans: '(b) 4' },
    ],
  },
  '2019-A-034': {
    see: '“5% less than A” → the 20 marks are 5% of A.',
    paper: [
      ['5% of A = 20', 'The gap, told in two ways.'],
      ['A = 20 × 20 = 400', '5% goes into 100% twenty times. This is option (c), the trap.'],
      ['B = 400 − 20 = 380', 'The question asks for B.'],
      { ans: '(b) 380' },
    ],
  },
  '2019-A-035': {
    see: '“After a gap of 2 days” → every 3rd day. So add 1 to each gap.',
    paper: [
      ['Seeta: 1, 4, 7, 10, 13', 'She swims on the 1st, stays away on the 2nd and 3rd, and swims on the 4th.'],
      ['Geeta: 1, 5, 9, 13', 'Three days without, so every 4th day.'],
      ['first common date: 13', 'LCM of 3 and 4 is 12, and 1 + 12 = 13.'],
      ['with 2 and 3: 1 + 6 = 7', 'This wrong reading gives option (a).'],
      { ans: '(d) 13th January' },
    ],
  },
  '2019-A-037': {
    see: 'x is at least 25 and y is at most 40. So y − x is largest at these ends.',
    paper: [
      ['most of y − x = 40 − 25 = 15', 'The biggest y and the smallest x. So y − x is never more than 15 ✓.'],
      ['x = 25, y = 40 ✗ (a)', 'Here x is smaller than y.'],
      ['x = 30, y = 30 ✗ (b)', 'y − x is 0 here, and it can never be more than 15.'],
      ['x = 25, y = 0 ✗ (d)', 'x + y is only 25.'],
      { ans: '(c) y − x is at most 15' },
    ],
  },
  '2019-A-038': {
    see: 'Find all the ages now. Then go back to the marriage.',
    paper: [
      ['Ena = 13,   mother = 13 + 24 = 37', 'She is 24 years older than Ena.'],
      ['father = 37 + 3 = 40', 'The mother is 3 years younger than the father.'],
      ['marriage: 13 + 4 = 17 years ago', 'Ena was born 4 years after it.'],
      ['40 − 17 = 23', 'The father’s age at that time.'],
      { ans: '(b) 23 years' },
    ],
  },
  '2019-A-039': {
    see: 'The money is the same. So take an easy amount.',
    paper: [
      ['money = 8 × 100 = 800', 'Let one handset cost ₹100 at first.'],
      ['new price = {800/10} = 80', 'The same money buys 10 now.'],
      ['100 − 80 = 20 → 20%', 'The discount is on the old price of 100.'],
      ['{2/8} = 25% ✗', 'This is how many more he gets, and not the discount. It is option (c).'],
      { ans: '(b) 20%' },
    ],
  },
  '2019-A-050': {
    see: 'Proper fraction → below 1. Try one with easy numbers.',
    paper: [
      ['{1/2} → {1 + 1/2 + 1} = {2/3}', 'Add 1 to the top and the bottom.'],
      ['0.5 → 0.67, bigger', 'The fraction grows.'],
      ['gap to 1:  {1/2} → {1/3}', 'The difference between bottom and top stays the same, but the bottom gets bigger. So the gap always shrinks.'],
      { ans: '(b) always greater' },
    ],
  },
  '2019-A-051': {
    see: 'All the numbers are squares. So write what is being squared.',
    paper: [
      ['2², 14², 4², 12², 6², 10², 8², X', '196 = 14², 144 = 12² and so on.'],
      ['places 1, 3, 5, 7: 2, 4, 6, 8', 'These go up by 2.'],
      ['places 2, 4, 6, 8: 14, 12, 10, 8', 'These go down by 2.'],
      ['X = 8² = 64', 'X is in the 8th place.'],
      { ans: '(b) 64' },
    ],
  },
  '2019-A-052': {
    see: 'First take away those who read neither.',
    paper: [
      ['15 − 3 = 12', 'These read at least one language.'],
      ['7 + 8 − 12 = 3', 'Those who read both are counted twice.'],
      { venn: { names: ['French', 'English'], n: [4, 3, 5], out: '3' }, why: 'Only French is 7 − 3, and only English is 8 − 3.' },
      ['4 + 5 = 9', 'Exactly one language.'],
      { ans: '(b) 9' },
    ],
  },
  '2019-A-054': {
    see: 'There are 15 places. Try blocks of 5.',
    paper: [
      { grid: [['c', '?', 'a', 'c', 'c'], ['a', 'a', '?', 'a', 'a'], ['?', 'b', 'c', '?', 'b']], why: 'In each block, one letter comes four times, with another letter in the middle.' },
      ['c c a c c', 'So the first blank is c.'],
      ['a a b a a', 'The middle letter is the next one in a, b, c. In the first block, after c comes a. So here b.'],
      ['b b c b b', 'After b comes c ✓. Both blanks are b.'],
      ['blanks: c, b, b, b', 'Read them in order.'],
      { ans: '(b) cbbb' },
    ],
  },
  '2019-A-056': {
    see: 'Fix the number of ₹50 notes. Then count the ₹10 notes. The ₹1 notes fill the rest.',
    paper: [
      ['no 50:  tens 0 to 10 → 11 ways', '107 has room for at most 10 tens.'],
      ['one 50:  57 left, tens 0 to 5 → 6 ways', '107 − 50 = 57.'],
      ['two 50s:  7 left, no ten → 1 way', '107 − 100 = 7.'],
      ['11 + 6 + 1 = 18', 'The ₹1 notes are never a choice, because they only fill what is left.'],
      { ans: '(c) 18' },
    ],
  },
  '2019-A-057': {
    see: 'Both are together at 30 m. So draw from there, and keep East and North separately.',
    paper: [
      { path: [['N', 2, '2'], ['E', 12, '12']], start: 'O', end: 'A', why: 'O is the point where they part, facing East. A’s left is North, and then his right is East.' },
      { path: [['S', 8, '8'], ['E', 4, '4'], ['S', 5, '5']], start: 'O', end: 'B', why: 'B’s right is South. Then his left is East, and his right is South again.' },
      ['East gap: 12 − 4 = 8', 'Both went to the East.'],
      ['North–South gap: 2 + 8 + 5 = 15', 'One went up and the other down. So add.'],
      ['8² + 15² = 64 + 225 = 289 = 17²', 'Pythagoras. The first 30 m are not needed.'],
      { ans: '(b) 17 m' },
    ],
  },
  '2019-A-058': {
    see: 'pq is odd only when both are odd.',
    paper: [
      ['S1:  3 and 5 → 15 odd,   2 and 3 → 6 even', '2 is a prime too. Two answers, so not enough.'],
      ['S2:  sum is odd → one odd, one even', 'Two odds or two evens give an even sum.'],
      ['odd × even = even → answer is a sure “no”', 'A clear “no” is also an answer ✓.'],
      { ans: '(b) S2 alone' },
    ],
  },
  '2019-A-060': {
    see: 'Write it as a column sum. Then use the rule for 3.',
    paper: [
      { col: [' 136', '+5B7', ' 7A3'], carry: '11 ', why: '6 + 7 = 13, so a 1 is carried. In the hundreds, 1 + 5 is 6 but we need 7. So another 1 is carried.' },
      ['1 + 3 + B = 10 + A → A = B − 6', 'The tens column.'],
      ['7 + A + 3 = 10 + A divisible by 3 → A = 2, 5, 8', 'The sum of the digits must be a multiple of 3.'],
      ['A = B − 6 is at most 3 → A = 2', 'B is one digit, at most 9.'],
      ['B = 2 + 6 = 8', 'Check: 136 + 587 = 723 ✓.'],
      { ans: '(d) 8' },
    ],
  },
  '2019-A-068': {
    see: 'B, D, F … are small. These are the letters in the even places.',
    paper: [
      ['second half starts with July', 'January to June is the first half.'],
      { grid: [['J', 'U', 'L', 'Y'], ['10', '21', '12', '25'], ['small', 'capital', 'small', 'capital']], why: 'Even place → small letter. Odd place → capital.' },
      ['jUlY', 'Write it.'],
      { ans: '(d) jUlY' },
    ],
  },
  '2019-A-069': {
    see: 'Find the first piece. Then write the other two with one unknown.',
    paper: [
      ['{3 + 5 + 7/3} = 5', 'The odd primes of one digit. 2 is not odd, and 9 is not a prime.'],
      ['second = 5 + {t/3}', 't is the third piece.'],
      ['t = 5 + 5 + {t/3}', 'The third is as long as the other two together.'],
      ['{2/3} of t = 10 → t = 15', 'Take t/3 to the left.'],
      ['15 + 15 = 30', 'The other two together are also 15. So the sheet is twice the third piece.'],
      { ans: '(d) 30 units' },
    ],
  },
  '2019-A-070': {
    see: 'Go to every 5, and look at its left and its right.',
    paper: [
      ['1 ((5)) 7 ✓', 'Not after 3, and before 7.'],
      ['3 5 7 ✗', 'It comes after a 3.'],
      ['3 5 7 ✗', 'The last one also comes after a 3.'],
      ['only 1', 'Count the ticks.'],
      { ans: '(a) 1' },
    ],
  },
  '2019-A-071': {
    see: 'F is the father of D. So F is also the father of B, because B and D are siblings.',
    paper: [
      { tree: { nodes: { E: [0, 0, 'f'], F: [1, 0, 'm'], G: [2.2, 0, 'f'], B: [0, 1, 'm'], D: [1, 1, 'm'], C: [2.2, 1, 'm'], A: [0, 2, 'f'] }, couples: [['E', 'F']], kids: [['E', ['B', 'D']], ['G', ['C']], ['B', ['A']]] }, why: 'G is F’s sister-in-law, so C, the cousin, is G’s child. A is B’s daughter.' },
      ['women: A, G and one more → E', 'Only E has no place yet. The missing person is F’s wife.'],
      ['1  wife of F ✓', 'From the tree.'],
      ['2  grandmother of A ✓', 'A is the daughter of her son B.'],
      ['3  aunt of C ✓', 'C is the cousin of her sons.'],
      { ans: '(d) 1, 2 and 3' },
    ],
  },
  '2019-A-072': {
    see: 'A cube can be turned. So only count what looks different after turning. Go by the number of black faces.',
    paper: [
      ['0 black: 1,   6 black: 1', 'All white, or all black.'],
      ['1 black: 1,   5 black: 1', 'You can turn the one face to the top. So there is just one way.'],
      ['2 black: 2,   4 black: 2', 'The two faces are next to each other, or opposite. With 4 black, look at the 2 white ones.'],
      ['3 black: 2', 'All three meet at a corner, or they go in a row round the cube.'],
      ['1 + 1 + 1 + 1 + 2 + 2 + 2 = 10', 'Add them.'],
      { ans: '(b) 10' },
    ],
  },
  '2019-A-073': {
    see: 'Natural numbers start from 1. Put 6 balls in a line, and cut it in two places.',
    paper: [
      ['● | ● | ● | ● | ● | ●', '6 balls have 5 gaps between them.'],
      ['choose 2 of the 5 gaps → {5 × 4/2} = 10', 'Two cuts make three parts, and no part is empty.'],
      ['check: x = 1 → 4,  2 → 3,  3 → 2,  4 → 1', 'For x = 1, y + z = 5 has 4 ways, and so on. 4 + 3 + 2 + 1 = 10 ✓.'],
      { ans: '(d) 10' },
    ],
  },
  '2019-A-077': {
    see: 'B is last. So who is first?',
    paper: [
      ['C first → E last ✗', 'But here B is the last. So C is not the first.'],
      ['F first, B last', 'The other rule fits.'],
      ['C > A,  D > A,  D and A side by side', '“Close competitors” → nobody is between them.'],
      ['so C > D > A', 'C is above A, and can’t come between D and A.'],
      ['F E C D A B,   F C E D A B,   F C D E A ✗', 'E has a free place, but not between D and A.'],
      ['C is 2nd or 3rd', 'Third if E is above C, and second if not.'],
      { ans: '(d) second or third' },
    ],
  },
  '2019-A-078': {
    see: 'E is third, so E is not last. This tells who is first.',
    paper: [
      ['E not last → C not first → F first, B last', 'C at the top would put E at the bottom.'],
      ['F _ E _ _ B', 'Fill what is known.'],
      ['C > D > A, with D and A together', 'D and A need two places side by side. So they go to 4 and 5.'],
      ['F C E D A B', 'C takes the second place.'],
      ['C > E ✓', 'A is fifth and D is fourth, so (c) and (d) are wrong.'],
      { ans: '(b) C gets more marks than E' },
    ],
  },
  '2019-A-079': {
    see: 'Turn both statements into signs, with S, M and R for the weights.',
    paper: [
      ['S1:  2S < M and 2S < R', 'Sohan is less than half of each.'],
      ['S2:  2R > M and 2R > S', 'Rohan is more than half of Mohan.'],
      ['S = 10, M = 30, R = 25 ✓ → M greatest', '20 < 30, 20 < 25 and 50 > 30. Everything fits.'],
      ['S = 10, M = 25, R = 30 ✓ → R greatest', 'This fits too. So we can’t say who is the greatest.'],
      { ans: '(d) cannot be determined' },
    ],
  },
  '2019-A-080': {
    see: 'Now the least. Look at S1 again.',
    paper: [
      ['2S < M and 2S < R', 'Even twice Sohan’s weight is less than each of the other two.'],
      ['so S < M and S < R', 'Then S itself is certainly less.'],
      ['Sohan is the least ✓', 'S2 is not needed.'],
      { ans: '(b) Sohan is least' },
    ],
  },
}
