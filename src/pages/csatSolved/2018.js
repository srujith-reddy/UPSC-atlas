// Solved CSAT 2018: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const steel = { grid: [['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], ['Coil', '30', '31', '33', '34', '36', '38'], ['Sheet', '40', '37', '36', '36', '34', '34'], ['Scrap', '32', '34', '32', '31', '32', '32']] }
const students = (why) => ({ grid: [['', 'College', 'State', 'City'], ['A', 'Commerce', 'Gujarat', 'P or R'], ['B', 'Science', 'Kerala', 'Q'], ['C', 'Arts', 'Rajasthan', 'S'], ['D', 'Engineering', 'Assam', 'P or R']], why })
const FILL = 'D is in Assam, so not in Arts (Rajasthan) or Science (Kerala), and Commerce is A’s. So D is in Engineering. B is in city Q, so not in Arts (city S). So B is in Science and C in Arts. The last state, Gujarat, is for A.'
const office = (why) => ({ grid: [['F', '', '((B))'], ['A', 'corridor', 'E'], ['D', '', 'C'], ['', '↑ entry', '']], why })

export default {
  '2018-A-001': {
    see: 'The dashed lines are the hidden edges. So the faces at the back also count. Go from top to bottom.',
    paper: [
      ['at the top point: 5', 'Five triangles meet there, front and back together.'],
      ['at the bottom point: 5', 'The same below.'],
      ['the belt in the middle: 10', 'Five triangles point up and five point down.'],
      ['5 + 10 + 5 = 20', 'Check: this solid has 20 faces. It is called an icosahedron.'],
      { ans: '(b) 20' },
    ],
  },
  '2018-A-002': {
    see: 'All dots are the same digit. Call it x, and write the numbers with place value.',
    paper: [
      ['x + (10 + x) + (20 + x) + (10x + 3) + (10x + 1)', '1• is 10 + x, but •3 is 10x + 3. Look where the dot stands.'],
      ['= 23x + 34', 'Add the x’s and the numbers.'],
      ['23x + 34 = 210 + x', '21• is 210 + x.'],
      ['22x = 176 → x = 8', '210 − 34 = 176.'],
      ['check: 8 + 18 + 28 + 83 + 81 = 218 ✓', 'It fits.'],
      { ans: '(d) 8' },
    ],
  },
  '2018-A-003': {
    see: 'Try the columns: the first three numbers should give the fourth.',
    paper: [
      ['8, 6, 4 → 6:  8 + 4 − 6 = 6', 'First + third − second.'],
      ['10 + 6 − 5 = 11 ✓', 'The rule works in the second column.'],
      ['15 + 8 − 7 = 16 ✓', 'And in the third.'],
      ['13 + 8 − 4 = 17', 'So the missing number is 17.'],
      { ans: '(a) 17' },
    ],
  },
  '2018-A-005': {
    see: 'In a graph of velocity and time, the distance is the area below the line.',
    paper: [
      ['LD = 2 → PD = 1 → LP = 3', 'Take an easy number for B’s speed. PD is half of LD.'],
      ['OL = 1', 'The time is the same for both. So any number is fine.'],
      ['A: triangle {1/2} × 1 × 3 = 1.5', 'A starts from 0 and rises to 3.'],
      ['B: rectangle 1 × 2 = 2', 'B’s speed is always 2.'],
      ['1.5 : 2 = 3 : 4', 'Multiply both by 2.'],
      { ans: '(c) 3 : 4' },
    ],
  },
  '2018-A-011': {
    see: 'Read the bars once and write them down. Three questions use the same graph.',
    paper: [
      { ...steel, why: 'In thousands of tons, read from the graph.' },
      ['sheet: 40 + 37 + 36 = 113', 'January, February, March.'],
      ['coil: 30 + 31 + 33 = 94', 'The same months.'],
      ['113 − 94 = 19', 'How much more sheet than coil.'],
      { ans: '(c) 19' },
    ],
  },
  '2018-A-012': {
    see: 'Value = tons × cost per ton. The cost of sheet steel is in the brackets: $256.',
    paper: [
      ['sheet: 40 + 37 + 36 + 36 + 34 + 34 = 217', 'Thousand tons in six months.'],
      ['217 × 256 = 55552', 'Do it as 200 × 256 = 51200 and 17 × 256 = 4352.'],
      ['≈ 55550', 'This is in thousands of dollars. The options leave out the word “thousand”.'],
      { ans: '(c) 55,550' },
    ],
  },
  '2018-A-013': {
    see: 'Add the first three months for sheet and for scrap. Then divide.',
    paper: [
      ['sheet: 40 + 37 + 36 = 113', 'From the graph.'],
      ['scrap: 32 + 34 + 32 = 98', 'From the graph.'],
      ['{113/98} ≈ 1.15', 'So sheet is about 15% more.'],
      ['nearest option: 1.2', '1.15 is nearer to 1.2 than to 1 or 1.4.'],
      { ans: '(b) 1.2 : 1' },
    ],
  },
  '2018-A-014': {
    see: 'Faces that you can see together are neighbours. They can’t be opposite.',
    paper: [
      ['I:  line, 1, 2    II:  line, 2, 3', 'Write the visible faces of each view. The numbers are the dots.'],
      ['III:  line, 3, 4    IV:  cross, 2, 1', 'The other two views.'],
      ['line touches 1, 2, 3, 4 → opposite is the cross', 'Only one symbol is left for the line.'],
      ['1, 2, 3, 4 go round in a ring', '1 is next to 2, 2 next to 3, and 3 next to 4.'],
      ['1 is opposite 3', 'In a ring of four, the opposite one is two steps away.'],
      { ans: '(b) three dots' },
    ],
  },
  '2018-A-015': {
    see: 'Use the ring again: 1, 2, 3, 4 go round the cube.',
    paper: [
      ['2 is next to 1 (view I) and next to 3 (view II)', 'So neither of these can be opposite.'],
      ['2 is next to the line (II) and the cross (IV)', 'These are out too.'],
      ['only 4 is left', 'So two dots are opposite four dots.'],
      { ans: '(c) four dots' },
    ],
  },
  '2018-A-016': {
    see: 'Look at what the line touches.',
    paper: [
      ['line touches 1, 2 (I), 3 (II), 4 (III)', 'All four kinds of dots are its neighbours.'],
      ['only the cross is left', 'Six faces: four with dots, the line and the cross.'],
      ['cross is opposite the line', 'If one is opposite the other, it is true both ways.'],
      { ans: '(c) line' },
    ],
  },
  '2018-A-023': {
    see: 'First square each range. Then think of the ends.',
    paper: [
      ['X² is between 1 and 9', '(−1)² = 1 and (−3)² = 9. The minus goes away.'],
      ['Y² is from 0 to below 1', 'Y can be 0, so the least is 0. It is not −1.'],
      ['most: 9 − 0 = 9', 'The biggest X² and the smallest Y².'],
      ['least: 1 − 1 = 0', 'The smallest X² and the biggest Y².'],
      { ans: '(d) 0 and 9' },
    ],
  },
  '2018-A-024': {
    see: 'Put in the smallest numbers which are allowed.',
    paper: [
      ['X = 2, Y = 3', 'Natural numbers other than 1, and Y is greater.'],
      ['XY = 6', 'Option (a).'],
      ['{X/Y} = {2/3},   {Y/X} = 1.5,   {5/6}', 'The other three are all small.'],
      ['bigger numbers → XY grows even more', 'Y/X is Y divided by X, and XY is Y multiplied by X. So XY is always the larger.'],
      { ans: '(a) XY' },
    ],
  },
  '2018-A-025': {
    see: 'Two sides with three offices each. Start with who is on which side.',
    paper: [
      ['right: B, C, E     left: A, F, D', 'F is on A’s side. E is opposite to F’s side. D faces C, so he is on the left.'],
      ['E is in the middle on the right', 'He has no corner office.'],
      ['F is not in the middle', 'He does not face E. And he is further down than A, so F is at the far end.'],
      office('D faces C, so they are at the near end. A is in the middle, and B is left for the far end.'),
      ['E faces the corridor: his left is towards the entry → C', 'He looks to the left side of the plan. Turn the paper, and his left hand is at the entry side.'],
      { ans: '(c) C' },
    ],
  },
  '2018-A-026': {
    see: 'Use the plan again, and look at F.',
    paper: [
      office('F is at the far end on the left, as he is further than A and does not face E.'),
      ['next to F on his side: A', 'There is nobody beyond F, as he is in the corner.'],
      ['B is across the corridor', 'He faces F, but he is not next to him.'],
      { ans: '(a) A only' },
    ],
  },
  '2018-A-034': {
    see: 'The middle digit is 0. So the number is a0c with a + c = 4.',
    paper: [
      ['(100c + a) − (100a + c) = 198', 'The turned number is greater.'],
      ['99(c − a) = 198', 'Take the common 99 out.'],
      ['c − a = 2', '198 ÷ 99.'],
      ['a = 1, c = 3 → 301 − 103 = 198 ✓', 'It also fits the sum of 4.'],
      { ans: '(b) 2' },
    ],
  },
  '2018-A-038': {
    see: 'Three sales to add. Many terms will cancel, because of + 2 and − 2.',
    paper: [
      ['ax', 'Geography: number × price.'],
      ['(a + 2)(x + 2) = ax + 2a + 2x + 4', 'History.'],
      ['(a − 2)(x − 2) = ax − 2a − 2x + 4', 'Mathematics. Minus × minus is plus.'],
      ['total = 3ax + 8', '2a and 2x cancel, and 4 + 4 = 8.'],
      ['check: a = 3, x = 3 → 9 + 25 + 1 = 35 and 27 + 8 = 35 ✓', 'A quick test with easy numbers.'],
      { ans: '(b) 3ax + 8' },
    ],
  },
  '2018-A-040': {
    see: 'Both run for the same time. So the ratio of speeds is the ratio of the distances.',
    paper: [
      ['A: 180°', 'He reaches the point opposite to his start.'],
      ['B: 180 − 30 = 150°', 'B started 30° ahead, and they meet at the same point.'],
      ['180 : 150 = 6 : 5', 'Divide by 30.'],
      { ans: '(a) 6 : 5' },
    ],
  },
  '2018-A-043': {
    see: 'Six questions use this. So make the full table once.',
    paper: [
      students(FILL),
      ['A → Gujarat', 'Read it from the first row.'],
      { ans: '(b) Gujarat' },
    ],
  },
  '2018-A-044': {
    see: 'Find who is in the Science college. Then look at the city.',
    paper: [
      ['Science ≠ A (Commerce), ≠ D (Assam)', 'Science is in Kerala, so D is out.'],
      ['Science or Arts for B; Arts is in city S', 'But B is in city Q.'],
      ['B → Science → city Q', 'So the Science college is in city Q.'],
      { ans: '(a) city Q' },
    ],
  },
  '2018-A-045': {
    see: 'C is the only one with no clue of his own. So he gets what is left.',
    paper: [
      students(FILL),
      ['C → Arts → Rajasthan, city S', 'Clue (ii) gives the state and the city of the Arts college.'],
      { ans: '(b) Rajasthan' },
    ],
  },
  '2018-A-046': {
    see: 'Check each option with the table.',
    paper: [
      students(FILL),
      ['(a) D is not in city S ✓', 'City S is in Rajasthan, and D is in Assam.'],
      ['(b) A in Science ✗', 'A is in Commerce.'],
      ['(c) A in Kerala ✗', 'A is in Gujarat.'],
      ['(d) Engineering in Gujarat ✗', 'It is in Assam.'],
      { ans: '(a) D is not studying in city S' },
    ],
  },
  '2018-A-047': {
    see: 'Who is in Engineering? Test D, as he has the clearest clue.',
    paper: [
      ['D in Assam → not Arts (Rajasthan), not Science (Kerala)', 'Each college is in a different state.'],
      ['not Commerce', 'That is A’s college.'],
      ['D → Engineering ✓', 'Only this is left. So it is in Assam, and not in Gujarat.'],
      { ans: '(d) D is studying there' },
    ],
  },
  '2018-A-048': {
    see: 'Check each option with the table.',
    paper: [
      students(FILL),
      ['(a) Engineering in Assam ✓', 'D’s row.'],
      ['(b) city Q in Assam ✗', 'City Q is in Kerala.'],
      ['(c) C in Kerala ✗', 'C is in Rajasthan.'],
      ['(d) B in Gujarat ✗', 'B is in Kerala.'],
      { ans: '(a) Engineering college is in Assam' },
    ],
  },
  '2018-A-057': {
    see: 'Same percentage of profit and loss → same amount in rupees. So the cost is in the middle.',
    paper: [
      ['40 − C = C − 20', 'Profit = loss, because both are X% of the same cost.'],
      ['2C = 60 → C = 30', 'Take C to one side.'],
      ['{40 + 20/2} = 30 ✓', 'It is just the average of the two prices.'],
      { ans: '(c) ₹30' },
    ],
  },
  '2018-A-059': {
    see: 'Dates → count the days between them.',
    paper: [
      ['4 Dec → 1 Jan: 27 + 1 = 28 days', '27 days are left in December after the 4th.'],
      ['1 Jan → 29 Jan: 28 ✓,   29 Jan → 26 Feb: 2 + 26 = 28 ✓', 'So the step is always 28 days, which is 4 weeks.'],
      ['1996 is a leap year → Feb has 29 days', '96 can be divided by 4.'],
      ['26 Feb + 3 days = 29 Feb', '25 of the 28 days are left.'],
      ['→ 25 March', 'Without the leap day you get the 26th, option (c).'],
      { ans: '(b) 25/3/96' },
    ],
  },
  '2018-A-061': {
    see: 'We need the statement that is NOT correct. Compare the solid line (actual) with the dashed line (expected).',
    paper: [
      ['(a) 1st June: about 20% and 50% ✓', 'The actual is lower than expected. So this is true.'],
      ['(b) August: from about 42% to 100% ✓', 'The solid line is steepest there. So this is true.'],
      ['(c) solid line reaches 100% before 1st Sept ✓', 'The dashed line reaches it only on 1st September.'],
      ['(d) “at no time more than expected” ✗', 'In the second half of August the solid line crosses the dashed one and goes above it.'],
      { ans: '(d) is not correct' },
    ],
  },
  '2018-A-062': {
    see: 'Three blocks, all with different colours. Paint them one after the other.',
    paper: [
      { slots: ['6', '5', '4'], under: ['1st', '2nd', '3rd'], why: 'After each block, one colour less is left.' },
      ['6 × 5 × 4 = 120', 'Multiply the choices. The blocks have different sizes, so the order matters.'],
      { ans: '(a) 120' },
    ],
  },
  '2018-A-063': {
    see: 'Growth rate = birth rate − death rate. So look at the gap between the two curves.',
    paper: [
      ['1990: 22.5 − 13.5 = 9', 'Read both curves (per thousand).'],
      ['1995: 20 − 8.5 = 11.5', 'The gap is wider.'],
      ['2000: 18.5 − 6.5 = 12', 'A little wider still.'],
      ['2010: 18 − 6.7 = 11.3', 'Now it is a little smaller.'],
      ['up, up, down → no one trend', 'It does not go in one direction, and it is not stable either.'],
      { ans: '(d) no trend' },
    ],
  },
  '2018-A-064': {
    see: 'Base year 1970 + 35 years = 2005. So look at the curves from 2005.',
    paper: [
      ['4:  birth rate flat at 18 after 2005 ✓', 'So the birth rate has become stable.'],
      ['2:  death rate also flat, about 6.5 → gap stable ✓', 'The growth rate is the gap.'],
      ['1:  population stable? ✗', 'About 11 more per thousand are still added every year. A stable growth rate is not a stable population.'],
      ['3:  25 → 21 in 1980: {4/25} = 16% ✗', 'It fell by 16% and not by 10%.'],
      { ans: '(d) 2 and 4' },
    ],
  },
  '2018-A-065': {
    see: 'The two graphs look different, but read the values. The scale starts at different points.',
    paper: [
      ['A:  20, 25, 30, 35, 40', 'From 2013 to 2017.'],
      ['B:  20, 25, 30, 35, 40', 'Exactly the same.'],
      ['so (a), (b), (d) ✗', 'The values, the range (20) and the increase are all the same.'],
      ['slope: 5 a year in both ✓', 'Figure A only looks steeper, because its scale begins at 20.'],
      { ans: '(c) slopes are the same' },
    ],
  },
  '2018-A-066': {
    see: 'Each figure has three parts: the main line, the sign at its end, and the legs. Follow each one separately.',
    paper: [
      { grid: [['curve up, dot', 'straight, square', 'curve down, arrow'], ['straight, square', 'curve down, arrow', 'curve up, dot'], ['curve down, arrow', 'curve up, dot', '?']], why: 'Every row has each main line once, always with the same sign at the end.' },
      ['? → straight line with a square', 'It is missing in the third row. So (b), (c) and (d) are out.'],
      { grid: [['2 bent', '3 straight', '4 forked'], ['4 forked', '2 bent', '3 straight'], ['3 straight', '4 forked', '?']], why: 'Now the legs. Again each kind comes once in every row.' },
      ['? → 2 bent legs ✓', 'Figure (a) has both.'],
      { ans: '(a)' },
    ],
  },
  '2018-A-067': {
    see: 'No loss → sales money must be at least the cost. So test the points that are easy to read.',
    paper: [
      ['1000 pieces: 1000 × 400 = 4 lakh,   cost 6 lakh ✗', 'Price from figure B, and cost from figure A. This is a loss.'],
      ['2000 pieces: 2000 × 350 = 7 lakh,   cost 7 lakh ✓', 'They are equal: no loss, no profit.'],
      ['so the least is 2000', 'All the other options are bigger.'],
      { ans: '(a) 2000' },
    ],
  },
  '2018-A-069': {
    see: '12.5% is 1/8. Go year by year: add interest, then take away what he paid.',
    paper: [
      ['22800 + {22800/8} = 22800 + 2850 = 25650', 'The debt at the end of year 1.'],
      ['25650 − 8650 = 17000', 'After the first payment.'],
      ['17000 + 2125 = 19125', 'Year 2: 17000 ÷ 8 = 2125.'],
      ['19125 − 9125 = 10000', 'After the second payment. This is option (b), but one more year of interest comes.'],
      ['10000 + 1250 = 11250', 'Year 3: 10000 ÷ 8 = 1250.'],
      { ans: '(d) ₹11,250' },
    ],
  },
  '2018-A-070': {
    see: 'Two things move. So follow the square and the triangle separately.',
    paper: [
      ['square: one part clockwise each time', 'At the top in I, then upper right, lower right, bottom, lower left, upper left.'],
      ['triangle: one part the other way each time', 'Lower left in I, then bottom, lower right, upper right, top, upper left.'],
      ['6 parts → after 6 steps back at the start', 'So stage VII is the same as stage I.'],
      ['square at the top, triangle at the lower left ✓', 'This is figure (b).'],
      { ans: '(b)' },
    ],
  },
  '2018-A-071': {
    see: 'Dependency ratio = (below 15 + above 64) ÷ (15 to 64). Read the values near each year.',
    paper: [
      ['1:  B, 1985: {0.35/0.47} ≈ 0.74', 'About 0.3 children and 0.05 old people. The values are only rough.'],
      ['B, 2010: {0.45/0.77} ≈ 0.58 ✓', 'It has come down.'],
      ['2:  2035: A {0.47/0.95} ≈ 0.5,   B {0.51/1.03} ≈ 0.5 ✗', 'Both are nearly the same. So A’s is not “much less”.'],
      ['3:  B’s workers still rise till 2030, A’s fall ✓', 'The dotted line goes up in B, and slowly down in A. So the share of workers grows in B.'],
      { ans: '(c) 1 and 3 only' },
    ],
  },
  '2018-A-072': {
    see: 'Four players: Lakshmi (L), brother (B), daughter (D), son (S). Draw the net, and test the two places of the son.',
    paper: [
      ['B directly opposite D', 'Clue (i). So L and S take the other two places, opposite each other.'],
      { grid: [['B', 'S'], ['— net —', '— net —'], ['D', 'L']], why: 'Case 1: the son plays with the brother. Diagonally across from him is D.' },
      ['D is the worst player’s sibling → worst = S', 'D’s sibling is the son.'],
      ['best on the same side → B', 'Clue (iii).'],
      { grid: [['B', 'L'], ['— net —', '— net —'], ['D', 'S']], why: 'Case 2: the son plays with the daughter. Diagonally across from him is B.' },
      ['B is the worst player’s sibling → worst = L, best = B', 'B’s sibling is Lakshmi. Again the brother is on the same side.'],
      { ans: '(a) her brother' },
    ],
  },
  '2018-A-073': {
    see: 'What do the lines do? The repo rate and the reverse repo rate go up again and again.',
    paper: [
      ['repo: 5.5 → 7.5,   reverse repo: 4 → 6.5', 'In about one year.'],
      ['loans become costly → less money in the market', 'Banks pay more to the central bank, so they lend less.'],
      ['less spending → prices rise more slowly', 'This is how a central bank fights inflation ✓.'],
      ['(b) more liquidity ✗', 'It is just the opposite. For that, the rates would go down.'],
      { ans: '(d) anti-inflationary stance' },
    ],
  },
  '2018-A-075': {
    see: 'Look at the strong words: “cannot be sustained without”, “most essential”.',
    paper: [
      ['a table shows numbers side by side', 'It may show rich states with many phones. But it does not say which one causes the other.'],
      ['1:  “cannot be sustained without … telecom” ✗', 'A table can’t prove that nothing else would do.'],
      ['2:  “the most essential condition” ✗', 'For that, we would have to compare telecom with roads, power and all the others.'],
      { ans: '(d) neither' },
    ],
  },
  '2018-A-076': {
    see: 'Direct taxes: corporate and personal income tax. Indirect: excise, customs and service tax.',
    paper: [
      ['direct 1990–91: about 10 + 9 = 19%', 'Read the first points.'],
      ['direct 2010–11: about 41 + 17 = 58%', 'Read the last points. So it has gone up.'],
      ['1:  direct up, so indirect down ✓', 'Both together make 100%.'],
      ['2:  excise has a smaller share ✗', 'This is a share of the total, and not the amount. Other taxes just grew faster. It does not show that the factories made less.'],
      { ans: '(a) 1 only' },
    ],
  },
  '2018-A-077': {
    see: '“Must be true” → look for one case that breaks it.',
    paper: [
      ['x = y + 8', 'x is always 8 more than y. That is all we know.'],
      ['1:  x = 2, y = −6 ✗', 'y is not positive here.'],
      ['2:  x = 10, y = 2 ✗', 'x is positive, and y is positive too.'],
      ['3:  x = −1, y = −9 ✗', 'If x is negative, y is even less. So y is never positive.'],
      { ans: '(d) none of them' },
    ],
  },
}
