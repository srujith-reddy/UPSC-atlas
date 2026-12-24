// Solved CSAT 2021: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2021-A-005': {
    see: 'The remainder on dividing by 10 is just the last digit. And last digits of powers repeat.',
    paper: [
      ['3¹ → 3,   3² → 9,   3³ → 7,   3⁴ → 1', 'Keep only the last digit, and multiply by 3 each time.'],
      ['then 3, 9, 7, 1 again', 'After a 1 we are back at the start. So the pattern has 4 steps.'],
      ['2019 = 4 × 504 + 3', 'Take out the full rounds of 4. 3 steps are left.'],
      ['3rd in the pattern → 7', '3²⁰¹⁹ ends like 3³.'],
      { ans: '(c) 7' },
    ],
  },
  '2021-A-006': {
    see: '1001 = 7 × 11 × 13. So cut the number into groups of three, and take them with − and + in turn.',
    paper: [
      ['37 | 981 | 25P | 369', 'Cut from the right, three digits at a time.'],
      ['369 − 25P + 981 − 37', 'Start at the right, with signs + − + −. If 7 divides this, it divides the full number.'],
      ['369 − 250 + 981 − 37 = 1063', '25P is 250 + P. Do the known part first.'],
      ['so 1063 − P must be divisible by 7', 'P was in the group with the minus.'],
      ['1063 = 7 × 151 + 6', '6 is too much.'],
      ['P = 6 → 1057 ✓', 'Take away 6, and it divides exactly.'],
      { ans: '(b) 6' },
    ],
  },
  '2021-A-007': {
    see: 'Petrol stops rising after day 100. So check whether they meet before that or after.',
    paper: [
      ['before: 80 + 0.1m = 69 + 0.15m', 'Both on the same day m.'],
      ['11 = 0.05m → m = 220 ✗', 'This is after day 100, so the petrol rule does not hold any more.'],
      ['after day 100: petrol = 80 + 0.1 × 100 = 90', 'It stays at ₹90.'],
      ['69 + 0.15n = 90 → 0.15n = 21 → n = 140', 'Day 140 of the year.'],
      ['31 + 28 + 31 + 30 = 120', 'January to April. 2021 is not a leap year.'],
      ['140 − 120 = 20 → 20th May', 'The 20th day of the next month.'],
      { ans: '(b) 20th May' },
    ],
  },
  '2021-A-008': {
    see: 'Test the options with n = 0 and n = 12. We know both answers.',
    paper: [
      ['n = 0 → 50,   n = 12 → 100', 'It starts at 50 and doubles in 12 years.'],
      ['(a) n = 0 → 12 ✗', 'It must be 50.'],
      ['(b) n = 12 → 50 + 144 = 194 ✗', 'It must be 100.'],
      ['(c) n = 12 → 2¹⁴⁴ ✗', 'Far too big. Here it doubles 12 times in a year.'],
      ['(d) n = 12 → 50 × 2 = 100 ✓', 'n ÷ 12 tells how many times it has doubled.'],
      { ans: '(d) P = 50 (2)^(n/12)' },
    ],
  },
  '2021-A-009': {
    see: 'Only percentages. So take 100 students and fill a table.',
    paper: [
      { grid: [['', 'Girls', 'Boys', 'Total'], ['Indian', '18', '42', '60'], ['Foreign', '32', '8', '40'], ['Total', '50', '50', '100']], why: '30% of 60 Indians is 18 girls. All the girls are 50, so 50 − 18 = 32 are foreign. The rest comes by subtraction.' },
      ['{8/40} = 0.2 = 20%', '“Of foreign students” → divide by 40, and not by 100.'],
      { ans: '(d) 20%' },
    ],
  },
  '2021-A-016': {
    see: 'Write the height after each hit, and stop when it goes below 50 cm.',
    paper: [
      ['150 × {4/5} = 120', 'Hit 1. Work in cm.'],
      ['120 × {4/5} = 96', 'Hit 2.'],
      ['96 × {4/5} = 76.8', 'Hit 3.'],
      ['76.8 × {4/5} = 61.44', 'Hit 4. Still above 50.'],
      ['61.44 × {4/5} = 49.152', 'Hit 5. Now it is below 50, so the bouncing is taken to end here.'],
      ['be careful: 6 is also an option', 'If the last small bounce of 49 cm is counted, the ball lands once more. The wording is not clear, but the UPSC key counts 5.'],
      { ans: '(b) 5' },
    ],
  },
  '2021-A-019': {
    see: 'Fix the hundreds digit. Then the other two must make up the rest.',
    paper: [
      ['7 _ _ → rest 3: 703, 712, 721, 730 → 4', '10 − 7 = 3.'],
      ['8 _ _ → rest 2: 802, 811, 820 → 3', '10 − 8 = 2.'],
      ['9 _ _ → rest 1: 901, 910 → 2', '10 − 9 = 1.'],
      ['1000 → 1 ✗', 'Its digits add up to only 1.'],
      ['4 + 3 + 2 = 9', 'Add them.'],
      { ans: '(d) 9' },
    ],
  },
  '2021-A-025': {
    see: 'Three facts about each book. Make a table.',
    paper: [
      { grid: [['', 'P', 'Q', 'R', 'S', 'T', 'U', 'V'], ['blue?', '', '✓', '✓', '', '✓', '', ''], ['old?', '✓', '✓', '✓', '', '✓', '', '✓'], ['Gazetteer?', '', '✓', '', '', '✓', '✓', '✓']], why: 'S and U are new, so the rest are old. P, R and S are law reports, so the rest are Gazetteers.' },
      ['three ticks: Q and T', 'We need blue, old and Gazetteer together. R is blue and old, but it is a law report.'],
      { ans: '(c) Q and T' },
    ],
  },
  '2021-A-026': {
    see: 'Two sequences are mixed. Write the odd and the even places separately.',
    paper: [
      ['odd: 3, 7, 13, 21, 31, 43', '1st, 3rd, 5th … terms.'],
      ['+4, +6, +8, +10, +12', 'The steps grow by 2.'],
      ['even: 2, 4, 10, 18, 28, 40', '2nd, 4th, 6th … terms.'],
      ['+2, +6, +8, +10, +12', 'The first step should be +4, as in the other one.'],
      ['4 − 4 = 0', 'From the 4 onwards everything is right. So the 2 is wrong, and it should be 0.'],
      { ans: '(a) 0' },
    ],
  },
  '2021-A-027': {
    see: 'Every entry has a number and a letter. Treat them separately.',
    paper: [
      ['letters: B A C,   C B A,   A C ?', 'Each row has A, B and C once. So the missing letter is B.'],
      ['7 + 3 = 10', 'Row 1: first + third = middle.'],
      ['3 + 6 = 9 ✓', 'Row 2 follows the same rule.'],
      ['10 + 3 = 13', 'Row 3: so the missing number is 3.'],
      { ans: '(c) 3B' },
    ],
  },
  '2021-A-028': {
    see: 'It goes down and then up quickly. So look at multiplication, not addition.',
    paper: [
      ['{4/8} = 0.5,   {6/4} = 1.5,   {15/6} = 2.5', 'Divide each term by the one before. The multiplier grows by 1.'],
      ['5 × 0.5 = 2.5', 'A. Use the same multipliers on the second sequence.'],
      ['2.5 × 1.5 = 3.75', 'B.'],
      ['3.75 × 2.5 = 9.375', 'C.'],
      { ans: '(c) 9.375' },
    ],
  },
  '2021-A-029': {
    see: 'Y’s speed changes every hour. So add hour by hour. Test the 5 hours that is given.',
    paper: [
      ['X: 1.5 × 5 = 7.5 km', 'The speed is the same all the time.'],
      ['Y: 1 + 1.25 + 1.5 + 1.75 + 2 = 7.5 km', 'In each hour Y goes 0.25 km more.'],
      ['7.5 + 7.5 = 15 ✓', 'Together they cover the full distance. So they meet after 5 hours.'],
      ['7.5 is half of 15 ✓', 'Both walked the same distance, so they meet midway.'],
      { ans: '(c) both' },
    ],
  },
  '2021-A-030': {
    see: '60% overall is the average of the six papers. So find the average on the scale of the ratio.',
    paper: [
      ['5 + 6 + 7 + 8 + 9 + 10 = 45', 'Take the ratio numbers as the marks.'],
      ['{45/6} = 7.5', 'The average paper. All papers have the same maximum, so 7.5 stands for 60%.'],
      ['5, 6, 7 are below 7.5', 'These three papers are below 60%.'],
      { ans: '(b) 3' },
    ],
  },
  '2021-A-036': {
    see: 'Non-zero digits which are multiples of 3: only 3, 6 and 9.',
    paper: [
      ['3 digits → 6 numbers', '3 × 2 × 1. Each digit comes twice in each place.'],
      ['S = 2 × (3 + 6 + 9) × 111 = 3996', 'Hundreds, tens and units together are 111.'],
      ['3996 = 222 × 18', 'Keep it as a product. It is easier to divide.'],
      ['222 = 74 × 3 ✓', 'So 74 divides S.'],
      ['18 = 9 × 2 ✓', 'So 9 divides S.'],
      { ans: '(c) both' },
    ],
  },
  '2021-A-037': {
    see: 'Every student of A has less than every student of B: 21 is below 22.',
    paper: [
      ['1:  B gets four scores of 21 or less', 'All of B had 22 or more, so B’s average was at least 22.'],
      ['lower scores come in → average falls ✓', 'Always.'],
      ['2:  A loses four students', 'It depends on who goes.'],
      ['the four best go → A’s average falls ✗', 'So “definitely increase” is wrong.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2021-A-038': {
    see: 'There are 40 students. So if you know Seema’s place from the bottom, you know it from the top.',
    paper: [
      ['1:  31 + 4 = 35th from the bottom', 'Priya is 4 below Seema. So Seema is 4 higher.'],
      ['40 − 35 + 1 = 6th from the top ✓', '+ 1, because Seema is counted from both sides.'],
      ['2:  37 − 2 = 35th from the bottom', 'Ena is 2 above Seema.'],
      ['the same 6th ✓', 'So each statement is enough.'],
      { ans: '(c) either alone' },
    ],
  },
  '2021-A-039': {
    see: 'Write the statements as > signs, and see who is still missing.',
    paper: [
      ['1:  A, D > B, E, F, and none of these is the heaviest', 'Someone else is heavier. But C is not named here, so we are not told anything about C.'],
      ['2:  C > A > D', 'B and E are not named. Not enough.'],
      ['both:  C > A > D > B, E', 'Now all five are in one chain. So C is the heaviest ✓.'],
      ['be careful with (a)', 'If you take it that only these six people exist, statement 1 alone also points to C. The UPSC key does not take that for granted.'],
      { ans: '(c) both together' },
    ],
  },
  '2021-A-040': {
    see: 'Only the places up to about 20 matter. So write out just those.',
    paper: [
      { grid: [['1–4', '5–8', '9–12', '13–16', '17–20'], ['DCBA', 'HGFE', 'LKJI', 'PONM', 'TSRQ']], why: 'Turn each group of four round.' },
      ['13 + 4 = 17', 'The fourth letter to the right of the 13th.'],
      ['17th = T', 'It is the first of the last group. The change of Y and Z is not needed.'],
      { ans: '(b) T' },
    ],
  },
  '2021-A-047': {
    see: 'If you know the day of one date, you know them all. So which statement gives a date?',
    paper: [
      ['1:  last day = Wednesday', 'But is it the 28th, 29th, 30th or 31st? Not told.'],
      ['28th Wed → 14th Wed,   30th Wed → 14th Mon ✗', 'Two different answers. Not enough.'],
      ['2:  17th = Saturday', 'A clear date.'],
      ['17 − 14 = 3 days back → Wednesday ✓', 'Friday, Thursday, Wednesday.'],
      { ans: '(b) statement 2 alone' },
    ],
  },
  '2021-A-049': {
    see: 'Two “some” statements never give anything sure about the two ends.',
    paper: [
      { draw: { w: 230, h: 100, circles: [[50, 50, 38], [115, 50, 38], [180, 50, 38]], text: [[38, 54, 'greens'], [115, 54, 'blues'], [192, 54, 'blacks']] }, why: 'One picture: greens and blacks don’t touch. So conclusion 1 is not sure, and 3 and 4 fail.' },
      { draw: { w: 170, h: 100, circles: [[62, 40, 34], [108, 40, 34], [85, 66, 30]], text: [[46, 34, 'greens'], [124, 34, 'blacks'], [85, 86, 'blues']] }, why: 'Another picture: they cross. So conclusion 2 is not sure either.' },
      ['no conclusion is true in every picture', 'A conclusion follows only if it always holds.'],
      { ans: '(d) none of them' },
    ],
  },
  '2021-A-054': {
    see: '“10% less than P” → the 40 marks are 10% of P.',
    paper: [
      ['10% of P = 40', 'The gap, told in two ways.'],
      ['P = 40 × 10 = 400', '100% is ten times 10%. This is option (c), the trap.'],
      ['Q = 400 − 40 = 360', 'The question asks for Q.'],
      { ans: '(a) 360' },
    ],
  },
  '2021-A-059': {
    see: 'All four units digits are P. So 4 × P must end in 2.',
    paper: [
      ['4 × 3 = 12 ✓,   4 × 8 = 32 ✓', 'Only P = 3 and P = 8 work.'],
      ['P = 3:  33 + 43 + 33 + 33 = 142', 'It fits RQ2 with R = 1 and Q = 4. All different ✓.'],
      ['P = 8:  38 + 48 + 88 + 88 = 262', 'R = 2 and Q = 6. All different ✓.'],
      ['{142 + 262/2} = 202', 'The mean of the two sums.'],
      { ans: '(c) 202' },
    ],
  },
  '2021-A-060': {
    see: 'Look at the units: 3 × Q must end in Q again.',
    paper: [
      ['Q = 0 → 0,   Q = 5 → 15 ✓', 'For the other digits it fails. For example, 3 × 4 = 12.'],
      ['Q = 0:  30 × P = R00 ✗', 'P would have to be 10.'],
      ['Q = 5:  P5 × 3 = R55', 'So the tens digit must also be 5.'],
      ['3 × P + 1 ends in 5 → P = 8', 'The 1 is carried from 15. 3 × 8 + 1 = 25.'],
      ['85 × 3 = 255 → R = 2 ✓', 'It fits.'],
      ['{8 + 2/5} = 2', '(P + R) ÷ Q.'],
      { ans: '(b) 2' },
    ],
  },
  '2021-A-063': {
    see: 'The order of the points on the line is not given. Try each one.',
    paper: [
      { draw: { w: 210, h: 40, lines: [[10, 22, 200, 22]], circles: [[10, 22, 3], [81, 22, 3], [200, 22, 3]], text: [[10, 14, 'P'], [81, 14, 'Q'], [200, 14, 'R'], [46, 36, '3'], [140, 36, '5']] }, why: 'Q in the middle: PR = 3 + 5 = 8. So PQ : PR = 3 : 8.' },
      { draw: { w: 210, h: 40, lines: [[10, 22, 160, 22]], circles: [[10, 22, 3], [100, 22, 3], [160, 22, 3]], text: [[10, 14, 'Q'], [100, 14, 'P'], [160, 14, 'R'], [55, 36, '3'], [130, 36, '2']] }, why: 'P in the middle: QR is 5 and PQ is 3, so PR = 2. So PQ : PR = 3 : 2.' },
      ['R in the middle ✗', 'Then QR would be shorter than PQ. But 5 is more than 3.'],
      ['3 : 8 and 3 : 2 → 2 values', 'Count them.'],
      { ans: '(b) 2' },
    ],
  },
  '2021-A-064': {
    see: 'A chess board has 2 long diagonals, with 8 squares each.',
    paper: [
      ['start at square 1, 2 or 3', '1–6, 2–7 or 3–8. From 4 on, there are not 6 squares left.'],
      ['8 − 6 + 1 = 3 ways', 'The same count with a formula.'],
      ['2 × 3 = 6', 'Two diagonals. (“The diagonals” of the board means the two from corner to corner.)'],
      { ans: '(b) 6' },
    ],
  },
  '2021-A-065': {
    see: 'There are 18 places. Try blocks of 6.',
    paper: [
      { grid: [['?', 'b', '?', 'a', '?', 'b'], ['a', '?', 'b', '?', 'a', 'b'], ['a', 'b', '?', 'a', 'a', 'b']], why: 'Every column shows only one letter, so blocks of 6 are right.' },
      ['block: a b b a a b', 'Read down the columns.'],
      ['blanks: a, b, a | b, a | b', 'Row 1 needs a, b, a. Row 2 needs b, a. Row 3 needs b.'],
      { ans: '(d) ababab' },
    ],
  },
  '2021-A-067': {
    see: '“Can be” → one example is enough.',
    paper: [
      ['1:  middle = {100/5} = 20', 'In 5 consecutive integers, the middle one is the average.'],
      ['18 + 19 + 20 + 21 + 22 = 100 ✓', 'It works.'],
      ['2:  1 + 2 + 3 = 6', 'Try the smallest numbers.'],
      ['1 × 2 × 3 = 6 ✓', 'Sum and product are the same.'],
      { ans: '(c) both' },
    ],
  },
  '2021-A-069': {
    see: 'The numbers are small. So just list them.',
    paper: [
      ['places 1 2 3 4 5 6', 'Choose 3, with no two side by side.'],
      ['1 3 5,   1 3 6,   1 4 6', 'Starting with 1.'],
      ['2 4 6', 'Starting with 2. From 3 on, there is not enough room.'],
      ['3 + 1 = 4', 'Count them.'],
      { ans: '(b) 4' },
    ],
  },
  '2021-A-070': {
    see: 'Try to break each statement with easy numbers.',
    paper: [
      ['1:  p > q + r', 'q and r are both positive. So p is bigger than each of them ✓.'],
      ['2:  p, q, r = 2, 3, 4', 'Here r is less than p + q, because 4 < 5.'],
      ['but C gets the most ✗', 'So C does not have to get the least.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2021-A-075': {
    see: 'They meet again after the LCM of the days. Then take out the full weeks.',
    paper: [
      { lcm: [5, 24, 9], why: 'The first day which is right for all three.' },
      ['360 = 7 × 51 + 3', 'After full weeks it is a Sunday again. 3 days are left.'],
      ['Sunday + 3 = Wednesday', 'Monday, Tuesday, Wednesday.'],
      { ans: '(b) Wednesday' },
    ],
  },
  '2021-A-076': {
    see: 'A number minus its reverse is always 9 × the difference of the digits.',
    paper: [
      ['9(a − b) = 54 → a − b = 6', 'So the difference of the digits is known. Statement 2 is right ✓.'],
      ['71, 82, 93', 'Numbers with a difference of 6. Their sums are 8, 10 and 12.'],
      ['1:  “only if the product is known”', 'The product would help. But other facts would help too.'],
      ['e.g. “the number is even” → 82 → sum 10 ✗', 'So the word “only” makes the statement wrong.'],
      { ans: '(b) 2 only' },
    ],
  },
  '2021-A-077': {
    see: 'The gap between the ages never changes. X’s age at Y’s birth is just this gap.',
    paper: [
      ['Y now = y,   X now = 42', 'Call Y’s age y.'],
      ['at Y’s birth X was 42 − y = 2y', 'That is twice Y’s present age.'],
      ['3y = 42 → y = 14', 'Y is 14 now.'],
      ['1:  8 years ago: 34 and 6', '42 − 8 and 14 − 8.'],
      ['6 × 5 = 30, not 34 ✗', 'So the first statement is wrong.'],
      ['2:  after 14 years: 56 and 28', '42 + 14 and 14 + 14.'],
      ['28 × 2 = 56 ✓', 'The second one is right.'],
      { ans: '(b) 2 only' },
    ],
  },
  '2021-A-079': {
    see: 'Divide 1111… by 7, and go on until nothing is left.',
    paper: [
      ['11 → 1, left 4', '7 × 1 = 7. Bring down the next 1 to get 41.'],
      ['41 → 5, left 6', '7 × 5 = 35. Next is 61.'],
      ['61 → 8, left 5', '7 × 8 = 56. Next is 51.'],
      ['51 → 7, left 2', '7 × 7 = 49. Next is 21.'],
      ['21 → 3, left 0 ✓', '7 × 3 = 21. It stops here, so this is the smallest.'],
      ['15873 × 7 = 111111', 'Read the digits: 1, 5, 8, 7, 3.'],
      { ans: '(d) 15873' },
    ],
  },
}
