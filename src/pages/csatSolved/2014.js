// Solved CSAT 2014: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const profit = { grid: [['', '1995', '1996', '1997', '1998', '1999', '2000'], ['A', '3000', '4000', '5000', '3400', '4000', '6000'], ['B', '4000', '4000', '4000', '4000', '5000', '5600']], why: 'Read the graph once and write it down in rupees. A is the thick line. Four questions use it.' }

export default {
  '2014-A-006': {
    see: '“Together” → LCM of the intervals.',
    paper: [
      { lcm: [6, 7, 8, 9, 12], why: 'The seconds after which all five fire together.' },
      ['1 hour = 3600 seconds', 'The LCM is in seconds, so change the hour.'],
      ['3600 ÷ 504 ≈ 7.1 → 7', 'Seven full rounds fit. (The first shots at the start are not counted.)'],
      { ans: '(b) 7' },
    ],
  },
  '2014-A-007': {
    see: 'Take the smallest row as a. The other rows have 3, 6, 9 … more. Test each option.',
    paper: [
      ['3 rows: 630 − (3 + 6) = 621 → ÷ 3 = 207 ✓', 'Take the extra children away. The rest must be shared equally.'],
      ['4 rows: 630 − (3 + 6 + 9) = 612 → ÷ 4 = 153 ✓', 'It works.'],
      ['5 rows: 630 − (3 + 6 + 9 + 12) = 600 → ÷ 5 = 120 ✓', 'It works.'],
      ['6 rows: 630 − (3 + 6 + 9 + 12 + 15) = 585 → ÷ 6 = 97.5 ✗', 'Half a child is not possible.'],
      { ans: '(d) 6' },
    ],
  },
  '2014-A-008': {
    see: 'Seven steps, and B is in the middle, so on the 4th. Write from top to bottom.',
    paper: [
      ['C > A > E', 'A is above E and below C.'],
      ['A > G > B', 'G is between A and B. So C, A and G are the three above B.'],
      ['B > E > F', 'E is between B and F.'],
      ['E > F > D', 'F is between E and D.'],
      ['C A G ((B)) E F D', 'B is really in the middle ✓. The last one is D.'],
      { ans: '(c) D' },
    ],
  },
  '2014-A-009': {
    see: 'Make a chain of heights.',
    paper: [
      ['A > B,   C > A,   D > C,   E > all', 'The four facts.'],
      ['E > D > ((C)) > A > B', 'The third of five is the middle.'],
      { ans: '(c) C' },
    ],
  },
  '2014-A-010': {
    see: 'Draw a map. Start with E, and put the others one by one.',
    paper: [
      { draw: { w: 170, h: 160, lines: [[85, 25, 85, 135], [85, 25, 135, 25], [85, 135, 135, 135], [35, 80, 85, 80]], circles: [[85, 25, 3], [135, 25, 3], [85, 80, 3], [35, 80, 3], [85, 135, 3], [135, 135, 3]], text: [[85, 17, 'A'], [135, 17, 'C'], [99, 86, 'D'], [35, 72, 'F'], [85, 154, 'E'], [135, 154, 'B']] }, why: 'B is 1 km east of E. A is 2 km north of E. C is 1 km east of A. D is 1 km south of A. F is 1 km west of D.' },
      ['A, D, E on one line ✓', 'D is just in the middle between A and E.'],
      { ans: '(b) A, D, E' },
    ],
  },
  '2014-A-011': {
    see: 'C has the most rules. He can’t sit next to A or next to D.',
    paper: [
      ['C can only be next to B', 'Only B is left. So C has just one neighbour, and sits at an end.'],
      ['C B _ _', 'B is second.'],
      ['C B A D', 'A sits next to B. D takes the last seat.'],
      ['next to D: only A ✓', 'D is at the other end.'],
      { ans: '(b) A' },
    ],
  },
  '2014-A-019': {
    see: 'Those who speak both are inside each of the two groups.',
    paper: [
      ['only English: 21 − 10 = 11', '10 of the 21 speak Hindi too.'],
      ['only Hindi: 50 − 21 = 29', 'All the others can’t speak English, so they speak only Hindi.'],
      ['Hindi: 29 + 10 = 39', 'Add those who speak both.'],
      { venn: { names: ['English', 'Hindi'], n: [11, 10, 29] }, why: 'Check: 11 + 10 + 29 = 50 ✓.' },
      ['39, 29, 11', 'In the order of the question.'],
      { ans: '(d) 39, 29 and 11' },
    ],
  },
  '2014-A-020': {
    see: 'Take a garden of 10 by 10.',
    paper: [
      ['10 × 10 = 100', 'The old area.'],
      ['length 14, width 8', '40% more, and 20% less.'],
      ['14 × 8 = 112', 'The new area.'],
      ['112 − 100 = 12 → + 12%', 'Just 40 − 20 = 20 is the trap in (a).'],
      { ans: '(b) increased by 12%' },
    ],
  },
  '2014-A-021': {
    see: 'Three facts about each book. Cross out step by step.',
    paper: [
      ['green: B, C, E, F', 'Given.'],
      ['old: C, E, F', 'A, B and D are new.'],
      ['medical: D, E, F', 'A, B and C are law reports.'],
      ['in all three lists: E, F ✓', 'C is old and green, but a law report.'],
      { ans: '(b) E and F' },
    ],
  },
  '2014-A-022': {
    see: 'The gaps are 1, 2, 3 … So the points are at 1, 3, 6, 10 …',
    paper: [
      ['from the left: 1, 3, 6, 10, 15, 21, 28', 'The next one would be 36, but that is the end of the line.'],
      ['from the right: 35, 33, 30, 26, 21, 15, 8', 'Take each away from 36.'],
      ['common: 15 and 21', 'These two are in both lists.'],
      ['7 + 7 − 2 = 12', 'Count the common points only once.'],
      { ans: '(b) 12' },
    ],
  },
  '2014-A-024': {
    see: 'Each musician is in just one group: three, exactly two, or only one instrument.',
    paper: [
      ['all three: 5% of 120 = 6', 'First group.'],
      ['exactly two: 30', 'Given.'],
      ['guitar alone: 40', 'Given.'],
      ['120 − 6 − 30 − 40 = 44', 'What is left plays only the violin or only the flute.'],
      { ans: '(b) 44' },
    ],
  },
  '2014-A-025': {
    see: 'A card shows 2 at the end if it was turned an odd number of times.',
    paper: [
      ['1 try: 4 turns, but 6 cards ✗', 'Two cards stay as they are.'],
      ['2 tries: 8 turns ✗', 'In 2 tries each card must be turned just once (odd). That needs 6 turns, and not 8.'],
      ['3 tries: 3 × 4 = 12 turns', 'All six need an odd number: 1 or 3 turns each.'],
      ['12 = 3 + 3 + 3 + 1 + 1 + 1 ✓', 'So three cards are turned in every try, and the other three only once.'],
      { grid: [['card', '1', '2', '3', '4', '5', '6'], ['try 1', '✓', '✓', '✓', '✓', '', ''], ['try 2', '✓', '✓', '✓', '', '✓', ''], ['try 3', '✓', '✓', '✓', '', '', '✓']], why: 'Four cards in each try. At the end all six show 2.' },
      { ans: '(a) 3' },
    ],
  },
  '2014-A-034': {
    see: 'The same profit → the two lines meet exactly at a year.',
    paper: [
      profit,
      ['1996: 4000 and 4000 ✓', 'The lines cross between other years too, but only 1996 is a marked year.'],
      { ans: '(b) 1996' },
    ],
  },
  '2014-A-035': {
    see: '“B and A” → B − A. The sign matters.',
    paper: [
      profit,
      ['1998: 4000 − 3400 = 600', 'B is above A in that year, so it is plus.'],
      { ans: '(c) + ₹600' },
    ],
  },
  '2014-A-036': {
    see: 'Only A’s line, and only the last two years.',
    paper: [
      profit,
      ['6000 − 4000 = 2000', 'A in 2000, minus A in 1999.'],
      { ans: '(d) ₹2,000' },
    ],
  },
  '2014-A-037': {
    see: '“Non-decreasing” means that it never goes down. Staying the same is allowed.',
    paper: [
      profit,
      ['B: 4000, 4000, 5000, 5600', '1997 to 2000.'],
      ['same, up, up → never down ✓', 'It is not “steady”, because it goes up later.'],
      { ans: '(b) non-decreasing' },
    ],
  },
  '2014-A-039': {
    see: 'Write down the parts of the figure, from top to bottom. Then look for all of them in one option.',
    paper: [
      ['short bar on top, open to the right', 'Part 1.'],
      ['a line down to the right, and then down to the left', 'Part 2: like the sign >.'],
      ['short bar at the bottom, and a line up to the right', 'Part 3.'],
      ['(c) has the top bar, the bend, the bottom bar and the last line ✓', 'Its other lines are only there to hide the figure.'],
      ['(a), (b), (d) ✗', 'In these the bend or the top bar is not in the right place.'],
      { ans: '(c)' },
    ],
  },
  '2014-A-040': {
    see: 'Compare the first box of each row with the second.',
    paper: [
      { grid: [['↑ ↑', '↑ ↓', '↓ ↑'], ['↑ →', '↑ ←', '↓ →'], ['↑ ↓', '?', '↓ ↓']], why: 'Copy the matrix.' },
      ['box 2: the second arrow is turned round', '↑ ↑ becomes ↑ ↓, and ↑ → becomes ↑ ←.'],
      ['box 3: the first arrow is turned round ✓', 'It is true in all three rows. So the rule is good.'],
      ['↑ ↓ → ↑ ↑', 'Turn the second arrow in the last row.'],
      { ans: '(b) ↑ ↑' },
    ],
  },
  '2014-A-042': {
    see: 'First − second is very near to the third. So look at the small difference.',
    paper: [
      ['29 − 13 = 16,   16 + 2 = 18', 'Row 1: 2 more.'],
      ['30 − 27 = 3,   3 + 0 = 3', 'Row 3: nothing more.'],
      ['so row 2: + 1', '2, 1, 0 going down.'],
      ['33 − X + 1 = 19 → X = 15', 'This gives the answer of the UPSC key.'],
      ['be careful: 29 + 13 + 18 = 60 = 30 + 27 + 3', 'If you use “every row adds up to 60”, you get 8, which is option (d). That rule looks just as good, but the key says 15.'],
      { ans: '(b) 15' },
    ],
  },
  '2014-A-043': {
    see: 'Count the circles and the triangles separately.',
    paper: [
      { grid: [['circles', '', ''], ['4', '3', '2'], ['3', '2', '1'], ['2', '1', '?']], why: 'One less with each step to the right. So the last box has 0 circles.' },
      { grid: [['triangles', '', ''], ['2', '3', '4'], ['1', '2', '3'], ['0', '1', '?']], why: 'One more with each step. So the last box has 2 triangles.' },
      ['0 circles, 2 triangles ✓', 'Only (a) has no circle.'],
      { ans: '(a)' },
    ],
  },
  '2014-A-044': {
    see: 'Every route must pass U and V. So cut the way into three parts.',
    paper: [
      { slots: ['3', '2', '3'], under: ['S to U', 'U to V', 'V to T'], why: 'S to U: over the top, straight, or below. U to V has no straight line in the middle.' },
      ['3 × 2 × 3 = 18', 'Any way of one part goes with any way of the next. Adding them, 8, is wrong.'],
      { ans: '(d) 18' },
    ],
  },
  '2014-A-045': {
    see: 'Follow one bead at a time. Write which half is dark.',
    paper: [
      { grid: [['bead', '1', '2', '3', '4'], ['top left', '←', '→', '↓', '↑'], ['top right', '↑', '↓', '→', '←'], ['low left', '→', '←', '↑', '↓'], ['low right', '↓', '↑', '←', '→']], why: 'The arrow shows the dark side. Each bead has been dark on all four sides after four figures.' },
      ['so figure 5 = figure 1', 'After all four, it starts again.'],
      ['← ↑ → ↓ ✓', 'Top left, top right, low left, low right. This is (b).'],
      { ans: '(b)' },
    ],
  },
  '2014-A-046': {
    see: 'All ring together → LCM.',
    paper: [
      { lcm: [18, 24, 32], why: 'Minutes until the next time together.' },
      ['288 = 4 × 60 + 48', '4 hours and 48 minutes.'],
      ['8:00 + 4:48 = 12:48', 'Add it to 8 o’clock.'],
      { ans: '(b) 12:48 hrs' },
    ],
  },
  '2014-A-047': {
    see: '“Values of all things except one would not.” What is this one thing?',
    paper: [
      ['all prices double', 'Bread, coal, work: compared with each other, nothing has changed.'],
      ['₹10 now buys only half as much', 'So the thing that has changed is money.'],
      ['value of money → half ✓', 'This is the “one”.'],
      ['(a) “all things constant” ✗', 'It forgets the “except one”.'],
      { ans: '(d) the value of money would be halved' },
    ],
  },
  '2014-A-048': {
    see: '₹10 is 80% of the fare. So find 100%.',
    paper: [
      ['80% = 10 → 100% = 12.5', '10 ÷ 0.8. It is the fare for two.'],
      ['10 + 3 = 13', 'What A has now.'],
      ['13 − 12.5 = 0.5 → 50 paise left ✓', 'So it is enough, with a little more.'],
      { ans: '(c)' },
    ],
  },
  '2014-A-049': {
    see: 'Equal instalments → the number of instalments goes with the percentage.',
    paper: [
      ['60% = 18', 'Given.'],
      ['10% = 3', 'Divide by 6.'],
      ['100% = 30', 'Multiply by 10.'],
      { ans: '(c) 30' },
    ],
  },
  '2014-A-051': {
    see: 'The statement: liberty is real only if the government can be held back.',
    paper: [
      ['liberty needs a check on power', 'The main idea.'],
      ['check = restraint', 'So liberty and restraint belong together. This is (d) ✓.'],
      ['(a) “in a court of law” ✗', 'This is only one way of calling to account. It does not say why liberty needs it.'],
      ['(b), (c) ✗', 'They are about identity and basic needs, which are not in the statement.'],
      { ans: '(d)' },
    ],
  },
  '2014-A-059': {
    see: 'First decide: medieval or modern this year? Then who among them?',
    paper: [
      ['last year A → medieval', 'Modern poets come every second year. So this year it is E, F, G or H.'],
      ['F ✗', 'The paper-setter does not like to ask about F.'],
      ['he likes F → he likes E too ✓', '“Those who like F like E also.”'],
      ['H, G: nothing known', 'No sign that he likes them. And C is medieval.'],
      { ans: '(b) E' },
    ],
  },
  '2014-A-060': {
    see: 'Three violinists: two are named. Find the third.',
    paper: [
      ['violin: Girija, Vanaja, ?', 'Given.'],
      ['Jalaja ✗   Shailaja ✗', 'They don’t play the violin.'],
      ['singers: Jalaja, Vanaja, Shailaja, Tanuja → two of them play the violin', 'Vanaja is one. So the other is Tanuja.'],
      ['Tanuja is a dancer too ✓', 'It is given.'],
      { ans: '(d) Tanuja' },
    ],
  },
  '2014-A-061': {
    see: 'Only the numbers 1 to 9 are allowed. That removes one of the two possible values each time.',
    paper: [
      ['P = 4,  T = 9 or −1', 'The difference is 5.'],
      ['T = 9', '−1 is not between 1 and 9.'],
      ['N = 6 or 12', 'The difference to 9 is 3.'],
      ['N = 6', '12 is too big.'],
      { ans: '(d) 6' },
    ],
  },
  '2014-A-062': {
    see: 'Who is in each group? A fair comparison needs similar groups.',
    paper: [
      ['army: young, healthy, chosen people', 'So fewer deaths are no surprise.'],
      ['civilians: also babies, old and sick people', 'So more deaths are natural.'],
      ['different kinds of people → no fair comparison ✓', '“Heterogeneity” means just this: they are not of the same kind.'],
      ['(a), (c) ✗', 'They draw a conclusion about the army from this unfair comparison.'],
      { ans: '(d)' },
    ],
  },
  '2014-A-063': {
    see: 'The statement gives only the numbers of accidents, and no reasons.',
    paper: [
      ['buses > cars,   buses > trucks', 'All that we know.'],
      ['(a) more buses? ✗', 'The number of vehicles is not given.'],
      ['(b) careful?  (c) skilled? ✗', 'Nothing is said about the drivers.'],
      { ans: '(d) none of the above' },
    ],
  },
  '2014-A-064': {
    see: 'An assumption is the hidden link. What links “no political leader” with “the military takes over”?',
    paper: [
      ['no leadership → an empty place', 'A vacuum.'],
      ['military comes in → fills it ✓', 'This is the thought behind the passage.'],
      ['(a) ✗', 'The passage shows that leadership is important.'],
      ['(c) “inevitable for development” ✗', 'The passage says “likelihood”, and does not call it good or needed.'],
      { ans: '(b)' },
    ],
  },
  '2014-A-065': {
    see: 'A + B = C + D, and all have ₹100. So each pair has 50.',
    paper: [
      ['C + D = 50,  C = half of D', 'So there are 3 parts: C has 1, D has 2.'],
      ['D = {100/3} ≈ 33.3,   C ≈ 16.7', '50 ÷ 3 × 2.'],
      ['A = 33.3 + 5 = 38.3', 'Alok has 5 more than Dinesh.'],
      ['B = 50 − 38.3 = 11.7', 'The rest of the first pair.'],
      ['Alok has the most ✓', 'Quick way: A is more than B, and more than D, and D is more than C.'],
      { ans: '(a) Alok' },
    ],
  },
  '2014-A-066': {
    see: 'Fill the week. Literature goes last, as it has the only “not”.',
    paper: [
      { grid: [['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['Music', 'Sports', 'Maths', 'History', '', '', 'free']], why: 'History is on the day after Maths.' },
      ['Literature: not Friday → Saturday', 'Only these two days are left.'],
      ['Friday → free ✓', 'He has five subjects for six days.'],
      { ans: '(d) Friday' },
    ],
  },
  '2014-A-067': {
    see: 'After the change, A stands where B was. So B’s old place is known from both sides.',
    paper: [
      ['B’s old place: 18th from the left, 10th from the right', 'The first from A’s new place, and the second is given.'],
      ['18 + 10 − 1 = 27', 'This place is counted from both sides, so take 1 away.'],
      ['27 − 2 = 25', 'Without A and B, as asked. 27 is the trap in (a).'],
      { ans: '(c) 25' },
    ],
  },
  '2014-A-076': {
    see: 'Add weeks to the 3rd. All those days are Mondays.',
    paper: [
      ['3, 10, 17 → Mondays', 'Add 7 each time.'],
      ['21st = 17 + 4 → Friday', 'Four days after Monday.'],
      ['fifth day from the 21st → 26th', '21 + 5.'],
      ['Friday + 5 = Wednesday', 'Or: 24 is a Monday, and 26 is two days later ✓.'],
      { ans: '(c) Wednesday' },
    ],
  },
  '2014-A-077': {
    see: 'Three kinds of tickets. First find how many of each.',
    paper: [
      ['half: 210,   one third: 140', '420 ÷ 2 and 420 ÷ 3.'],
      ['rest: 420 − 210 − 140 = 70', 'The last kind.'],
      ['210 × 5 = 1050,   140 × 3 = 420,   70 × 2 = 140', 'Number × price.'],
      ['1050 + 420 + 140 = 1610', 'Add them.'],
      { ans: '(c) ₹1,610' },
    ],
  },
}
