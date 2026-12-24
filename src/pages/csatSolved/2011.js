// Solved CSAT 2011: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const towns = { grid: [['', 'A', 'B'], ['Diabetes', '18', '24'], ['High BP', '13', '19'], ['Heart', '22', '30'], ['Obesity', '34', '28'], ['Others', '13', '20'], ['Total', '100', '121']], why: 'Copy the percentages from the two pies, and add each column.' }

export default {
  '2011-A-009': {
    see: '“Only students can participate” means: participant → student.',
    paper: [
      ['participant → student', 'So all participants are students. This is (c) ✓.'],
      ['(a) all participants invited ✗', 'Only the girls are invited.'],
      ['(b) all students invited ✗', 'Many students may not be in the race at all.'],
      { ans: '(c)' },
    ],
  },
  '2011-A-010': {
    see: 'We need two that can’t both be true, but can both be false. This is always the pair “All” and “None”.',
    paper: [
      ['1: all     3: none', 'Both can’t be true together.'],
      ['if some are and some are not → both false ✓', 'So this pair fits.'],
      ['1 and 2: one of them must be true ✗', '“All” and “some are not”: both can’t be false.'],
      ['2 and 4: both can be true ✗', '“Some are” and “some are not” go well together.'],
      { ans: '(a) 1 and 3' },
    ],
  },
  '2011-A-011': {
    see: 'The same rule: look for “All” and “No”.',
    paper: [
      ['1: all trains     3: no train', 'They can’t be true together.'],
      ['half diesel, half electric → both false ✓', 'So both can be false.'],
      ['2 and 3, or 1 and 4 ✗', 'In these pairs one is always true. So they can’t both be false.'],
      { ans: '(c) 1 and 3' },
    ],
  },
  '2011-A-012': {
    see: 'The bottom of the pyramid shows the children. A falling population has few children.',
    paper: [
      ['A: very wide bottom', 'Many children. The population grows fast.'],
      ['B, D: the bottom is the widest part', 'It grows, or stays the same.'],
      ['C: the bottom is narrower than the middle ✓', 'There are fewer children than adults. When the adults grow old, there will be fewer people.'],
      { ans: '(c) C' },
    ],
  },
  '2011-A-013': {
    see: 'Exponential → the more there is, the faster it grows. So the line gets steeper all the time.',
    paper: [
      ['B: a straight line ✗', 'The same growth each year.'],
      ['A: like an S ✗', 'It becomes flat at the end.'],
      ['D: flat for long, and then a sudden jump', 'This is not a smooth growth.'],
      ['C: steeper and steeper, smoothly ✓', 'This is the usual shape.'],
      { ans: '(c) C' },
    ],
  },
  '2011-A-014': {
    see: 'The pies give only percentages. But the question asks for the number of persons.',
    paper: [
      ['A: 18%,   B: 24%', 'B has the bigger share.'],
      ['A 1000 patients → 180,   B 500 patients → 120', 'If A is a bigger town, then A has more.'],
      ['A 500 → 90,   B 500 → 120', 'If they are equal, then B has more.'],
      ['totals are not given', 'So nothing can be said.'],
      { ans: '(d) no inference' },
    ],
  },
  '2011-A-015': {
    see: 'Add the percentages of each town.',
    paper: [
      towns,
      ['A: 100', 'Each patient can be in just one group. So there is no sign of two diseases.'],
      ['B: 121, more than 100 ✓', 'Some patients are counted twice. So they have more than one disease.'],
      { ans: '(b) Town B' },
    ],
  },
  '2011-A-016': {
    see: 'Speed against time → the distance is the area below the line. We need the statement that is NOT correct.',
    paper: [
      ['(a) B is steeper at the start ✓', 'So its first acceleration is greater.'],
      ['(b) B’s line is above A’s ✓', 'So B is faster on the way.'],
      ['(c) both lines meet at t₀ ✓', 'The same velocity.'],
      ['(d) same distance ✗', 'The area below B is bigger. So B has gone farther.'],
      { ans: '(d)' },
    ],
  },
  '2011-A-023': {
    see: 'Look at the axes: time goes up, and distance goes to the right. So a lower line is a faster runner.',
    paper: [
      ['1:  at 30 km: A 28 min, B 35 min ✓', 'A needs less time. C does not reach 30 at all.'],
      ['2:  before 25 km B’s line is below A’s ✓', 'B comes to each mark earlier. So he is ahead.'],
      ['3:  C is the lowest at the start ✗', 'He is the fastest in the beginning, and not slow.'],
      { ans: '(b) 1 and 2 only' },
    ],
  },
  '2011-A-024': {
    see: 'Compare the first box with the second, place by place.',
    paper: [
      ['2 → 3,   80 → 120,   24 → 36', 'Each number becomes one and a half times as big.'],
      ['6 × 1.5 = 9', 'The same for the missing place.'],
      ['check: 6 × 4 = 24, 9 × 4 = 36 ✓', 'The number below is 4 times the number above it.'],
      { ans: '(c) 9' },
    ],
  },
  '2011-A-025': {
    see: 'Write at each corner in how many ways you can reach it.',
    paper: [
      { grid: [['A', '1', '1'], ['1', '2', '3'], ['1', '3', '6']], why: 'You come to a corner from the left or from above. So add these two numbers.' },
      ['3 + 3 = 6', 'The last corner is B.'],
      ['check: {4 × 3/2} = 6 ✓', 'Four steps, and two of them go to the right.'],
      { ans: '(c) 6' },
    ],
  },
  '2011-A-026': {
    see: 'Count by size. And look carefully: two short lines are missing in the lowest row.',
    paper: [
      ['size 1, point up: 1 + 2 + 3 + 2 = 8', 'Row by row. In the lowest row the two corner triangles are missing.'],
      ['size 1, point down: 0 + 1 + 2 + 1 = 4', 'The lowest row has only one.'],
      ['size 2: 6 up, 1 down = 7', 'Triangles with two small sides on each edge.'],
      ['size 3: 3', 'One in each corner of the big one.'],
      ['size 4: 1', 'The whole figure.'],
      ['8 + 4 + 7 + 3 + 1 = 23', 'With all lines there it would be 27, the trap in (a).'],
      { ans: '(c) 23' },
    ],
  },
  '2011-A-035': {
    see: 'The penalty grows by 50 each day. So pair the first day with the last.',
    paper: [
      ['10th day: 200 + 9 × 50 = 650', '9 steps from the first day. This is only one day, the trap in (d).'],
      ['200 + 650 = 850', 'First + last. The 2nd and the 9th also make 850.'],
      ['5 pairs: 5 × 850 = 4250', '10 days make 5 pairs.'],
      { ans: '(b) ₹4250' },
    ],
  },
  '2011-A-036': {
    see: 'Each mirror turns round one part of the direction.',
    paper: [
      { draw: { w: 170, h: 140, lines: [[25, 15, 25, 120], [25, 120, 155, 120], [140, 55, 80, 120], [80, 120, 25, 60], [25, 60, 62, 20]], text: [[146, 50, 'S'], [158, 134, 'P₁'], [12, 14, 'P₂'], [16, 134, 'O'], [72, 18, 'out']] }, why: 'The ray comes from S, hits the lower mirror, goes to the left mirror, and out again.' },
      ['coming in: left and down', 'The direction of S.'],
      ['mirror P₁: down becomes up', 'It lies flat, so it changes only up and down.'],
      ['mirror P₂: left becomes right', 'It stands, so it changes only left and right.'],
      ['going out: right and up ✓', 'Both are turned round. So it goes back, parallel to S.'],
      { ans: '(c) opposite and parallel' },
    ],
  },
  '2011-A-037': {
    see: 'Look for regions that all touch each other. They need different colours.',
    paper: [
      ['two neighbours in the outer ring + the full ring inside', 'All three touch each other. So 2 colours are not enough.'],
      ['full rings: colour 1', 'They don’t touch each other.'],
      ['cut rings: colours 2, 3, 2, 3 …', 'The outer one has 8 parts and the inner one 6. Both are even, so the last part fits with the first.'],
      ['centre: colour 2', 'It touches only a full ring.'],
      ['3 are enough ✓', 'So 3 is the least.'],
      { ans: '(a) 3' },
    ],
  },
  '2011-A-038': {
    see: 'Whole numbers only. So break 15 and 48 into factors.',
    paper: [
      ['15 = 3 × 5  or  1 × 15', 'Width and height of the small one.'],
      ['48 = 6 × 8,  4 × 12,  3 × 16 …', 'The big one.'],
      ['width: 3 + 8 = 11,   height: 5 + 6 = 11 ✓', 'Both sums must be equal, because it is a square.'],
      ['the gap must be the same: 5 − 3 = 2 = 8 − 6', 'With 1 × 15 the gap is 14, and no pair of 48 has that. So there is only one answer.'],
      { ans: '(b) 11' },
    ],
  },
  '2011-A-040': {
    see: 'The same distance in whole steps for all → LCM.',
    paper: [
      { lcm: [40, 42, 45], why: 'The first length that all three steps can make.' },
      ['2520 cm = 25 m 20 cm', '100 cm are 1 m.'],
      { ans: '(a) 25 m 20 cm' },
    ],
  },
  '2011-A-041': {
    see: 'Find each speed first. The times are different.',
    paper: [
      ['bus: {160/4} = 40 km/h', 'Distance in one hour.'],
      ['train: {320/5} = 64 km/h', 'The same.'],
      ['40 : 64 = 5 : 8', 'Divide by 8. Bus first, as asked. 8 : 5 is the trap.'],
      { ans: '(b) 5 : 8' },
    ],
  },
  '2011-A-042': {
    see: 'Those who play both are in 60 and also in 30. So they are counted twice.',
    paper: [
      { venn: { names: ['Cricket', 'Football'], n: [50, 10, 20], out: 20 }, why: '60 − 10 = 50 and 30 − 10 = 20.' },
      ['50 + 10 + 20 = 80', 'Those who play something.'],
      ['100 − 80 = 20', 'The rest play neither.'],
      { ans: '(b) 20' },
    ],
  },
  '2011-A-048': {
    see: 'We need the one that does NOT follow. Write the argument with arrows.',
    paper: [
      ['teacher → graduate → not poor', 'Statements 1 and 4. So (c) follows.'],
      ['poet → poor → not a teacher', 'The poor can’t be graduates. So (d) follows.'],
      ['some mathematicians are poets → not teachers', 'So (a) follows.'],
      ['(b) some teachers are not mathematicians ✗', 'Perhaps all teachers are mathematicians. Nothing goes against it.'],
      { ans: '(b)' },
    ],
  },
  '2011-A-049': {
    see: 'Only the extra 20 points matter. They are shared by all four tests.',
    paper: [
      ['4th test = N + 20', '20 above the old average.'],
      ['{20/4} = 5', 'The extra is spread over 4 tests.'],
      ['new average: N + 5', 'Check with N = 50: (150 + 70) ÷ 4 = 55 ✓.'],
      { ans: '(d) N + 5' },
    ],
  },
  '2011-A-050': {
    see: 'Take 100 persons, and make a small table.',
    paper: [
      { grid: [['', 'men', 'women', 'all'], ['married', '20', '10', '30'], ['single', '50', '20', '70'], ['all', '70', '30', '100']], why: 'Two-sevenths of 70 men are 20. So 30 − 20 = 10 married women.' },
      ['single women: 20 of 30', '30 − 10 = 20.'],
      ['{20/30} = {2/3}', 'Out of the women, and not out of all.'],
      { ans: '(d) 2/3' },
    ],
  },
  '2011-A-051': {
    see: 'Coming out, each looks to the road. A looks East, and B looks West.',
    paper: [
      { path: [['N', 5, '5'], ['E', 5, '5']], start: 'A', end: 'D', why: 'A looks East. Left is North, and then right is East.' },
      { path: [['S', 5, '5'], ['W', 5, '5']], start: 'B', end: 'C', why: 'B looks West. Left is South, and then right is West.' },
      ['C to D: 10 km across and 10 km up', '5 + 5 each way.'],
      ['even by road it is only 20, straight it is about 14 ✓', '√200 ≈ 14.1. So less than 20 km.'],
      ['(a) ✗,  (b) ✗', 'They are on different streets, and nobody tells us how C’s house faces.'],
      { ans: '(c)' },
    ],
  },
  '2011-A-063': {
    see: 'Change both places so that they are counted from the front.',
    paper: [
      ['Y: 48 − 17 + 1 = 32nd', '17th from the end.'],
      ['between X and Y: 32 − 14 − 1 = 17', 'X is the 14th.'],
      ['Z is in the middle: 17 = 8 + 1 + 8', 'Z himself is one of the 17.'],
      ['so 8 between X and Z', 'On each side of Z.'],
      { ans: '(c) 8' },
    ],
  },
}
