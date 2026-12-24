// Solved CSAT 2017: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

const lecturers = (why) => ({ grid: [['A', 'Economics', 'Mumbai'], ['B', 'Geography', 'Kanpur'], ['C', 'Sociology', 'Delhi'], ['D', 'Maths / History', 'Shillong'], ['E', 'Maths / History', 'Hyderabad'], ['F', 'Commerce', 'Srinagar'], ['G', 'Statistics', 'Chennai']], why })
const trains = { grid: [['from', 'you can go to'], ['A', 'E'], ['B', 'F, G'], ['C', 'A'], ['D', 'E, F, H'], ['E', 'A, C, D, G'], ['F', 'D'], ['G', 'B, C'], ['H', 'G']], why: 'First list where you can go from each station. A two-way passage is written in both rows.' }

export default {
  '2017-A-009': {
    see: 'Split the sentence. It speaks of one group: X supporters who knew Z and supported him.',
    paper: [
      ['this group: did not agree to join with Y', 'First half of the sentence.'],
      ['some of them had friends in Y', 'Second half. So at least one X supporter has a friend in Y.'],
      ['(b) → some Y supporter is a friend of an X supporter ✓', 'It is the same friendship, seen from the other side.'],
      ['(a) ✗', 'Nothing is said about what Y’s supporters wanted.'],
      ['(c), (d) ✗', 'The group exists, so some X supporters did know Z and did support him.'],
      { ans: '(b)' },
    ],
  },
  '2017-A-010': {
    see: 'We need the statements that are NOT correct: those that go against the sentence.',
    paper: [
      ['the group (knew Z + supported him) exists', '“Some of them had friends in Y” shows that there are such people.'],
      ['1:  some X supporters knew Z ✓', 'It fits, so it is correct.'],
      ['3:  no X supporter supported his strategy ✗', 'The group did support it. So this is clearly wrong.'],
      ['2:  some who opposed him also knew him', 'The sentence is silent about them. It is not proved, but it is also not against the facts. So the key does not count it as wrong.'],
      { ans: '(c) 3 only' },
    ],
  },
  '2017-A-011': {
    see: 'Fewest working days → a short month, or a month with five Sundays. Test both.',
    paper: [
      ['28 days: 28 − 4 − 2 = 22', 'Exactly 4 Sundays, and 2 Saturdays.'],
      ['29 days, starts on Sunday: 29 − 5 − 2 = 22', 'Five Sundays, but also one day more.'],
      ['30 days: 30 − 5 − 2 = 23,   31 days: 31 − 5 − 2 = 24', 'Longer months give more.'],
      ['least = 22', 'Compare all.'],
      { ans: '(b) 22' },
    ],
  },
  '2017-A-012': {
    see: '1/3 goes each year. So 2/3 of what was there stays each year.',
    paper: [
      ['1 − {1/3} = {2/3}', 'The part that is left after one year.'],
      ['six years → ({2/3})⁶', 'Multiply by 2/3 six times, because each year starts with a smaller number.'],
      ['2⁶ = 64,   3⁶ = 729', 'Top and bottom separately.'],
      { ans: '(d) 64/729' },
    ],
  },
  '2017-A-014': {
    see: 'Three facts. Write them with letters, and put one into the other.',
    paper: [
      ['2A = B + D', 'A earns half of B and D together.'],
      ['A + C = B + D = 2A → C = A', 'The second fact.'],
      ['A + B > C + D → B > D', 'A and C are equal, so they cancel.'],
      ['B + D = 2A and B > D → B > A > D', 'A is exactly in the middle of B and D. So B is above and D is below.'],
      ['B > A = C > D', 'The full order.'],
      { ans: '(b) B' },
    ],
  },
  '2017-A-015': {
    see: 'A conclusion must come out of the statement, without adding anything.',
    paper: [
      ['voice = natural gift,  but needs practice to excel', 'The statement in short.'],
      ['I:  gifts need nurturing ✓', 'Practising is the nurturing of the gift.'],
      ['II:  voice not good, still practise ✗', 'The statement speaks only of people with a good voice.'],
      { ans: '(a) only conclusion I' },
    ],
  },
  '2017-A-016': {
    see: 'In the last chance the spider reaches the top and does not slip any more.',
    paper: [
      ['39 full chances + 1 last climb', 'He slips only 39 times out of 40.'],
      ['A: 39 × 5 + 6 = 201', 'Up 6, down 1 → 5 cm each time.'],
      ['B: 39 × 4 + 7 = 163', 'Up 7, down 3 → 4 cm.'],
      ['C: 39 × 4.5 + 6.5 = 182', 'Up 6.5, down 2 → 4.5 cm.'],
      ['shortest: 163', 'With 40 × 4 you would get 160, which is not even an option.'],
      { ans: '(b) 163 cm' },
    ],
  },
  '2017-A-017': {
    see: 'Look at the two key words: “social well-being” and “development of the citizen”.',
    paper: [
      ['conditions of __social well-being__', 'This is about the society.'],
      ['development of the __citizen__', 'This is about the individual.'],
      ['so both', 'Options (a), (b) and (d) keep only one of them.'],
      { ans: '(c) both individual and social good' },
    ],
  },
  '2017-A-020': {
    see: 'Take ₹100. The 10% loss is on Ram’s price, and not on 100.',
    paper: [
      ['Gopal buys at 100, sells at 110', '10% profit.'],
      ['Ram sells back at 110 − 11 = 99', '10% of 110 is 11.'],
      ['the phone cost 100, now he gets it for 99', 'He has the same phone again for 1 rupee less.'],
      ['{1/100} = 1% gain', 'This is what the UPSC key counts. (The ₹10 from the first sale is his too, but no option adds it.)'],
      { ans: '(c) gain 1%' },
    ],
  },
  '2017-A-028': {
    see: '5 + 5 = 10, but there are only 9 persons. So the 5th person is counted twice.',
    paper: [
      ['9 × 50 = 450', 'The total of all.'],
      ['5 × 45 = 225,   5 × 55 = 275', 'The first five, and the last five.'],
      ['225 + 275 = 500', 'Here the 5th person is in both.'],
      ['500 − 450 = 50', 'The extra is just his weight.'],
      { ans: '(c) 50 kg' },
    ],
  },
  '2017-A-029': {
    see: 'We need a third bank employee. Start there.',
    paper: [
      { grid: [['', 'Tennis', 'Sociology', 'Bank'], ['Amala', '', '✓', '✗'], ['Kamla', '', '✓', '✓'], ['Komala', '✓', '✓', '✗'], ['Nirmala', '✓', '✓', '?'], ['Shyamala', '', '✗', ''], ['Vimala', '', '✗', '✓']], why: 'Fill in what is given. Amala and Komala are unemployed.' },
      ['of the four in Sociology, two are in a bank', 'Kamla is one. Amala and Komala can’t be.'],
      ['so Nirmala is in a bank ✓', 'Only she is left.'],
      ['Nirmala plays tennis ✓', 'It is given.'],
      { ans: '(c) Nirmala' },
    ],
  },
  '2017-A-030': {
    see: 'Subtract Q from P. Then see whether the sign is fixed.',
    paper: [
      ['P − Q = 15% of B − 10% of A', '65 − 50 = 15 for B, and 40 − 50 = −10 for A.'],
      ['A = 100, B = 90: 13.5 − 10 = 3.5 → P greater', 'B is almost as big as A.'],
      ['A = 100, B = 10: 1.5 − 10 = −8.5 → Q greater', 'B is small. A is greater than B in both cases.'],
      ['two answers', 'So nothing is certain.'],
      { ans: '(d) nothing certain' },
    ],
  },
  '2017-A-031': {
    see: 'The two watches move apart. They show the same time again when the gap is a full round.',
    paper: [
      ['2 + 2 = 4 min a day', 'One is slow and the other fast, so add.'],
      ['24-hour clock: 24 × 60 = 1440 min', 'In a 24-hour clock a full round is 24 hours, and not 12.'],
      ['{1440/4} = 360 days', 'Not 30, 90 or 120.'],
      ['with a 12-hour clock: {720/4} = 180', 'Even this is not among the options.'],
      { ans: '(d) none of the above' },
    ],
  },
  '2017-A-032': {
    see: '“More than 1 lakh” already includes “more than 2 lakh”. Draw a line of incomes.',
    paper: [
      { grid: [['below 30,000', '30,000 to 1 lakh', '1 to 2 lakh', 'above 2 lakh'], ['12%', '66%', '16%', '6%']], why: '22 − 6 = 16. And 100 − 12 − 22 = 66.' },
      ['66% = 990 → 1% = 15', '990 ÷ 66.'],
      ['16 × 15 = 240', 'The group we need.'],
      { ans: '(b) 240' },
    ],
  },
  '2017-A-033': {
    see: 'Be careful here: the two ways of counting give different answers.',
    paper: [
      ['by strikes: {12/5} × 10 = 24', '5 strikes take 12 seconds, so 10 strikes take twice as long. This is what the UPSC key uses.'],
      ['by gaps: 5 strikes have 4 gaps → 3 s each', 'This is the usual way for clock questions.'],
      ['10 strikes: 9 gaps → 9 × 3 = 27', 'But 27 is not among the options. So UPSC did not mean it this way.'],
      { ans: '(b) 24 seconds' },
    ],
  },
  '2017-A-034': {
    see: '“Good for health” is a mild statement. The conclusions are much stronger.',
    paper: [
      ['1:  __All__ healthy people walk ✗', 'Healthy people may do other things. “Good” does not mean that all do it.'],
      ['2:  walking is __essential__ ✗', '“Good” means that it helps. “Essential” means that you can’t be healthy without it.'],
      { ans: '(d) neither' },
    ],
  },
  '2017-A-036': {
    see: 'Make a line for each boy, and add or subtract as you read.',
    paper: [
      { grid: [['A', '10 − 2', '8'], ['B', '10 + 3 − 6', '7'], ['C', '10 + 5 − 3', '12'], ['D', '10 + 6 − 1', '15'], ['E', '10 + 1', '11'], ['F', '10 + 2 − 5', '7']], why: 'The person who gives loses, and the other gains.' },
      ['check: 8 + 7 + 12 + 15 + 11 + 7 = 60 ✓', 'No card is lost.'],
      ['D + E = 26', '15 + 11.'],
      ['B + C + F = 7 + 12 + 7 = 26 ✓', 'A, B and C make 27, A, B and F make 22, and A, C and F make 27.'],
      { ans: '(b) B, C and F' },
    ],
  },
  '2017-A-037': {
    see: 'It doesn’t matter how much 1/3 is. Only the mixing of equal amounts matters.',
    paper: [
      ['2 litres (1 milk + 1 water)', 'Take any amount of the first milk. It is half water.'],
      ['+ 2 litres of pure milk', 'An equal amount.'],
      ['water: {1/4} = 25%', '1 litre of water in 4 litres.'],
      { ans: '(a) 25%' },
    ],
  },
  '2017-A-038': {
    see: 'A rectangle needs 2 horizontal and 2 vertical lines. Just choose them.',
    paper: [
      ['2 of 4 horizontal: {4 × 3/2} = 6', 'Top side and bottom side.'],
      ['2 of 4 vertical: 6', 'Left side and right side.'],
      ['6 × 6 = 36', 'Every pair with every pair. The squares are included, because they are rectangles too.'],
      { ans: '(c) 36' },
    ],
  },
  '2017-A-040': {
    see: 'Write the facts with > signs. See who has nobody above.',
    paper: [
      ['R > K + D', 'Randhir.'],
      ['K + S > R', 'S is Shankar.'],
      ['Sonal > S,   Neha > R', 'So Neha and Sonal are the two who may be at the top.'],
      ['K + S > R > K + D → S > D', 'This tells about Debu, but not about Neha and Sonal.'],
      ['Neha or Sonal? no link', 'Neha is compared only with Randhir, and Sonal only with Shankar.'],
      { ans: '(d) data are inadequate' },
    ],
  },
  '2017-A-049': {
    see: 'If 7 divides the number and its reverse, it divides their difference too.',
    paper: [
      ['difference = 99 × (a − c)', 'The number is abc.'],
      ['7 does not divide 99 → a − c = 7', 'The digits are different, so the gap is not 0. And 14 is too big.'],
      ['(9, 2), (8, 1), (7, 0)', 'First and last digits.'],
      ['952 = 7 × 136 ✓', 'Try the middle digit for 9_2. Only 5 works.'],
      ['861 = 7 × 123 ✓', 'For 8_1 only 6 works.'],
      ['7_0: 700, 770 ✗', 'A digit is repeated in both.'],
      ['952, 259, 861, 168 → 4', 'The reversed ones count too.'],
      { ans: '(b) 4' },
    ],
  },
  '2017-A-050': {
    see: '“Some are not” breaks “All are”. What about the others?',
    paper: [
      ['4:  some colours are not pleasant (true)', 'At least one is not pleasant.'],
      ['1:  all are pleasant ✗', 'This can’t be true any more. So 1 is surely false.'],
      ['2:  some are pleasant ?', 'Maybe yes, maybe no.'],
      ['3:  none is pleasant ?', 'Also possible, but not sure.'],
      { ans: '(d) 1 is false' },
    ],
  },
  '2017-A-051': {
    see: 'Three-digit numbers with 8 at the end. Fill the places.',
    paper: [
      { slots: ['9', '10', '1'], under: ['H', 'T', 'U'], why: 'The first digit can’t be 0. The last is fixed as 8.' },
      ['9 × 10 × 1 = 90', 'Or: one in each group of ten, and there are 900 ÷ 10 = 90 groups.'],
      { ans: '(c) 90' },
    ],
  },
  '2017-A-052': {
    see: 'The mean is pulled to the side where the few extreme values are.',
    paper: [
      ['mean < median < mode', 'The mean is the smallest, so it is pulled to the left (small values).'],
      ['example: 1, 7, 8, 9, 9', 'One very small value.'],
      ['mean 6.8, median 8, mode 9 ✓', '34 ÷ 5 = 6.8. The order is the same as in the question.'],
      ['long tail on the left → skewed to the left', 'The name comes from the side of the tail.'],
      { ans: '(d) skewed to the left' },
    ],
  },
  '2017-A-053': {
    see: 'Last year a square, next year a cube. So a square and a cube with a gap of 2.',
    paper: [
      ['cubes: 8, 27, 64', 'Take 2 away from each.'],
      ['6 ✗,   25 = 5² ✓,   62 ✗', 'Only 27 works.'],
      ['last year 25, now 26, next year 27', 'So he is 26 now.'],
      ['next cube after 27: 64', '“Again” → after 27.'],
      ['64 − 26 = 38', 'Counted from now. (From 27 it would be 37, which is not an option.)'],
      { ans: '(b) 38' },
    ],
  },
  '2017-A-054': {
    see: 'Money is shared by the work done. So find the speeds.',
    paper: [
      ['Q = 1,   P = 3', 'P is three times as fast.'],
      ['P + Q = 4', 'Together.'],
      ['4 = 4 × R → R = 1', 'Together they are four times as fast as R.'],
      ['P : Q : R = 3 : 1 : 1', 'They work for the same time, so the shares are like the speeds.'],
      { ans: '(a) 3 : 1 : 1' },
    ],
  },
  '2017-A-055': {
    see: 'Three men and three women. A, E and B are sons, so they are the three men.',
    paper: [
      ['men: A, E, B     women: C, D, F', 'So F is the mother of A and E.'],
      ['D has one boy and one girl', 'The boy can’t be A or E, as their mother is F. So he is B.'],
      ['B is the son of A → A and D are the couple', 'The girl is C.'],
      { tree: { nodes: { F: [1, 0, 'f'], E: [2, 1, 'm'], A: [1, 1, 'm'], D: [0, 1, 'f'], B: [0, 2, 'm'], C: [1, 2, 'f'] }, couples: [['D', 'A']], kids: [['F', ['A', 'E']], ['D', ['B', 'C']]] }, why: 'All six fit, with one couple ✓.' },
      { ans: '(b) A is the husband of D' },
    ],
  },
  '2017-A-068': {
    see: 'Average × days = total. Then the last two days are what is left.',
    paper: [
      ['6 × 0.5 = 3', 'All six days.'],
      ['4 × 0.4 = 1.6', 'The first four days.'],
      ['3 − 1.6 = 1.4', 'The last two days.'],
      ['4 + 3 = 7 parts → 1 part = 0.2', '1.4 ÷ 7.'],
      ['5th day: 4 × 0.2 = 0.8', 'The first number of the ratio belongs to the 5th day.'],
      { ans: '(c) 0.80 inch' },
    ],
  },
  '2017-A-069': {
    see: 'Put the given facts in a table. Then see which subjects are left.',
    paper: [
      ['A Economics, C Sociology, F Commerce, G Statistics', 'These four are given.'],
      ['left: Geography, Maths, History → B, D, E', 'Three people, three subjects.'],
      ['B: not History, not Maths → Geography ✓', 'Only one is left for B.'],
      ['so B is from Kanpur', 'Geography belongs to Kanpur. We need it for the next questions.'],
      { ans: '(a) B' },
    ],
  },
  '2017-A-070': {
    see: 'Economics is A. So find A’s city by crossing out.',
    paper: [
      lecturers('The full table. B is in Kanpur, because he teaches Geography.'),
      ['cities left for A and E: Hyderabad, Mumbai', 'The other five are taken.'],
      ['A is not from Hyderabad → Mumbai ✓', 'Given in fact 5.'],
      { ans: '(b) Mumbai' },
    ],
  },
  '2017-A-071': {
    see: 'Use the table again. Who gets the last city?',
    paper: [
      lecturers('D and E can’t be separated for Maths and History. But the cities are clear.'),
      ['A Mumbai → E Hyderabad ✓', 'It is the only city that is left, and E is the only person.'],
      { ans: '(b) E' },
    ],
  },
  '2017-A-072': {
    see: 'B’s name comes three times. So count B first.',
    paper: [
      ['B: Hindi, English, Geography, History, French → 5', 'With A, with C and with E. English comes twice.'],
      ['A: Hindi, English, Maths → 3', 'Hindi comes twice.'],
      ['C: 2,   D: 2,   E: 2', 'Each is named only once.'],
      { ans: '(b) B' },
    ],
  },
  '2017-A-073': {
    see: 'If the bigger number is less than twice the smaller, the remainder is just their difference.',
    paper: [
      ['difference = 9 × (a − b)', 'So the remainder is 9, 18, 27, 36, 45 …'],
      ['gap 5:  94 and 49', 'Take the biggest digits with a gap of 5.'],
      ['94 = 49 × 1 + 45', 'The remainder is 45 ✓.'],
      ['gap 6:  93 = 39 × 2 + 15 ✗', 'Now the smaller one goes in twice, and little is left.'],
      ['so 45', 'It is also the largest option.'],
      { ans: '(d) 45' },
    ],
  },
  '2017-A-074': {
    see: 'Income − expense = saving, for both. Two unknowns and two lines.',
    paper: [
      ['4x − 3y = 6000', 'X: income 4 parts, expense 3 parts.'],
      ['3x − 2y = 6000', 'Y.'],
      ['8x − 6y = 12000,   9x − 6y = 18000', 'Multiply the first by 2 and the second by 3, so that y is the same.'],
      ['x = 6000', 'Take the first from the second.'],
      ['7 × 6000 = 42000', '4 + 3 = 7 parts are the total income.'],
      { ans: '(b) ₹42,000' },
    ],
  },
  '2017-A-076': {
    see: 'Follow the arrows from C, and see if there is any choice.',
    paper: [
      trains,
      ['C → A → E', 'From C you can go only to A, and from A only to E (or back). So E is always on the way ✓.'],
      ['E → D → H', 'The short way. It does not touch G, B or F.'],
      ['E → G → B → F → D → H', 'The long way also passes E.'],
      { ans: '(b) E' },
    ],
  },
  '2017-A-077': {
    see: 'From F there is only one way: to D. Then try every way from D.',
    paper: [
      trains,
      ['F D E A', '1st way.'],
      ['F D E C A', '2nd way.'],
      ['F D E G C A', '3rd way. From G to B is no use, because B leads only back.'],
      ['F D H G C A', '4th way, over H. A is reached only from E or C, so there are no others.'],
      { ans: '(d) 4' },
    ],
  },
  '2017-A-078': {
    see: 'C can be reached only from G or E. If G–C is closed, we must come from E.',
    paper: [
      trains,
      ['H → G → B → F → D → E → C', 'Each time there is only one way to go on.'],
      ['passed: G, B, F, D, E', 'So E, D and B are needed.'],
      ['A is not on the way ✓', 'It would only be a detour from E.'],
      { ans: '(c) A' },
    ],
  },
  '2017-A-079': {
    see: 'Difference of a number and its reverse = 9 × the gap of its digits.',
    paper: [
      ['9 × gap = 27 → gap = 3', 'So the digits differ by 3.'],
      ['41, 52, 63, 74, 85, 96 → 6', 'The first digit is the bigger one.'],
      ['14, 25, 36, 47, 58, 69', 'The reversed ones are also such numbers. And 30 is one too, if 03 is allowed.'],
      ['in any case more than 5', 'So 3, 4 and 5 are all wrong.'],
      { ans: '(d) none of the above' },
    ],
  },
}
