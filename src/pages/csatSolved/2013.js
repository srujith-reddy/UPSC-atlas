// Solved CSAT 2013: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const cities = { grid: [['from', 'to', 'by', 'ways'], ['P', 'Q', 'boat, rail', '2'], ['S', 'R', 'bus, boat', '2'], ['Q', 'T', 'air', '1'], ['P', 'R', 'boat', '1'], ['T', 'R', 'rail, bus', '2']], why: 'Write the five links once. Four questions use them.' }
const games = { grid: [['', 'A', 'B', 'C', 'D'], ['football', '✓', '✓', '', '✓'], ['cricket', '✓', '✓', '✓', ''], ['hockey', '', '✓', '✓', '✓'], ['basketball', '✓', '', '✓', '✓']], why: 'Go through the four lines and put a tick for each person. Three questions use this table.' }
const prof = { grid: [['', 'men', 'women'], ['Physics', '32', '8'], ['Maths', '28', '8'], ['Chemistry', '16', '22'], ['Botany', '10', '14'], ['Psychology', '4', '6'], ['Economics', '24', '8']], why: 'Read the bars once and write the numbers down.' }

export default {
  '2013-A-009': {
    see: 'Look for an option that only repeats a statement. Beware of “all” and “always”.',
    paper: [
      ['(ii) intimacy is __essential__', 'So it is there in every primary group.'],
      ['→ members know each other intimately ✓', 'This is (d).'],
      ['(a) all families ✗', '“A family __may be__ an example” is weaker than “all”.'],
      ['(b), (c) ✗', 'Other groups can be primary too. And small size alone is not enough.'],
      { ans: '(d)' },
    ],
  },
  '2013-A-010': {
    see: 'B is used for both A and D. So take B as the start.',
    paper: [
      ['B = 10', 'Any number will do.'],
      ['A = 10 − 1 = 9', 'One less than B.'],
      ['D = 10 + 3 = 13', 'Three more than B.'],
      ['C = 13 + 5 = 18', 'Five more than D.'],
      ['smallest: 9', 'A.'],
      { ans: '(a) A' },
    ],
  },
  '2013-A-011': {
    see: 'Write the links. Then look for one vehicle that takes you all the way from Q to R.',
    paper: [
      cities,
      ['Q → P by boat, P → R by boat ✓', 'The same mode on both parts.'],
      ['Q → T by air, T → R by rail or bus ✗', 'Here you have to change.'],
      { ans: '(a) boat' },
    ],
  },
  '2013-A-012': {
    see: 'A place with only one link is a dead end. You must come back the same way.',
    paper: [
      cities,
      ['S is linked only with R', 'It comes just once in the table.'],
      ['so … R → S → R …', 'You go in from R, and come out to R again.'],
      ['R twice ✓', 'For example: P, Q, T, R, S, R, P.'],
      { ans: '(b) R' },
    ],
  },
  '2013-A-013': {
    see: 'Just look for each pair in the table.',
    paper: [
      cities,
      ['P–T ✗   T–S ✗   Q–R ✗', 'None of these pairs is in the table. You always need a third city.'],
      { ans: '(d) none of these' },
    ],
  },
  '2013-A-014': {
    see: 'Count all the ways: multiply along a route, and add the different routes.',
    paper: [
      cities,
      ['Q–S:  Q P R S = 2 × 1 × 2 = 4', 'Two ways to P, one to R, two to S.'],
      ['Q–S:  Q T R S = 1 × 2 × 2 = 4', 'The other side. Together 4 + 4 = 8.'],
      ['P–R:  1 + 2 × 1 × 2 = 5', 'Straight, or over Q and T.'],
      ['P–T:  2 × 1 + 1 × 2 = 4,   Q–R:  2 × 1 + 1 × 2 = 4', 'Two routes for each.'],
      ['8 is the most', 'So Q and S.'],
      { ans: '(a) Q and S' },
    ],
  },
  '2013-A-015': {
    see: 'Y is in and B is out. We need at least two men. So who must be in?',
    paper: [
      ['men: A and C', 'B is out, so both others are needed.'],
      ['W ✗', 'W can’t play with Y.'],
      ['Z ✗', 'Z can’t play with C.'],
      ['A, C, Y + X ✓', 'Only X is left for the fourth place.'],
      { ans: '(b) A, C, X and Y' },
    ],
  },
  '2013-A-016': {
    see: 'Test each option with the three “cannot” pairs: B–W, C–Z, W–Y.',
    paper: [
      ['(a) has B and W ✗', 'Not allowed.'],
      ['(b) has C and Z ✗', 'Not allowed.'],
      ['(d) has Y, and B is missing ✗', 'It breaks the condition of the question.'],
      ['(c) A, B, C, X ✓', 'No bad pair. (A, B, X, Z would also be possible, but it is not an option.)'],
      { ans: '(c) A, B, C and X' },
    ],
  },
  '2013-A-017': {
    see: 'Three men are fixed. So only one woman is needed.',
    paper: [
      ['~~W~~', 'She can’t play with B.'],
      ['~~Z~~', 'She can’t play with C.'],
      ['X ✓   Y ✓', 'These two can play with all the men.'],
      { ans: '(b) 2' },
    ],
  },
  '2013-A-018': {
    see: 'Two “not together” pairs, and one “together” pair. Test the options.',
    paper: [
      ['(a) Shobha with Kunal ✗', 'They will not work together.'],
      ['(b), (d) Rohit with Tanya ✗', 'They will not work together either.'],
      ['(c) Tanya, Mukesh, Kunal, Jaswant ✓', 'No bad pair, and Mukesh and Kunal are together.'],
      { ans: '(c)' },
    ],
  },
  '2013-A-019': {
    see: 'Five seats in a circle. Fix A on seat 1. His neighbours are seats 2 and 5.',
    paper: [
      ['next to A: C, and one more', 'Not D (two seats away), and not B (given). So it is E.'],
      { grid: [['1', '2', '3', '4', '5'], ['A', 'C', 'D', 'B', 'E'], ['A', 'C', 'B', 'D', 'E']], why: 'B and D take seats 3 and 4, in either order.' },
      ['I:  D next to B ✓', 'In both cases.'],
      ['II:  E next to A ✓', 'In both cases.'],
      { ans: '(c) both I and II' },
    ],
  },
  '2013-A-020': {
    see: 'Make a table of persons and games. Then look along the hockey row.',
    paper: [
      games,
      ['hockey: B, C, D', 'Only A has no tick.'],
      { ans: '(d) A' },
    ],
  },
  '2013-A-021': {
    see: 'Use the same table, and look for the column with these three games.',
    paper: [
      games,
      ['football + hockey + basketball → D ✓', 'A has no hockey, B no basketball, and C no football.'],
      { ans: '(a) D' },
    ],
  },
  '2013-A-022': {
    see: 'Which row has ticks for all three: B, C and D?',
    paper: [
      games,
      ['hockey: B ✓ C ✓ D ✓', 'In each of the other rows one of the three is missing.'],
      { ans: '(b) hockey' },
    ],
  },
  '2013-A-023': {
    see: 'Only the ages can be put in order. The chess facts say little.',
    paper: [
      ['Geeta > Meena', 'Geeta is older.'],
      ['Bipin > Geeta', 'Bipin is older still.'],
      ['Bipin > Geeta > Meena', 'So Meena is the youngest ✓. (b) is wrong, because Bipin is the oldest.'],
      ['(a), (c) ✗', 'Nothing is said about how Bipin plays, or what Geeta feels.'],
      { ans: '(d)' },
    ],
  },
  '2013-A-028': {
    see: 'All five on the same day → LCM of the days.',
    paper: [
      { lcm: [2, 3, 4, 5, 6], why: 'The days until all meet together.' },
      ['{180/60} = 3', 'Day 60, day 120 and day 180.'],
      { ans: '(a) 3' },
    ],
  },
  '2013-A-029': {
    see: 'We need the statement that is NOT correct. Cross out in a table, and start with the person who has the fewest cities left.',
    paper: [
      { grid: [['', 'P', 'Q', 'R', 'S', 'T'], ['A', '', '', '✗', '✗', '✗'], ['B', '✗', '✗', '✗', '', ''], ['C', '', '✗', '✗', '✗', '✗'], ['D', '', '✗', '', '', '✗'], ['E', '✗', '✗', '✗', '', '✗']], why: 'Put a cross for each “do not belong”.' },
      ['E → S,   C → P', 'Only one place is left for each of them.'],
      ['B → T', 'S is taken now.'],
      ['A → Q,   D → R', 'P is taken by C.'],
      ['(d) “B belongs to S” ✗', 'B belongs to T. The other three are right.'],
      { ans: '(d)' },
    ],
  },
  '2013-A-030': {
    see: 'A is at the front, and G at the back. Each one sees only those in front.',
    paper: [
      ['G sees all but orange → G = orange', 'He can’t see his own cap.'],
      ['E sees violet, D does not → D = violet', 'The only new cap that E sees is D’s.'],
      ['E sees yellow; D sees green, blue', 'So A, B and C have green, blue and yellow.'],
      ['E = indigo', 'Given.'],
      ['left: red → F ✓', 'The last colour, for the last person.'],
      { ans: '(c) red' },
    ],
  },
  '2013-A-031': {
    see: 'Take a small number for the green ones.',
    paper: [
      ['green 1 → yellow 2 → red 2', 'Yellow is twice the green, and red is equal to yellow.'],
      ['(b) red = 2 × green ✓', '2 = 2 × 1.'],
      ['(a) 2 + 1 = 3 ✗,   (c) 2 − 1 = 1 ✗', 'Red is 2.'],
      { ans: '(b) double the green' },
    ],
  },
  '2013-A-034': {
    see: 'Both numbers change: the class, and his rank.',
    paper: [
      ['class: 45 + 2 = 47', 'Two boys joined.'],
      ['rank: 20 + 1 = 21', '“Dropped by one” → one place worse.'],
      ['from the end: 47 − 21 + 1 = 27', 'Those behind him are 26, and he himself is one more.'],
      { ans: '(c) 27th' },
    ],
  },
  '2013-A-036': {
    see: 'An equation would be long. It is faster to test the options.',
    paper: [
      ['42:  {63/42} = 1.5 h', 'The first part.'],
      ['then 48:  {72/48} = 1.5 h', '6 km/h more.'],
      ['1.5 + 1.5 = 3 ✓', 'It is just the given time.'],
      ['24, 33 are too slow, 66 is too fast', 'A slower train needs more than 3 hours, and a faster one less. So there is only one answer.'],
      { ans: '(c) 42' },
    ],
  },
  '2013-A-044': {
    see: 'Follow the two signs one at a time.',
    paper: [
      ['sun: top, left, bottom, right → top', 'It goes round the four middle boxes, against the clock. So (c) is out.'],
      ['triangle: down along the left side', 'Top corner, left upper, left middle, left lower. One box each time.'],
      ['next: bottom left corner, lower half ✓', 'It goes round the corner. This is (b).'],
      ['(a), (d) ✗', 'There it has jumped too far.'],
      { ans: '(b)' },
    ],
  },
  '2013-A-045': {
    see: 'Two things change: where the circle is, and where the arrow points.',
    paper: [
      ['circle: top, bottom right, bottom left, top → bottom right', 'It repeats after three figures.'],
      ['arrow: ↓ ↑ ↓ ↑ → ↓', 'It turns round each time.'],
      ['bottom right with ↓ → (c) ✓', '(a) has the circle in the right place, but its arrow points up.'],
      { ans: '(c)' },
    ],
  },
  '2013-A-046': {
    see: 'Write the three signs of each figure from left to right.',
    paper: [
      { grid: [['1', '┘', '↑', '└'], ['2', '↑', '└', '┐'], ['3', '└', '┐', '↓'], ['4', '┐', '↓', '┌']], why: 'Now it can be seen: everything moves one place to the left.' },
      ['the left sign goes out, and comes back at the right upside down', '┘ came back as ┐. ↑ came back as ↓. └ came back as ┌.'],
      ['5: ↓  ┌  ┘', 'Now ┐ goes out, and comes back as ┘.'],
      { ans: '(b)' },
    ],
  },
  '2013-A-047': {
    see: 'More men → fewer days. But how does the line look? Take a small example.',
    paper: [
      { grid: [['men', '1', '2', '3', '4', '6', '12'], ['days', '12', '6', '4', '3', '2', '1']], why: 'A job of 12 days for one man. Men × days is always 12.' },
      ['first it falls fast, then slowly', '12 to 6 is a big step, and 2 to 1 is a small one. So it is a curve.'],
      ['it never touches the line for 0', 'Some time is always needed.'],
      ['diagram IV ✓', 'I is a straight line that goes below 0, and II goes up.'],
      { ans: '(d) diagram IV' },
    ],
  },
  '2013-A-048': {
    see: 'The middle number is very big → think of cubes.',
    paper: [
      ['3³ + 7³ = 27 + 343 = 370 ✓', 'First row.'],
      ['2³ + 6³ = 8 + 216 = 224 ✓', 'Second row: the same rule.'],
      ['1³ + X³ = 730 → X³ = 729', 'Third row.'],
      ['729 = 9 × 9 × 9', 'So X is 9.'],
      { ans: '(c) 9' },
    ],
  },
  '2013-A-050': {
    see: 'Multiply the two lower numbers, and compare with the top one.',
    paper: [
      ['14 × 12 = 168 = 2 × 84', 'Twice the top number.'],
      ['18 × 9 = 162 = 2 × 81 ✓', 'The same rule.'],
      ['? × 11 = 2 × 88 = 176', 'The third figure.'],
      ['{176/11} = 16', 'The missing number.'],
      { ans: '(b) 16' },
    ],
  },
  '2013-A-051': {
    see: 'First find the opposite faces. A number that comes in two views has four neighbours.',
    paper: [
      ['1 is next to 6, 4, 3, 2 → opposite 5', 'From views one and two.'],
      ['3 is next to 1, 2, 5, 6 → opposite 4', 'From views two and three.'],
      ['left: 2 and 6 are opposite', 'The last pair.'],
      ['5 is seen → 1 is hidden', 'So A and B can’t be 1. (b), (c) and (d) all have a 1.'],
      ['2 and 3 ✓', 'They are neighbours, and both are next to 5.'],
      { ans: '(a) 2 and 3' },
    ],
  },
  '2013-A-052': {
    see: 'Total from the bars, and share from the pie.',
    paper: [
      ['Physics: 32 + 8 = 40', 'Men and women.'],
      ['35 to 44: 40%', 'The dark part of the pie.'],
      ['40% of 40 = 16', '0.4 × 40.'],
      { ans: '(b) 16' },
    ],
  },
  '2013-A-053': {
    see: 'Ratio means men ÷ women.',
    paper: [
      prof,
      ['Physics: {32/8} = 4', 'Four men for one woman.'],
      ['Maths: {28/8} = 3.5,   Economics: {24/8} = 3', 'Less.'],
      ['Chemistry: 16 and 22', 'Fewer men than women, so below 1.'],
      { ans: '(a) Physics' },
    ],
  },
  '2013-A-054': {
    see: 'Women out of all in Psychology, and not women out of men.',
    paper: [
      prof,
      ['4 + 6 = 10', 'All Psychology professors.'],
      ['{6/10} = 60%', 'The share of women.'],
      { ans: '(c) 60%' },
    ],
  },
  '2013-A-055': {
    see: 'Three steps: all of Physics → this age group → the men.',
    paper: [
      ['32 + 8 = 40', 'All Physics professors.'],
      ['30% of 40 = 12', 'The age group 25 to 34, from the pie.'],
      ['25% of 12 = 3 women', 'Given in the question.'],
      ['12 − 3 = 9', 'The men. (3 in option (c) is the trap.)'],
      { ans: '(a) 9' },
    ],
  },
  '2013-A-056': {
    see: '2% is known. Go up to 100%.',
    paper: [
      ['Psychology: 4 + 6 = 10', 'From the bars.'],
      ['2% = 10 → 100% = 500', '100 is 50 times 2, so 10 × 50.'],
      { ans: '(b) 500' },
    ],
  },
  '2013-A-057': {
    see: 'Look at the middle sign and at the arrows separately.',
    paper: [
      ['middle: ○ □ ○ □ ○ □ → ○', 'They take turns. So (c) is out.'],
      { grid: [['1', '2', '3', '4', '5', '6', '7'], ['all with the clock', 'all against', 'mixed', 'all with the clock', 'all against', 'mixed', '?']], why: 'The arrows repeat after every three figures.' },
      ['7 = like 1 and 4: all with the clock', 'This is (d).'],
      ['(a) ✗', 'Its lower arrow goes the other way.'],
      { ans: '(d)' },
    ],
  },
  '2013-A-060': {
    see: 'The non-gold coins don’t change. So work with them.',
    paper: [
      ['gold = {1/3} of the others at first', '1 for every 3.'],
      ['gold = {1/2} of the others now', '1 : 2.'],
      ['{1/2} − {1/3} = {1/6} of the others = 10', 'The difference is the 10 new coins.'],
      ['others = 60, gold now = 30', '6 × 10, and half of it.'],
      ['60 + 30 = 90', '“Now becomes” → with the new coins. 80 is the old total, the trap.'],
      { ans: '(a) 90' },
    ],
  },
  '2013-A-061': {
    see: 'Rows = columns → a square number. Which is the next square after 1000?',
    paper: [
      ['31 × 31 = 961', 'Below 1000.'],
      ['32 × 32 = 1024', 'The first one above.'],
      ['1024 − 1000 = 24', 'So many more are needed.'],
      { ans: '(b) 24' },
    ],
  },
  '2013-A-062': {
    see: 'Seven prizes with equal steps → the average is the middle one, the 4th.',
    paper: [
      ['{700/7} = 100', 'The 4th prize.'],
      ['3 steps down: 100 − 60 = 40', 'From the 4th to the 7th, 20 each time.'],
      ['check: 160 + 140 + 120 + 100 + 80 + 60 + 40 = 700 ✓', 'It fits.'],
      { ans: '(b) ₹40' },
    ],
  },
  '2013-A-063': {
    see: 'For the least number of men, give the licences to the women first.',
    paper: [
      ['women: 120 − 70 = 50', 'The rest of the applicants.'],
      ['least: 80 − 50 = 30', 'All the women have one, and 30 are left for men.'],
      ['most: 70', 'All the men have one. There are 80 licences, so that is enough.'],
      ['30 : 70 = 3 : 7', 'Least to most.'],
      { ans: '(c) 3 to 7' },
    ],
  },
  '2013-A-065': {
    see: 'The tank stays the same. So take a tank that is easy to divide.',
    paper: [
      ['4 units a day × 10 days = 40', 'The full tank. 4 is good for 25%.'],
      ['now 5 units a day', '25% more.'],
      ['{40/5} = 8', 'Days.'],
      { ans: '(d) 8' },
    ],
  },
  '2013-A-066': {
    see: 'Find the time for one way on foot first.',
    paper: [
      ['walk + walk = 10 → walk = 5', 'Both ways on foot.'],
      ['walk + drive = 6 → drive = 1', '6 − 5.'],
      ['drive + drive = 2', 'Both ways by car.'],
      { ans: '(a) two hours' },
    ],
  },
}
