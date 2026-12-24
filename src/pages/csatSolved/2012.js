// Solved CSAT 2012: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2012-A-016': {
    see: 'The word “artists” is in statements 1 and 2. So join these two.',
    paper: [
      ['some artists are drug addicts', 'Take these artists.'],
      ['all artists are whimsical', 'So they are whimsical too.'],
      ['→ some drug addicts are whimsical ✓', 'The same people have both.'],
      ['(a), (d) ✗', 'Nothing links artists or whimsical people with frustration.'],
      ['(c) “__all__ frustrated people” ✗', '“Prone to” means that it may happen, and not that it happens to all.'],
      { ans: '(b)' },
    ],
  },
  '2012-A-017': {
    see: 'Write “same age or older” as ≥. Then make a chain.',
    paper: [
      ['A ≥ B,   D ≥ C,   B > C', 'The three statements.'],
      ['A ≥ B > C → A > C ✓', 'There is one strict sign in the chain, so it is sure.'],
      ['(a), (c) ✗', 'They may be of the same age.'],
      ['(b) ✗', 'B and D are not compared.'],
      { ans: '(d) A is older than C' },
    ],
  },
  '2012-A-018': {
    see: '“Only those who have X can be members” means: member → has X. Not the other way round.',
    paper: [
      ['member → binoculars ✓', 'So all members have them. This is (b).'],
      ['binoculars → member ✗ (a)', 'Many people may have binoculars without being members.'],
      ['(c) ✗', 'It is said that members with cameras can take part. Others may take part too.'],
      { ans: '(b)' },
    ],
  },
  '2012-A-019': {
    see: 'A good conclusion stays close to the words: “looking forward”, “hopes to sing, dance”.',
    paper: [
      ['he hopes to sing and dance → he likes it ✓', 'Nobody hopes to do what he dislikes.'],
      ['(a) parents ✗', 'They are not mentioned.'],
      ['(b) prefers music ✗', 'He also took part in outdoor activities. There is no comparison.'],
      ['(c) every summer ✗', 'We know only of two summers.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-020': {
    see: 'B’s pants are given. So do the pants first, and then the shirts.',
    paper: [
      ['pants: B orange, A not green → A yellow, C green', 'Three persons and three colours.'],
      ['shirt of B: not blue, not orange → black', 'Not orange, because his pants are orange.'],
      ['shirt of C: not orange → blue', 'Black is taken.'],
      { grid: [['', 'pants', 'shirt'], ['A', 'yellow', 'orange'], ['B', 'orange', 'black'], ['C', 'green', 'blue']], why: 'Nobody has the same colour twice ✓.' },
      ['pants and shirt of C: green, blue', 'Keep the order of the question.'],
      { ans: '(b) green and blue' },
    ],
  },
  '2012-A-021': {
    see: 'Find how many shows stopped, and of which kinds they can be.',
    paper: [
      ['10 − 7 = 3 stopped', 'Three shows are gone.'],
      ['5 sitcoms are all still on', 'So the 3 are drama or news.'],
      ['news: only 2 → at least 1 drama ✓', 'Even if both news shows stopped, one more is needed.'],
      ['(a), (b) ✗', 'Two shows of drama and news are still on, but we don’t know which.'],
      ['(d) ✗', 'We don’t know why the shows stopped.'],
      { ans: '(c)' },
    ],
  },
  '2012-A-022': {
    see: 'Make a table with four men. Start with the Tamil doctor, who is a Christian.',
    paper: [
      { grid: [['job', 'language', 'religion'], ['doctor', 'Tamil', 'Christian'], ['doctor', 'Gujarati', 'Muslim'], ['business', 'Gujarati', 'Christian'], ['business', 'Tamil', 'Muslim']], why: 'The two doctors differ in language and religion. So do the two businessmen.' },
      ['two Christians don’t speak the same language', 'One speaks Tamil, so the Christian businessman speaks Gujarati.'],
      ['1 ✓   2 ✓', 'Both are in the table.'],
      { ans: '(c) both' },
    ],
  },
  '2012-A-023': {
    see: 'An inference must not say more than the statement.',
    paper: [
      ['“television is not a luxury item”', 'It stands in the statement itself. So (d) is sure ✓.'],
      ['(c) “essential” ✗', '“One can learn many things” is much weaker. You can learn without it.'],
      ['(a) ✗', 'Television is expensive, and still not called a luxury.'],
      ['(b) “all essential things” ✗', 'Only television is spoken of.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-024': {
    see: 'Same speed all the way. So the extra time belongs to the extra distance.',
    paper: [
      ['60% − 40% = 20%', 'The first part is longer by this much.'],
      ['10 min at 48 km/h = 48 ÷ 6 = 8 km', '10 minutes are one sixth of an hour.'],
      ['20% = 8 → 100% = 40', 'Multiply by 5.'],
      { ans: '(b) 40 km' },
    ],
  },
  '2012-A-025': {
    see: 'Put the three names in one line.',
    paper: [
      ['Gita > Sita', 'First part.'],
      ['Rita > Gita', '“Not as pretty as Rita.”'],
      ['Rita > Gita > Sita', 'So Sita is below Gita. This is (a) ✓.'],
      { ans: '(a)' },
    ],
  },
  '2012-A-026': {
    see: 'Draw the family. D and E are brother and sister, so they have the same parent.',
    paper: [
      { tree: { nodes: { C: [1, 0, 'm'], A: [0, 1, 'm'], B: [2, 1, '?'], D: [1, 2, 'm'], E: [3, 2, 'f'] }, couples: [], kids: [['C', ['A', 'B']], ['B', ['D', 'E']]] }, why: 'C is the father of A and B. E is the daughter of B, so D is the son of B.' },
      ['A is the brother of D’s parent ✓', 'That is an uncle.'],
      ['C is the grandfather', 'So (c) is the trap.'],
      { ans: '(a) A' },
    ],
  },
  '2012-A-027': {
    see: 'Write each statement with > and join them.',
    paper: [
      ['Rama > Rani,   Ratna > Rani,   Ratna > Rama', 'Statements 1 to 3.'],
      ['Ratna > Padma > Rama', 'Statement 4.'],
      ['Ratna > Padma > Rama > Rani', 'All in one line.'],
      { ans: '(d) Ratna' },
    ],
  },
  '2012-A-039': {
    see: '“Only if” → TV needs boredom. So the arrow goes from TV to bored.',
    paper: [
      ['TV → bored', '“I watch TV only if I am bored.”'],
      ['not bored → no TV ✓', 'Turn it round with “not” on both sides. This is (d).'],
      ['bored → TV ✗ (a)', 'Turned round without “not”. He may do something else when bored.'],
      ['(b), (c) ✗', 'Without his brother he may be bored or not. Nothing more is said.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-040': {
    see: 'Six roads. Test each option with the rules.',
    paper: [
      ['(b) storm: one of A and B is open ✓', 'So at least one road is open. It is sure.'],
      ['(a) normal: one of A, P, R + B + Q + C can be 4 ✗', 'No rule closes B, Q or C on a normal day. So “only three” is not sure.'],
      ['(c) flood: A or R + B + Q + C can be 4 ✗', 'Only P is closed for sure.'],
      ['(d) ✗', 'In storms and floods some roads are open.'],
      { ans: '(b)' },
    ],
  },
  '2012-A-041': {
    see: '“None but students” → every member is a student.',
    paper: [
      ['member → student', 'Statement 1.'],
      ['married → invited', 'Statement 3.'],
      ['married students of the club → invited ✓', 'They are married, and that is enough.'],
      ['(a) all students ✗', 'The unmarried ones are not spoken of.'],
      ['(c) all members ✗', 'Only some of them are married.'],
      { ans: '(b)' },
    ],
  },
  '2012-A-042': {
    see: 'Make a table of candidates and parties. Read both parts of the text.',
    paper: [
      { grid: [['', 'W', 'X', 'Y', 'Z', 'total'], ['A', '✓', '✓', '✗', '✗', '2'], ['B', '✓', '✗', '✓', '✓', '3'], ['C', '✓', '✓', '✓', '✓', '4'], ['D', '✓', '✓', '', '', '2']], why: 'First the four lines, and then the last sentence: B by W and Z, C by X and Z, A by X but not Y.' },
      ['C has all four ✓', '“Acceptance by most of the parties” wins.'],
      { ans: '(c) C' },
    ],
  },
  '2012-A-043': {
    see: 'Join statements 1 and 2. “Them” means the X-brand cars parked here.',
    paper: [
      ['all X cars here are white', 'Statement 1.'],
      ['some of them have radial tyres', 'Statement 2.'],
      ['→ some white X cars with radial tyres are here ✓', 'It is only the two joined together.'],
      ['(a) ✗', 'Other brands may be parked here in other colours.'],
      ['(c), (d) ✗', 'Nothing is said about the tyres of other brands, or about the number of old cars.'],
      { ans: '(b)' },
    ],
  },
  '2012-A-044': {
    see: 'Look at the strong and weak words: “only” is strong, “possible” is weak.',
    paper: [
      ['only the misuse of nuclear power will start it', 'So if the war comes, nuclear power is used in it. This is (a) ✓.'],
      ['(b) “there will be no civilization” ✗', 'The text says “possible end”, and not a sure end.'],
      ['(c) growth of nuclear power ✗', 'It speaks of misuse, and not of growth.'],
      ['(d) ✗', '“If it ever starts” leaves it open.'],
      { ans: '(a)' },
    ],
  },
  '2012-A-045': {
    see: 'Follow the triangle first: its corner, and where it points.',
    paper: [
      ['corner: top left, bottom left, bottom right, top right → top left', 'It goes round against the clock. After four steps it is back.'],
      ['points: ▲ ▼ ▲ ▼ → ▲', 'It turns over each time.'],
      ['▲ at the top left → (d) ✓', '(a) and (c) have it pointing down, and (b) has it in another corner.'],
      ['the line lies flat at the bottom', 'It turns a little more in each figure. In (d) it has become flat, and that fits.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-046': {
    see: 'The same 74 everywhere. So compare: how far is it from the best, and from the average?',
    paper: [
      { grid: [['test', 'average', 'best', '74 is …'], ['I', '60', '90', '16 below the best'], ['II', '60', '75', '1 below the best'], ['III', '70', '100', '26 below the best'], ['IV', '80', '100', 'below the average']], why: 'The best mark is the upper end of the range.' },
      ['II: almost nobody is better ✓', 'In test I the average is the same, but others got up to 90.'],
      { ans: '(b) Test II' },
    ],
  },
  '2012-A-047': {
    see: 'Keep Y as the floor, and fold the others up.',
    paper: [
      ['G → left wall,   O → right wall,   W → front wall', 'They touch Y on three sides.'],
      ['B hangs on the back edge of G → back wall', 'When G stands up, B turns to the back.'],
      ['front ↔ back: W and B ✓', 'So B is opposite to W.'],
      ['R → the lid', 'It is opposite to Y. And G is opposite to O. All six are used.'],
      { ans: '(c) B' },
    ],
  },
  '2012-A-048': {
    see: 'Write what we need with the letters: in Q, in S, in R, and not in P.',
    paper: [
      ['in Q and S: 2, 6, 7', 'Where the two right circles overlap.'],
      ['also in R: 6, 7', '2 is outside R.'],
      ['not in P: 6 ✓', '7 is in all four circles.'],
      { ans: '(a) 6' },
    ],
  },
  '2012-A-049': {
    see: 'A letter that comes in two views has four neighbours. The one left over is opposite.',
    paper: [
      ['K is next to A, B, M, H → opposite P', 'From views one and two.'],
      ['B is next to A, K, P, H → opposite M', 'From views one and three.'],
      ['left: A and H ✓', 'The last pair.'],
      { ans: '(a) H' },
    ],
  },
  '2012-A-050': {
    see: 'Look at one row from left to right. Where does the dark part go?',
    paper: [
      { grid: [['top right', 'bottom left', 'top right'], ['top left', '?', 'top left'], ['bottom right', 'top left', 'bottom right']], why: 'Write down which quarter is dark.' },
      ['middle = just opposite to the sides', 'Top right becomes bottom left, and bottom right becomes top left.'],
      ['top left → bottom right', 'The same for row 2.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-062': {
    see: 'Half and three-fourths → take glasses of 4 units.',
    paper: [
      ['milk: 2 + 3 = 5', 'Half of 4, and three-fourths of 4.'],
      ['water: 2 + 1 = 3', 'The rest of each glass.'],
      ['5 : 3', 'Milk to water.'],
      { ans: '(d) 5 : 3' },
    ],
  },
  '2012-A-063': {
    see: 'Statements 3 and 4 both praise electric machines.',
    paper: [
      ['cheap to maintain + no pollution', 'Two good points.'],
      ['→ preferable to use ✓', 'This is the natural conclusion.'],
      ['(a), (c) “all”, “most” ✗', 'No numbers are given.'],
      ['(b) “no other form” ✗', 'It is only said that electricity gives energy, and not that nothing else does.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-064': {
    see: '“None but the rich” = only the rich. So: air travel → rich.',
    paper: [
      ['travels by air → rich ✓', 'This is (d).'],
      ['rich → travels by air ✗ (a)', 'They can afford it, but they need not do it.'],
      ['(b) ✗', 'Only some of them become sick.'],
      ['(c) ✗', 'Nothing like this is said of all rich people.'],
      { ans: '(d)' },
    ],
  },
  '2012-A-065': {
    see: 'Five floors. The doctor goes up as often as down, so there are as many above as below.',
    paper: [
      ['doctor = 3rd floor', 'Two above and two below.'],
      ['the professor’s friend = IAS officer, just above the MLA', 'So these two are together: MLA, then IAS.'],
      ['the engineer and the professor go up to them', 'So MLA and IAS are on floors 4 and 5.'],
      ['_ _ Doctor MLA IAS', 'The professor and the engineer are on 1 and 2. Their order is not told.'],
      ['only (d) ends with Doctor, MLA, IAS ✓', 'The other options are out.'],
      { ans: '(d) Professor, Engineer, Doctor, MLA, IAS' },
    ],
  },
}
