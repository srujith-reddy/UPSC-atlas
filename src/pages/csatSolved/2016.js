// Solved CSAT 2016: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const group = (why) => ({ grid: [['P', 'student', 'unmarried'], ['S', 'student', 'unmarried'], ['Q', 'lawyer', 'man'], ['R', 'artist', 'T’s wife'], ['T', 'doctor', 'man']], why })
const boxes = (why) => ({ grid: [['place', 'box', 'ball', 'colour'], ['1', 'D', 'football', 'b / y'], ['2', 'C', 'cricket', 'green'], ['3', 'B', 'volleyball', 'b / y'], ['4', 'F', 'hockey', 'indigo'], ['5', 'E', 'golf', 'violet'], ['6', 'A', 'tennis', 'orange']], why })
const friends = (why) => ({ grid: [['A', 'Kumar', 'sweater', 'white'], ['B', 'Singh', 'jacket', 'black'], ['C', 'Ribeiro', 'tie', 'blue']], why })

export default {
  '2016-A-007': {
    see: 'The cause must be in what both sick people ate, and not in what the healthy ones ate.',
    paper: [
      ['B: grapes, oranges     C: oranges, pineapple, apple', 'The two sick people.'],
      ['common: oranges', 'Only this is in both.'],
      ['A and D: no oranges ✓', 'They are healthy, and that fits. They ate grapes, pineapple and apple, so those are safe.'],
      { ans: '(d) oranges' },
    ],
  },
  '2016-A-008': {
    see: 'Population growth = births − deaths. Test which facts can make it bigger.',
    paper: [
      ['births down slowly, deaths down fast → gap grows ✓', 'So growth increases. This is statement 2.'],
      ['(a) migration ✗', 'Moving inside the country does not change the total.'],
      ['(b) “death rate only” ✗', 'The birth rate changes too, so “only” is wrong.'],
      ['(c) “increase in birth rate” ✗', 'No statement says that the birth rate goes up.'],
      { ans: '(d) deaths fall faster than births' },
    ],
  },
  '2016-A-009': {
    see: 'Add up North–South and East–West separately. Then go back.',
    paper: [
      { path: [['N', 3, '3'], ['W', 3, '3'], ['S', 4, '4']], start: 'Start', end: 'X', why: 'Draw the three parts.' },
      ['North 3 − South 4 = 1 km South', 'He is 1 km below the start.'],
      ['West 3', 'And 3 km to the left.'],
      ['back: 3 km East, 1 km North ✓', 'The opposite of both.'],
      { ans: '(b) 3 km east, then 1 km north' },
    ],
  },
  '2016-A-010': {
    see: '“Either … or” means that at least one of them happens. What breaks this?',
    paper: [
      ['picnic only ✓,   trekking only ✓', 'Both keep the promise. So (a) and (c) don’t break it.'],
      ['(b) others encourage it', 'This says nothing about what we do.'],
      ['neither → claim is false ✓', 'Only this goes against it.'],
      { ans: '(d) neither picnic nor trekking' },
    ],
  },
  '2016-A-011': {
    see: 'Who does not know music? All the men, and also some of the women.',
    paper: [
      ['30 men: none knows music', 'Six men would fit.'],
      ['20 women: “many” know it, not all', 'So a few women don’t know it. They would fit too.'],
      ['6 men?  6 women?  mixed?', 'All these are possible.'],
      { ans: '(d) nothing can be said' },
    ],
  },
  '2016-A-012': {
    see: 'Five seats in a circle. Fix A, and place the others.',
    paper: [
      ['A in seat 1 → neighbours are seats 2 and 5', 'Two seats away are 3 and 4.'],
      ['C next to A,  D two seats away,  B not next to A', 'So the other neighbour of A must be E.'],
      { grid: [['1', '2', '3', '4', '5'], ['A', 'C', 'D', 'B', 'E'], ['A', 'C', 'B', 'D', 'E']], why: 'B and D fill seats 3 and 4 in either order.' },
      ['1:  D next to B ✓', 'In both.'],
      ['2:  E next to A ✓', 'In both.'],
      ['3:  D and C two seats apart ✗', 'In the first row they sit side by side.'],
      { ans: '(b) 1 and 2 only' },
    ],
  },
  '2016-A-013': {
    see: 'They all meet together after the LCM of the days.',
    paper: [
      { lcm: [2, 3, 4, 5, 6], why: 'Every 2nd, 3rd, 4th, 5th and 6th day.' },
      ['{180/60} = 3', 'On day 60, day 120 and day 180.'],
      { ans: '(d) 3' },
    ],
  },
  '2016-A-015': {
    see: 'P and S are students. So the three jobs belong to Q, R and T.',
    paper: [
      ['Q: not doctor, not artist → lawyer', 'Only one is left for Q.'],
      ['R: not doctor → artist', 'The lawyer is gone.'],
      ['T → doctor ✓', 'The last one.'],
      { ans: '(a) T' },
    ],
  },
  '2016-A-016': {
    see: 'Use the same table: only Q, R and T have jobs.',
    paper: [
      group('Q is the lawyer, because he is neither doctor nor artist. T is married to a woman of the group.'),
      ['R: not doctor, not lawyer → artist ✓', 'So T is the doctor.'],
      { ans: '(c) R' },
    ],
  },
  '2016-A-017': {
    see: 'T is married to someone in the group. Cross out who can’t be the wife.',
    paper: [
      ['P, S ✗', 'They are unmarried.'],
      ['Q ✗', 'Q is a brother, so he is a man.'],
      ['only R is left ✓', 'So T and R are the couple.'],
      { ans: '(b) T' },
    ],
  },
  '2016-A-018': {
    see: 'Who has only one job left?',
    paper: [
      ['jobs are for Q, R, T', 'P and S are students.'],
      ['Q: ~~doctor~~  ~~artist~~  → lawyer ✓', 'It is given directly.'],
      { ans: '(b) Q' },
    ],
  },
  '2016-A-019': {
    see: '“Definitely a man” → look for a word that tells it.',
    paper: [
      ['Q is the __brother__ of P ✓', 'So Q is a man.'],
      ['P, S: students, man or woman not told', 'We can’t say.'],
      ['T is a man too', 'But he is not among the options.'],
      { ans: '(c) Q' },
    ],
  },
  '2016-A-020': {
    see: 'Find how many good pieces come in one day.',
    paper: [
      ['1000 − 50 = 950', '5% of 1000 is 50, and these can’t be sold.'],
      ['{19000/950} = 20', 'Order ÷ good pieces a day. With 1000 a day you get 19, the trap.'],
      { ans: '(c) 20 days' },
    ],
  },
  '2016-A-026': {
    see: 'Four periods, but how many breaks are inside the time? After the last period the class is over.',
    paper: [
      ['11:00 to 2:27 = 207 min', '3 hours are 180, and 27 more.'],
      ['3 breaks × 5 = 15', 'Between four periods there are three breaks.'],
      ['207 − 15 = 192', 'Only for teaching.'],
      ['{192/4} = 48', 'Each period. (With 4 breaks you get 46.75, which is not “exact”.)'],
      { ans: '(a) 48 minutes' },
    ],
  },
  '2016-A-027': {
    see: 'Read the rule: the faster one of the pair always brings the lamp back. So let A go with everyone.',
    paper: [
      ['A + D go: 10,   A back: 1', 'The slower one sets the time.'],
      ['A + C go: 7,   A back: 1', 'The same with C.'],
      ['A + B go: 2,   A back: 1', 'The lamp has to go back to its place at the end.'],
      ['A crosses alone: 1', 'Without the lamp, as the question says.'],
      ['10 + 1 + 7 + 1 + 2 + 1 + 1 = 23', 'Add them. The order of B, C and D makes no difference.'],
      { ans: '(a) 23 minutes' },
    ],
  },
  '2016-A-028': {
    see: 'Compare sugar per water. Make the fractions simple.',
    paper: [
      ['A: {30/180} = {1/6}', 'Sugar ÷ water.'],
      ['B: {40/280} = {1/7}', 'The most sugar, but also the most water.'],
      ['C: {20/100} = {1/5}', 'The sweetest.'],
      ['{1/7} < {1/6} < {1/5}', 'With 1 on top, the bigger bottom is the smaller fraction. So B is the least sweet.'],
      { ans: '(d) less sweet than C' },
    ],
  },
  '2016-A-029': {
    see: 'Number of students × same number of rupees → a square.',
    paper: [
      ['443 − 2 = 441', 'Take the extra ₹2 away.'],
      ['n² = 441 → n = 21', '21 × 21 = 441.'],
      { ans: '(b) 21' },
    ],
  },
  '2016-A-030': {
    see: 'Find how many she has right, and how many she needs.',
    paper: [
      ['70% of 10 = 7,   40% of 30 = 12,   60% of 30 = 18', 'Each part separately.'],
      ['7 + 12 + 18 = 37', 'Correct answers.'],
      ['60% of 70 = 42', 'Needed for passing.'],
      ['42 − 37 = 5', 'How many more.'],
      { ans: '(b) 5' },
    ],
  },
  '2016-A-031': {
    see: 'Go step by step: very tall boys → boys → students → girls.',
    paper: [
      ['{3/4} of boys = 18 → boys = 24', '18 ÷ 3 = 6 is one quarter, and 4 × 6 = 24.'],
      ['{2/3} of students = 24 → students = 36', '24 ÷ 2 = 12 is one third.'],
      ['36 − 24 = 12', 'The rest are girls.'],
      { ans: '(b) 12' },
    ],
  },
  '2016-A-032': {
    see: 'Write the statements with ≥ and >. Then make a chain.',
    paper: [
      ['A ≥ B', 'Same age or older.'],
      ['D ≥ C', 'The same for D.'],
      ['B > C', 'Older.'],
      ['A ≥ B > C → A > C ✓', 'There is a strict sign in the chain, so A is surely older than C.'],
      ['(a) and (c) ✗,  (b) ✗', 'In (a) and (c) the ages may be equal. And B and D are not compared at all.'],
      { ans: '(d) A is older than C' },
    ],
  },
  '2016-A-033': {
    see: 'Two groups with their averages, and the average of all → cross method.',
    paper: [
      ['5200 − 5000 = 200', 'Men are 200 above.'],
      ['5000 − 4200 = 800', 'Women are 800 below.'],
      ['men : women = 800 : 200 = 4 : 1', 'Turned round: the average is nearer to the bigger group.'],
      ['{4/5} = 80%', '4 parts of 5 are men.'],
      { ans: '(b) 80%' },
    ],
  },
  '2016-A-034': {
    see: 'First place the boxes from left to right. C is fifth from the right, so it is in place 2.',
    paper: [
      ['A = 6 (tennis, orange),   C = 2 (cricket, green)', 'Given directly.'],
      ['B = 3 (volleyball)', 'B is next to C. If B were in place 1, hockey could not come next to it, because C is there.'],
      ['hockey = 4,   golf = 5', 'Hockey is between volleyball and golf.'],
      ['hockey: not D, not E → F', 'A, B and C have other balls.'],
      ['golf: not D → E ✓', 'So D is in place 1 with the football.'],
      { ans: '(b) E' },
    ],
  },
  '2016-A-035': {
    see: 'Now the colours. Fill the table, and see what is certain.',
    paper: [
      boxes('b / y means blue or yellow. Golf is in the violet box. Hockey is not in blue or yellow.'),
      ['F: only indigo is left ✓', 'Green, violet and orange are taken, and blue and yellow are not allowed for hockey.'],
      ['D and B: blue and yellow, order not known', 'So (a) and (c) are not certain.'],
      { ans: '(b) F is painted indigo' },
    ],
  },
  '2016-A-036': {
    see: 'The football is in box D. What do we know of its colour?',
    paper: [
      boxes('The table from the other two questions.'),
      ['D: blue or yellow', 'No clue separates the boxes D and B.'],
      ['two answers → can’t say', 'So the data are not enough.'],
      { ans: '(c) cannot be determined' },
    ],
  },
  '2016-A-037': {
    see: 'Take Z = 100. The last comparison is with X, and not with Z.',
    paper: [
      ['X = 100 − 20 = 80', '20% less.'],
      ['Y = 100 − 28 = 72', '28% less.'],
      ['80 − 72 = 8', 'Y is 8 less than X.'],
      ['{8/80} = 10%', '“Less than X” → divide by X. With 100 you would get 8%, the trap.'],
      { ans: '(b) 10%' },
    ],
  },
  '2016-A-038': {
    see: 'Follow one train from A until it can start again from A. In that time a new train is needed every day.',
    paper: [
      ['start 6 AM, day 1 + 42 h → midnight after day 2', '6 AM to 6 AM is 24 hours, and 18 more hours end at midnight.'],
      ['it can leave B at 6 AM on day 3', 'The next start.'],
      ['back at A: ready on day 5', 'Again two days later.'],
      ['day 1, 2, 3, 4 from A → 4 trains', 'On day 5 the first train is back. On days 3 and 4 the trains that started from B also come into use.'],
      ['from A: 2 trains (days 1, 2),   from B: 2 trains (days 1, 2)', 'From day 3 each station uses the trains that have come from the other one.'],
      ['2 + 2 = 4', 'So four trains are enough.'],
      { ans: '(c) 4' },
    ],
  },
  '2016-A-039': {
    see: 'The area of the tin becomes the surface of the cube. A closed cube has 6 faces.',
    paper: [
      ['12 × 8 = 96', 'The area of the sheet.'],
      ['6 × side² = 96 → side² = 16', '96 ÷ 6.'],
      ['side = 4', '4 × 4 = 16. So the sheet gives six squares of 4 × 4: three in a row, two rows ✓.'],
      { ans: '(c) 4 cm' },
    ],
  },
  '2016-A-040': {
    see: 'How many different answer rows are possible? No two are the same.',
    paper: [
      { slots: ['2', '2', '2', '2', '2'], under: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'], why: 'True or false for each question.' },
      ['2 × 2 × 2 × 2 × 2 = 32', 'Multiply the choices. 5 × 2 = 10 is the trap.'],
      { ans: '(d) 32' },
    ],
  },
  '2016-A-051': {
    see: 'Work with the totals, then and now.',
    paper: [
      ['{80/5} = 16', 'The average 3 years ago.'],
      ['5 × 3 = 15 → 80 + 15 = 95', 'All five are 3 years older today.'],
      ['now: 6 × 16 = 96', 'Six people with the baby, and the same average.'],
      ['96 − 95 = 1', 'The baby’s age.'],
      { ans: '(b) 1 year' },
    ],
  },
  '2016-A-052': {
    see: 'Total = basic + allowance. The two totals are equal.',
    paper: [
      ['165% of x = 180% of y', '100 + 65 and 100 + 80.'],
      ['x : y = 180 : 165', 'Turned round, because the products are equal.'],
      ['= 12 : 11', 'Divide both by 15.'],
      { ans: '(d) 12 : 11' },
    ],
  },
  '2016-A-053': {
    see: 'He stands on step 1. So find the number of the middle step.',
    paper: [
      ['1 + 4 = 5', 'The middle step is the 5th.'],
      ['4 below it → 4 above it', 'That is what “middle” means.'],
      ['4 + 1 + 4 = 9', 'All the steps.'],
      { ans: '(b) 9' },
    ],
  },
  '2016-A-054': {
    see: 'Clue 1 has much in it: there is a white sweater, and B and Ribeiro are two different people.',
    paper: [
      ['C: tie,   B: not the sweater → B: jacket, A: white sweater', 'One garment for each.'],
      ['Ribeiro ≠ B', '“Neither B nor Ribeiro” names two people.'],
      ['Ribeiro ≠ A', 'He does not wear the white sweater, but A does.'],
      ['so C is Ribeiro ✓', 'Only C is left.'],
      { ans: '(a) Ribeiro' },
    ],
  },
  '2016-A-055': {
    see: 'The tie belongs to C, and C is Ribeiro. So use the clue about his colour.',
    paper: [
      friends('A wears the white sweater. Kumar does not wear a jacket, and Singh has nothing white, so A is Kumar and B is Singh.'),
      ['C: not white (sweater), not black (clue 5) → blue ✓', 'So the jacket is black.'],
      { ans: '(b) blue' },
    ],
  },
  '2016-A-056': {
    see: 'Just cross out for the sweater.',
    paper: [
      ['~~C~~', 'C wore a tie.'],
      ['~~B~~', 'B did not wear the sweater (clue 1).'],
      ['A ✓', 'Only A is left.'],
      { ans: '(a) A' },
    ],
  },
  '2016-A-061': {
    see: 'Cut the word into two halves, and see what happens to each.',
    paper: [
      ['SYS | TEM → SYS | MET', 'Both halves are turned round. SYS looks the same from both sides.'],
      ['NEA | RER → AEN | RER ✓', 'The same rule. Here RER looks the same.'],
      ['FRAC | TION → CARF | NOIT', 'Turn both halves round.'],
      { ans: '(d) CARFNOIT' },
    ],
  },
  '2016-A-062': {
    see: '“Not necessarily true” → one example is enough. Take 5 and 10.',
    paper: [
      ['(b) 5 + 10 = 15 ✗', '15 is not divisible by 10. So this is the one.'],
      ['(a) 10 − 5 = 5 ✓', 'A difference of multiples of 5 is always a multiple of 5.'],
      ['(c) 5 × 10 = 50 ✓', 'Each brings one 5, so 25 is in the product.'],
      ['(d) 25 + 100 = 125 ✓', 'Both squares are divisible by 5.'],
      { ans: '(b)' },
    ],
  },
  '2016-A-063': {
    see: 'All of the 200s begin with 2. Then add only those from the 100s that end with 2.',
    paper: [
      ['200 to 299 → 100', 'All begin with 2. Those that end with 2 are already in here.'],
      ['102, 112, … 192 → 10', 'One in each group of ten.'],
      ['100 + 10 = 110', '300 begins with 3 and ends with 0, so it is not counted.'],
      { ans: '(a) 110' },
    ],
  },
  '2016-A-072': {
    see: '3 has the most rules: it can’t come after 1 or 2. So 3 is first, or it comes right after 4.',
    paper: [
      ['3 first: 3 1 4 2 ✓   3 4 1 2 ✓   3 4 2 1 ✓', '2 can’t follow 3, and 4 can’t be last (so 3 1 2 4 is out).'],
      ['4 3 first: 4 3 1 2 ✓', '4 3 2 1 has 3 and 2 together ✗.'],
      ['4 3 in the middle: 2 4 3 1 ✓', '1 can’t be first.'],
      ['4 3 at the end: 2 1 4 3 ✓', '1 2 4 3 begins with 1 ✗.'],
      ['3 + 1 + 1 + 1 = 6', 'Count them.'],
      { ans: '(a) 6' },
    ],
  },
  '2016-A-074': {
    see: 'Find the number of boys. Then see how many boys are ahead of Kamal.',
    paper: [
      ['girls : boys = 2 : 1 → boys = 20', '60 ÷ 3.'],
      ['17 − 1 = 16 ahead of him', 'He is the seventeenth.'],
      ['16 − 9 = 7 boys ahead', '9 of them are girls.'],
      ['20 − 7 − 1 = 12', 'Take away these boys and Kamal himself. Forgetting him gives 13, the trap.'],
      { ans: '(b) 12' },
    ],
  },
  '2016-A-077': {
    see: 'One amount is per month, and the other per year. Make them the same.',
    paper: [
      ['{120000/12} = 10000 a month', 'The increase.'],
      ['{10000/5} = 2000', 'It is shared by 5 in the average.'],
      ['10000 + 2000 = 12000', 'Old average + increase.'],
      { ans: '(a) Rs. 12,000' },
    ],
  },
  '2016-A-078': {
    see: 'For each apple he runs there and back. So double every distance.',
    paper: [
      ['5, 8, 11, 14, 17, 20', 'The first is at 5 m, and then 3 m more each time.'],
      ['5 + 8 + 11 + 14 + 17 + 20 = 75', 'One way. This is option (c), the trap.'],
      ['75 × 2 = 150', 'There and back.'],
      { ans: '(d) 150 m' },
    ],
  },
  '2016-A-080': {
    see: 'Discount is on the marked price. Gain is on the cost price.',
    paper: [
      ['770 − 77 = 693', '10% off the marked price.'],
      ['110% of cost = 693', '10% gain.'],
      ['693 ÷ 1.1 = 630', 'Go back to the cost.'],
      { ans: '(c) Rs. 630' },
    ],
  },
}
