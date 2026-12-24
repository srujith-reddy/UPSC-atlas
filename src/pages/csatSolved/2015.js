// Solved CSAT 2015: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2015-A-009': {
    see: '“By picking lots” → pure luck every month. Nobody says that each person hosts just once.',
    paper: [
      ['12 people, 12 months', 'It looks like one dinner for each. That is the trap.'],
      ['each month a new lot from all 12', 'The same name can come again, or never.'],
      ['0, 1, 2 … 12 are all possible', 'So nobody can say it in advance.'],
      { ans: '(d) cannot be predicted' },
    ],
  },
  '2015-A-011': {
    see: 'Follow each thing separately: the triangle, and the three signs at the ends.',
    paper: [
      ['triangle: up, down, up, down → up', 'It turns over each time.'],
      ['place: top left, top right, bottom right, bottom left → top left', 'It goes round clockwise, so it is back at the start.'],
      { grid: [['', '1', '2', '3', '4', '5'], ['left', '●', '□', '○', '●', '□'], ['right', '□', '○', '●', '□', '○'], ['bottom', '○', '●', '□', '○', '●']], why: 'The three signs repeat after every three figures. So the fifth is like the second.' },
      ['□ left, ○ right, ● bottom, △ at the top left ✓', 'Only (a) has all of this. (c) has the right signs, but the triangle is wrong.'],
      { ans: '(a)' },
    ],
  },
  '2015-A-012': {
    see: 'Compare the number above with the one below it. 10 → 90, 8 → 56.',
    paper: [
      ['10 × 9 = 90,   8 × 7 = 56,   3 × 2 = 6', 'Number × (number − 1).'],
      ['2 × 1 = 2 ✓,   1 × 0 = 0 ✓', 'The rule works for the small ones too.'],
      ['5 × 4 = 20', 'Which number gives 20?'],
      { ans: '(a) 5' },
    ],
  },
  '2015-A-013': {
    see: 'Look at the gaps between the terms.',
    paper: [
      ['31 − 21 = 10,   43 − 31 = 12', 'The gaps grow by 2.'],
      ['so before: 8, and 6', 'Go backwards.'],
      ['21 − 8 = 13', 'X.'],
      ['13 − 6 = 7 ✓', 'The first term fits too.'],
      { ans: '(c) 13' },
    ],
  },
  '2015-A-014': {
    see: 'We have two equal rectangles and two equal right triangles. So look for a figure with just these pieces.',
    paper: [
      ['two rectangles together → a square', 'They stand side by side or lie one above the other.'],
      ['one triangle at each side → a slanted box', 'The long straight side of the triangle fits on the side of the square.'],
      ['(d): 2 lying rectangles + 2 triangles ✓', 'All pieces have the right shape.'],
      ['(a), (b), (c) ✗', 'They have pieces with slanted sides that are not triangles. We don’t have such pieces.'],
      { ans: '(d)' },
    ],
  },
  '2015-A-015': {
    see: 'Give each question 100 marks. Then compare the marks he has with 40% of all.',
    paper: [
      ['8 × 50 = 400', 'He gets half of the marks in each of 8 questions.'],
      ['40% of (n × 100) = 40n', 'n is the number of all questions.'],
      ['40n = 400 → n = 10', 'Both are his total marks.'],
      { ans: '(b) 10' },
    ],
  },
  '2015-A-016': {
    see: 'Both ages are given as multiples of the son’s age.',
    paper: [
      ['9s + 8s = 17s', 'Father + mother.'],
      ['17s = 51 → s = 3', '51 ÷ 17.'],
      ['check: 27 + 24 = 51 ✓', 'It fits.'],
      { ans: '(d) 3 years' },
    ],
  },
  '2015-A-017': {
    see: 'We need the statement that is NOT correct. First find who is a man and who is a woman.',
    paper: [
      ['A tallest → A is a man', 'A woman is shorter than her husband, so she can’t be the tallest.'],
      ['D is a brother → D is a man', 'So B and C are the women.'],
      ['D and B are brother and sister → couples: A–B and D–C', 'They can’t be married to each other.'],
      ['D > C > B', 'C is shorter than her husband D, and taller than B.'],
      ['(c) “C is taller than D” ✗', 'So this is the wrong statement. The others are true.'],
      { ans: '(c)' },
    ],
  },
  '2015-A-018': {
    see: 'Go through the family, one by one: who is out, and who is not mentioned?',
    paper: [
      ['daughters: at the feast', 'Out.'],
      ['man and sons: at the picnic', 'Out. The man’s father is still at work.'],
      ['wife: nothing said', 'She may be at home, or somewhere else.'],
      ['so “likely”, not “surely”', '(a) says “only the wife was left”, which is too strong. (c) and (d) have no support.'],
      { ans: '(b)' },
    ],
  },
  '2015-A-019': {
    see: 'Radha says “impossible”. Which belief links meditation with aggressiveness?',
    paper: [
      ['a boxer needs aggressiveness', 'Radha says this.'],
      ['meditation → better boxer? “impossible”', 'So she thinks that meditation harms what a boxer needs.'],
      ['meditation → less aggressive ✓', 'This is the missing link.'],
      ['(b) “no effect” ✗', 'Then she would say that it makes no difference, and not that it is impossible.'],
      { ans: '(a)' },
    ],
  },
  '2015-A-020': {
    see: 'Write it as a chain of arrows. An arrow can be turned round only with “not” on both sides.',
    paper: [
      ['good → wants to win → balanced diet', 'The two statements joined.'],
      ['not balanced diet → not good ✓', 'Turned round with “not”. This is (b).'],
      ['balanced diet → good ✗ (c)', 'Turned round without “not”. That is not allowed.'],
      ['wants to win → good ✗ (d),   bad → does not want ✗ (a)', 'The same mistake.'],
      { ans: '(b)' },
    ],
  },
  '2015-A-029': {
    see: '“As fast but not faster” means equal.',
    paper: [
      ['B = C', 'The second fact.'],
      ['A < B', 'The first fact.'],
      ['so C > A', 'Put C for B.'],
      { ans: '(b) faster than A' },
    ],
  },
  '2015-A-030': {
    see: 'We need the statement that is NOT correct. First find how much each has.',
    paper: [
      ['A: 100 − 20 = 80', 'He pays B.'],
      ['B: 100 + 20 − 10 = 110', 'He gets 20 and pays 10.'],
      ['C: 100 + 10 + 30 = 140', 'He gets from B and from D.'],
      ['D: 100 − 30 = 70', 'He pays C. Check: 80 + 110 + 140 + 70 = 400 ✓.'],
      ['A + D = 80 + 70 = 150', 'C has only 140, so (c) is wrong. The others are true.'],
      { ans: '(c)' },
    ],
  },
  '2015-A-031': {
    see: 'Three groups that overlap. Add the singles, take away the pairs, and add the triple.',
    paper: [
      ['45 + 55 + 40 = 140', 'Many people are counted more than once.'],
      ['30 + 15 + 25 = 70', 'Those who read two magazines were counted twice. So take them away.'],
      ['140 − 70 + 10 = 80', 'Those who read all three were added three times and taken away three times. So put them back once.'],
      ['100 − 80 = 20', 'The rest read none.'],
      { ans: '(c) 20%' },
    ],
  },
  '2015-A-032': {
    see: 'Write the vegetables in a chain with > signs. Be careful with “not tastier”.',
    paper: [
      ['cauliflower > lady’s finger > cabbage', 'Statements 2 and 1.'],
      ['peas ≥ cabbage', '“Cabbage is not tastier than peas” → they may be equal.'],
      ['(d) cauliflower > cabbage ✓', 'From the chain.'],
      ['(c) cabbage the least ✗', 'Peas may be just as tasty as cabbage. And we don’t know where peas stand among the others.'],
      { ans: '(d)' },
    ],
  },
  '2015-A-033': {
    see: 'Draw both paths, one to the East and one to the West.',
    paper: [
      { path: [['E', 1, '1'], ['N', 1, '1'], ['W', 1, '1']], start: 'Start', end: 'Meet', why: 'Shahid: East, then left is North, then left again is West.' },
      { path: [['W', 1, '1'], ['N', 1, '1'], ['E', 1, '1']], start: 'Start', end: 'Meet', why: 'Rohit: West, then right is North, then right again is East.' },
      ['both are 1 km north of the start', 'So they meet after 3 km each ✓.'],
      ['after 2 km: 2 km apart, not 4 ✗', 'One is 1 km to the east, and the other 1 km to the west. So (a) is wrong.'],
      { ans: '(b)' },
    ],
  },
  '2015-A-034': {
    see: 'In the same time, how far does each run?',
    paper: [
      ['A: 500 m', 'He runs the full race.'],
      ['B: 500 − 45 − 35 = 420 m', 'He starts 45 m ahead, and is still 35 m away from the end.'],
      ['500 : 420 = 25 : 21', 'Same time, so the speeds are like the distances. Divide by 20.'],
      { ans: '(a) 25 : 21' },
    ],
  },
  '2015-A-035': {
    see: '1/3 and 1/4 → take a glass of 12 units.',
    paper: [
      ['milk: 4 + 3 = 7', '12 ÷ 3 = 4 and 12 ÷ 4 = 3.'],
      ['all: 12 + 12 = 24', 'Both glasses are full at the end.'],
      ['water: 24 − 7 = 17', 'The rest.'],
      ['7 : 17', 'Milk : water, as asked.'],
      { ans: '(a) 7 : 17' },
    ],
  },
  '2015-A-037': {
    see: 'If you add the three numbers, some people are counted two or three times.',
    paper: [
      ['6 + 15 + 6 = 27', 'Counted by language.'],
      ['2 people with two languages: − 2 × 1', 'Each is counted once too often.'],
      ['1 person with three languages: − 1 × 2', 'He is counted two times too often.'],
      ['27 − 2 − 2 = 23', 'Now everybody is counted once.'],
      { ans: '(c) 23' },
    ],
  },
  '2015-A-039': {
    see: 'The statement gives one example of a food chain. A good inference must not be bigger than that.',
    paper: [
      ['leaves → fungi → worms → small fish → big fish, birds', 'The chain starts with the mangroves.'],
      ['(c) “crucial role in __some__ food chains” ✓', 'A careful sentence, and it is fully supported.'],
      ['(a) “cannot have” ✗,   (b) “__all__ marine” ✗', 'Too strong. We know of only one kind of place.'],
      ['(d) “largely determined” ✗', 'Nothing is said about which plants and animals live there.'],
      { ans: '(c)' },
    ],
  },
  '2015-A-040': {
    see: 'Find the key words: “maintenance of that atmosphere” and “be their best selves”.',
    paper: [
      ['maintenance of an atmosphere = keeping up conditions', 'Liberty is something that is kept up. It is not just the absence of rules.'],
      ['best selves = growth of personality', 'The same idea in other words.'],
      ['(d) has both ✓', '(a), (b) and (c) speak of no restraint, of law, or of desire. None of these is in the statement.'],
      { ans: '(d)' },
    ],
  },
  '2015-A-048': {
    see: 'Start with the post that has fewer people to choose from: the Principal.',
    paper: [
      ['Principal: 2 ways', 'Only two are eligible.'],
      ['5 are left for Vice-Principal', 'All six are eligible, but one is taken.'],
      ['2 of 5: {5 × 4/2} = 10', 'Both posts are the same, so the order doesn’t matter.'],
      ['2 × 10 = 20', '20 is not in (a), (b) or (c).'],
      { ans: '(d) none of the above' },
    ],
  },
  '2015-A-049': {
    see: 'Count all pairs. Then take away those that break the rule.',
    paper: [
      ['all: {5 × 4/2} = 10', '2 out of 5 subjects.'],
      ['bad: Maths II with C, E or S → 3', 'Maths II is allowed only with Maths I.'],
      ['10 − 3 = 7', 'Good pairs.'],
      { ans: '(c) 7' },
    ],
  },
  '2015-A-050': {
    see: 'Take the price of a brown pair as 1. Then a black pair is 3.',
    paper: [
      ['right bill: 5 × 3 + b × 1 = 15 + b', '5 black and b brown.'],
      ['wrong bill: b × 3 + 5 × 1 = 3b + 5', 'The numbers are interchanged.'],
      ['3b + 5 = 2 × (15 + b)', '100% more means double.'],
      ['3b + 5 = 30 + 2b → b = 25', 'Bring b to one side.'],
      ['check: 40 and 80 ✓', '15 + 25 = 40, and 75 + 5 = 80.'],
      { ans: '(d) 25' },
    ],
  },
  '2015-A-051': {
    see: 'Three groups: only X (x), only Y (y) and both (z). Write the two facts exactly as they are printed.',
    paper: [
      ['x = 3(y + z)', '“Persons who read Y” are only Y + both.'],
      ['y = 3(x + z)', 'The same for X.'],
      ['x = 9x + 9z + 3z', 'Put the second into the first.'],
      ['8x + 12z = 0', 'Numbers of people can’t be below 0. So both must be 0, and then nobody reads anything.'],
      ['the facts can’t both hold', 'There must be a mistake in the question. UPSC gives no answer for it in the official key.'],
      { ans: 'no answer: the question does not work' },
    ],
  },
  '2015-A-052': {
    see: '“On the average” over the whole period → compare the area below the lines.',
    paper: [
      ['2000 to 2007: A above B', 'Seven years, with a wide gap.'],
      ['2007 to 2010: B above A', 'Only three years, with a smaller gap.'],
      ['A’s lead is more than B’s', 'So A earned more on the whole.'],
      ['(c), (d) ✗', 'They were equal only in 2000, 2007 and 2010.'],
      { ans: '(a)' },
    ],
  },
  '2015-A-055': {
    see: 'The statements say “some men”. The conclusions speak of all men.',
    paper: [
      ['some are great, some are wise', 'We know nothing about the others.'],
      ['I:  every man is great or wise ✗', 'There may be men who are neither.'],
      ['II:  men are neither ✗', 'But some are great. So this goes against the statement.'],
      { ans: '(d) neither' },
    ],
  },
  '2015-A-056': {
    see: 'Look at the weak words: “some claim”, “a possibility”.',
    paper: [
      ['1:  a claim is not a fact', 'So we don’t know if UFOs exist.'],
      ['2:  life elsewhere is only possible', 'Not proved.'],
      ['3:  men can go to space', 'This is a fact, but it says nothing about UFOs.'],
      ['(a), (b), (c) ✗', 'All of them state something as sure.'],
      { ans: '(d) nothing definite' },
    ],
  },
  '2015-A-057': {
    see: 'ABCABC is ABC written twice. So it is a multiple of ABC.',
    paper: [
      ['ABCABC = ABC × 1000 + ABC', 'For example, 234234 = 234000 + 234.'],
      ['= ABC × 1001', 'Take ABC out.'],
      ['DEED = 1001 → D = 1, E = 0', 'Compare digit by digit.'],
      { ans: '(c) D = 1, E = 0' },
    ],
  },
  '2015-A-058': {
    see: 'Read the curve above 1990, and be careful with “must have been”.',
    paper: [
      ['1990: the curve is between 10 and 20', 'It is somewhere near 15.'],
      ['exactly 10 or 12 ✗', 'A graph without a mark at that place does not give an exact value.'],
      ['(d) higher than in 1991 ✗', 'The curve is rising. So 1991 is higher.'],
      { ans: '(c) between ₹10 and ₹20' },
    ],
  },
  '2015-A-059': {
    see: 'Percentages of two different totals. So change them to rupees.',
    paper: [
      ['A: 50% of 20000 = 10000', 'Total and share of family A.'],
      ['B: 10% of 100000 = 10000', 'Family B. A smaller share, but of a bigger total.'],
      ['equal ✓', 'Comparing only 50% and 10% is the trap.'],
      { ans: '(c) the same amount' },
    ],
  },
  '2015-A-060': {
    see: 'Make one chain, from fast to slow.',
    paper: [
      ['Usha > Kamala', 'First fact.'],
      ['Kamala > Swati', 'Third fact.'],
      ['Swati > Priti', 'Second fact.'],
      ['Usha > Kamala > Swati > Priti', 'Join them. The last is the slowest.'],
      { ans: '(b) Priti' },
    ],
  },
  '2015-A-068': {
    see: 'Count in minute spaces. In 60 minutes the minute hand gains 55 spaces on the hour hand.',
    paper: [
      ['at 6:00 it is 30 spaces behind', 'The minute hand is at 12, and the hour hand is at 6.'],
      ['30 + 3 = 33 spaces to gain', 'First to catch up, and then to be 3 ahead.'],
      ['33 × {60/55} = 36', 'Time for 33 spaces.'],
      ['→ 6:36', 'Check: at 6:36 the hour hand is at 33, and the minute hand at 36 ✓.'],
      { ans: '(c) 6:36 PM' },
    ],
  },
  '2015-A-069': {
    see: 'Start with the task that has the strictest rule: task 2.',
    paper: [
      { slots: ['2', '2', '3', '2', '1'], under: ['task 2', 'task 1', 'task 3', 'task 4', 'task 5'], why: 'Task 2: person 3 or 4. Then task 1: from persons 3, 4 and 5, but one of them is taken.' },
      ['2 × 2 × 3 × 2 × 1 = 24', 'The other three tasks take the three persons who are left.'],
      { ans: '(c) 24' },
    ],
  },
  '2015-A-070': {
    see: 'Income − expense = saving. Write it for both.',
    paper: [
      ['4x − 3y = 6000', 'Peter.'],
      ['3x − 2y = 6000', 'Paul.'],
      ['8x − 6y = 12000,   9x − 6y = 18000', 'Make y the same.'],
      ['x = 6000', 'Subtract.'],
      ['4 × 6000 = 24000,   3 × 6000 = 18000', 'The incomes.'],
      { ans: '(a) 24,000 and 18,000' },
    ],
  },
  '2015-A-074': {
    see: 'Every man shakes hands with every woman. So men × women = 24.',
    paper: [
      ['1 × 24,  2 × 12,  3 × 8,  4 × 6', 'All the ways to make 24.'],
      ['4 and 6: {4 × 3/2} + {6 × 5/2} = 6 + 15 = 21 ✓', 'Hugs among the men, and among the women.'],
      ['3 and 8: 3 + 28 = 31 ✗', 'Not among the options.'],
      ['2 and 12: 1 + 66 = 67 ✗,   1 and 24: 276 ✗', 'These are even more.'],
      { ans: '(c) 21' },
    ],
  },
  '2015-A-075': {
    see: 'The drivers are Rekha and David. So find out which languages these two speak.',
    paper: [
      ['Anil: Tamil,   Shabnam: Marathi', 'Given.'],
      ['two Tamil, two Marathi → Rekha and David: one each', 'One more of each is needed. We don’t know who is who.'],
      ['so one driver speaks Tamil ✓', 'Whichever of the two it is.'],
      ['(a), (b), (c) ✗', 'Anil and Shabnam don’t drive, and the two drivers have different languages.'],
      { ans: '(d)' },
    ],
  },
  '2015-A-076': {
    see: 'Give each line a direction: lying (—) or standing (|).',
    paper: [
      ['X —   →  Y |  (perpendicular),   Z —  (parallel)', 'Start with X lying.'],
      ['X ⊥ V → V |', 'V stands.'],
      ['U ⊥ V → U —', 'U lies.'],
      ['U ⊥ W → W |', 'W stands.'],
      ['standing: Y, V, W ✓     lying: X, Z, U', 'Lines with the same direction are parallel.'],
      { ans: '(d) Y, V and W are parallel' },
    ],
  },
  '2015-A-077': {
    see: 'For the least take the cheapest goat, and for the most the dearest.',
    paper: [
      ['least: 4 × 600 = 2400', 'More than 4 goats.'],
      ['most: 5 × 800 = 4000', 'Less than 5 goats.'],
      ['a cow: 2400 to 4000 ✓', 'The other options leave out prices that are possible. For example, 2450 or 3900.'],
      { ans: '(d) between ₹2,400 and ₹4,000' },
    ],
  },
  '2015-A-078': {
    see: 'Friends → both cowards. Indifferent → both fighters. Enemies → one of each.',
    paper: [
      ['C, D: friends → cowards', 'Rule one.'],
      ['E, F: indifferent → fighters', 'Rule three.'],
      ['B and F: enemies → B is a coward', 'F is a fighter.'],
      ['A and B: enemies → A is a fighter', 'And A and E are not enemies ✓.'],
      ['fighters: A, E, F ✓', 'This is (b).'],
      { ans: '(b) A, E and F are fighters' },
    ],
  },
  '2015-A-079': {
    see: 'White is compared with both. So start with the 10 white ones.',
    paper: [
      ['red: 10 + 3 = 13', 'White is 3 less than red.'],
      ['green: 10 − 5 = 5', 'White is 5 more than green.'],
      ['10 + 13 + 5 = 28', 'All the marbles.'],
      { ans: '(b) 28' },
    ],
  },
  '2015-A-080': {
    see: 'Take 1000 candidates, and go through both tests.',
    paper: [
      ['men: 600 → 70% = 420 → 80% = 336', 'First test, then the final.'],
      ['women: 400 → 75% = 300 → 70% = 210', 'The same for the women.'],
      ['(c) 336 > 210 ✓', 'More men passed.'],
      ['(a) men {336/600} = 56%,   women {210/400} = 52.5% ✗', 'The success rate of men is higher.'],
      ['(b) 546 of 1000 = 54.6% ✗', 'This is above 50%.'],
      { ans: '(c)' },
    ],
  },
}
