// Solved CSAT 2025: maths and reasoning questions that are not in a lesson. Format: see ./index.js.

export default {
  '2025-A-005': {
    see: 'If N is the sum of three of its own factors, each factor is a fraction of N like N/2 or N/3.',
    paper: [
      ['{1/a} + {1/b} + {1/c} = 1', 'A factor of N is N divided by something. Divide p + q + r = N by N, and the three fractions must make 1.'],
      ['{1/2} + {1/3} + {1/6} = 1', 'The factors are different, so the fractions must be different. This is the only way. Without 1/2 the biggest total is 1/3 + 1/4 + 1/5, which is less than 1.'],
      ['so N is divisible by 2, 3 and 6 → by 6', 'N/2, N/3 and N/6 must be whole numbers.'],
      ['6, 12, 18, 24, 30, 36, 42, 48', 'All the multiples of 6 below 50. Check with 6: 1 + 2 + 3 = 6 ✓.'],
      { ans: '(c) 8' },
    ],
  },
  '2025-A-006': {
    see: 'p − q = q − r means that q is exactly in the middle. So the sum is 3 times q.',
    paper: [
      ['p + r = 2q → p + q + r = 3q', 'Take q and r to the other sides. So each different q gives a different sum.'],
      ['are p, q, r different? not said', 'The question says “distinct” only for the values of the sum, not for the primes.'],
      ['p = q = r → 0 = 0 ✓', 'So all three can be the same prime. For example, 2, 2, 2 gives the sum 6.'],
      ['q = 2, 3, 5, 7, 11, 13, 17, 19 → 8 sums', 'Every prime below 20 can be q.'],
      ['if they had to differ: q = 5, 7, 11, 13 → 4', 'Those are sets like 3, 5, 7. This gives option (a), which is the trap.'],
      { ans: '(d) more than 6' },
    ],
  },
  '2025-A-007': {
    see: 'Three fractions of the type 1/n add up to 1. So the biggest one is at least 1/3.',
    paper: [
      ['smallest number = 3 or 2', 'With 1 the sum is already 1. If all are 4 or more, the sum is at most 3/4.'],
      ['3:  {1/3} + {1/3} + {1/3} = 1 → sum 9', 'If the smallest is 3, all of them must be 3.'],
      ['2:  the other two make {1/2}', 'Take away 1/2 from 1.'],
      ['{1/4} + {1/4} = {1/2} → 2 + 4 + 4 = 10', 'One way to make a half.'],
      ['{1/3} + {1/6} = {1/2} → 2 + 3 + 6 = 11', 'The other way. With 5, the last one would be 3/10, which is not of the type 1/n.'],
      ['sums: 9, 10, 11', 'The question asks how many different sums there are.'],
      { ans: '(c) three' },
    ],
  },
  '2025-A-008': {
    see: 'Give the months numbers and look at the gaps.',
    paper: [
      { grid: [['Jan', 'Jan', 'Dec', 'Oct', 'X', 'Mar', 'Oct', 'Y', 'Sep'], ['', '0', '−1', '−2', '−3', '−4', '−5', '−6', '−7']], why: 'January to January is 0, to December 1 back, to October 2 back. So each step goes back one month more.' },
      ['X = Oct − 3 = Jul', 'September, August, July.'],
      ['Jul − 4 = Mar ✓', 'The next month in the question fits, so the rule is right.'],
      ['Y = Oct − 6 = Apr', 'Six months back from October.'],
      ['Apr − 7 = Sep ✓', 'The last one fits too.'],
      { ans: '(b) July, April' },
    ],
  },
  '2025-A-009': {
    see: 'Every fact is about overs or a percentage. No fact gives a number of runs.',
    paper: [
      ['Y: 20 − 2 = 18 overs → rate {N/18}', '10% less than 20 overs. Y made the same N runs.'],
      ['50% higher rate: {N/18} × 1.5 = {N/12}', 'Multiply by 1.5.'],
      ['overs = N ÷ {N/12} = 12', 'N cancels. So the last fact is true for every N.'],
      ['N = 72, 144, 216 all fit', 'The last fact only repeats the earlier ones, so N can’t be found.'],
      { ans: '(d) cannot be determined' },
    ],
  },
  '2025-A-010': {
    see: 'Up by k% and down by k% are multiplications. Join one pair, and then do it twice.',
    paper: [
      ['up: × {100 + k/100},  down: × {100 − k/100}', 'A change of k% is a multiplication by (100 ± k)/100.'],
      ['one pair: {(100 + k)(100 − k)/10⁴} = {10⁴ − k²/10⁴}', '(a + b)(a − b) = a² − b², and 100² is 10⁴.'],
      ['two pairs → square it', 'The same pair comes twice.'],
      ['q = p × {(10⁴ − k²)²/10⁸}', 'The square of 10⁴ is 10⁸.'],
      ['p(10⁴ − k²)² = q × 10⁸', 'Multiply both sides by 10⁸.'],
      { ans: '(a) p(10⁴ − k²)² = q × 10⁸' },
    ],
  },
  '2025-A-016': {
    see: '7, 24, 25 is a known triple: the sides of a right triangle.',
    paper: [
      ['7² + 24² = 49 + 576 = 625 = 25²', 'Test the idea with the first example.'],
      ['12² + 16² = 144 + 256 = 400 = 20²', 'It works for the second one too. So the rule is: square, add, take the root.'],
      ['16² + 63² = 256 + 3969 = 4225', 'Use it on the new pair.'],
      ['√4225 = 65', '65 × 65 = 4225.'],
      { ans: '(c) 65' },
    ],
  },
  '2025-A-017': {
    see: 'The money is fixed. If the price goes up, the litres (and so the km) go down in the same ratio.',
    paper: [
      ['price: 100 → 110, so 10 : 11', 'A 10% rise.'],
      ['km: 11 : 10', 'Money = price × litres. If the money is fixed, one goes up as the other goes down.'],
      ['2200 × {10/11} = 2000', 'This is how far he can go now.'],
      ['2200 − 2000 = 200', 'The question asks by how much to reduce. The ₹90 and the 16 km per litre are not needed.'],
      { ans: '(b) 200 km' },
    ],
  },
  '2025-A-026': {
    see: 'For the largest sum take both largest. For the smallest difference take small x and large y.',
    paper: [
      ['max (x + y) = 8 + 7 = 15', 'Both at their biggest.'],
      ['min (x − y) = 4 − 7 = −3', 'Start with the least, and take away the most.'],
      ['{15/−3} = −5', 'The ratio of the two. −5 is not among (a), (b) and (c).'],
      { ans: '(d) none of the above' },
    ],
  },
  '2025-A-027': {
    see: 'A prime above 2 is odd. So one of p and k must be 2, because odd + odd is even.',
    paper: [
      ['p = 2:  4 + k is a prime below 30', 'p² = 4. Try the primes for k.'],
      ['k = 3 → 7 ✓,  7 → 11 ✓,  13 → 17 ✓,  19 → 23 ✓', 'These work.'],
      ['k = 5 → 9 ✗,  11 → 15 ✗,  17 → 21 ✗,  23 → 27 ✗', 'These don’t give primes.'],
      ['k = 2:  p = 3 → 9 + 2 = 11 ✓', 'Now p is odd, so k must be 2. 3 works. (5 gives 27 ✗.)'],
      ['k = 2, 3, 7, 13, 19', 'Count the different values of k.'],
      { ans: '(b) 5' },
    ],
  },
  '2025-A-028': {
    see: 'The options stop at 8. So just list sets until you have more than 8.',
    paper: [
      ['1001 = 7 × 11 × 13', 'Every number in the set must be made of these primes, or be 1.'],
      ['{1, 1, 1001},  {1, 7, 143},  {1, 11, 91},  {1, 13, 77}', 'With a 1 in the set the HCF is always 1. The other two must bring in 7, 11 and 13.'],
      ['{1, 7, 1001},  {1, 11, 1001},  {1, 13, 1001}', 'If 1001 is there, the LCM is 1001. So the third can be any factor.'],
      ['{1, 77, 1001},  {1, 91, 1001}', 'Two more of the same type. That makes 9 already.'],
      { ans: '(d) more than 8' },
    ],
  },
  '2025-A-029': {
    see: 'Write the numbers with place value. Then only small numbers are left.',
    paper: [
      ['100P + 30 + R − 10P − S = 110P + T', 'PQR with Q = 3, minus PS, is PPT.'],
      ['30 + R − S = 20P + T', 'Take 90P away from both sides.'],
      ['P = 1:  R − S = T − 10', 'If P were 2, R − S would be 10 or more, and that can’t happen. So P is 1.'],
      ['S = R + 10 − T', 'Turn it round. The digits left are 2, 4, 5, 6, 7, 8 and 9, and T is below 6.'],
      ['T = 5 → S = R + 5: (2, 7), (4, 9)', 'R = 3 is not allowed, because Q is 3.'],
      ['T = 4 → S = R + 6: (2, 8)', 'R = 3 is again out.'],
      ['T = 2 → S = R + 8 ✗', 'R would have to be 1, but P is 1.'],
      ['2 + 1 = 3 pairs', 'Check one: 132 − 17 = 115 ✓.'],
      { ans: '(b) 3' },
    ],
  },
  '2025-A-030': {
    see: 'A string with blanks usually has a repeated block. Count the places first: there are 18.',
    paper: [
      { grid: [['A', 'B', '?', 'C', 'C', '?'], ['A', '?', 'B', 'C', 'C', 'C'], ['?', 'B', 'B', 'C', '?', 'C']], why: 'Try blocks of 6, one under the other. Every column has just one letter, so 6 is right.' },
      ['block: A B B C C C', 'Read down the columns. One A, two Bs, three Cs.'],
      ['blanks: B, C, B, A, C', 'Fill them in the order in which they come in the string.'],
      { ans: '(c) B, C, B, A, C' },
    ],
  },
  '2025-A-037': {
    see: 'In opposite directions they cross each time that together they complete one round.',
    paper: [
      ['5 + 3 = 8 rounds an hour', 'They walk towards each other, so add.'],
      ['{60/8} = 7.5 min', 'So they cross every 7.5 minutes.'],
      ['20 ÷ 7.5 ≈ 2.67', '5:20 is 20 minutes after 5:00, when they start. So 2 crossings are over. The next is the 3rd, at 5:22½.'],
      ['7:00 → 120 ÷ 7.5 = 16', 'The 16th is exactly at 7:00. “Between” leaves it out, so the last one is the 15th.'],
      ['3rd to 15th: 15 − 2 = 13', 'Take away the first two.'],
      { ans: '(b) 13' },
    ],
  },
  '2025-A-038': {
    see: 'Only four options. Put in the signs of each and work it out.',
    paper: [
      ['(a) ÷ + × −:  60 ÷ 15 + 3 × 20 − 4 = 60 ✗', '÷ and × first: 4 + 60 − 4.'],
      ['(b) − × + ÷:  60 − 15 × 3 + 20 ÷ 4 = 20 ✓', '15 × 3 = 45 and 20 ÷ 4 = 5. Then 60 − 45 + 5.'],
      ['(c) and (d) ✗', '(c) has 15 × 3 ÷ 20, which gives a decimal. (d) takes away 20 × 4 = 80 and goes below zero.'],
      { ans: '(b) QRPS' },
    ],
  },
  '2025-A-040': {
    see: 'A pattern in squares: the digits go up to a number and come down again.',
    paper: [
      ['11² = 121', '2 ones → goes up to 2.'],
      ['111² = 12321', '3 ones → goes up to 3.'],
      ['12345678987654321 goes up to 9', 'So N has 9 ones: 111111111.'],
      ['check: 17 digits → N has 9', 'The square of a 9-digit number has 17 or 18 digits ✓.'],
      { ans: '(b) 9' },
    ],
  },
  '2025-A-045': {
    see: 'Find what each set does in one minute. Then halve where half of the pipes work.',
    paper: [
      ['X: {70/14} = 5% a min', 'All 20 pipes. Percent is easy here, as the question speaks of percent.'],
      ['half of X: 2.5%', 'Half the pipes are closed.'],
      ['Y: {3/8} = 37.5%,  {37.5/6} = 6.25%', 'All 10 pipes.'],
      ['half of Y: 3.125%', 'Only half are open.'],
      ['Z: {50/20} = 2.5% out', 'All of these are open, and they empty the tank.'],
      ['2.5 + 3.125 − 2.5 = 3.125%', 'In − out. Half of X and Z cancel each other.'],
      ['50 ÷ 3.125 = 16', 'Half the tank ÷ what is filled in a minute.'],
      { ans: '(d) 16 minutes' },
    ],
  },
  '2025-A-046': {
    see: '1 to any power is 1. So only the powers of 2 matter.',
    paper: [
      ['n = 1:  1 + 2 = 3 → remainder 3', 'Start with the smallest n.'],
      ['n = 2:  1 + 4 = 5 → remainder 1', '5 = 4 + 1.'],
      ['n = 3, 4 …:  2ⁿ is divisible by 4 → remainder 1', 'From 2² on, every power of 2 has a 4 in it. So only the 1 is left.'],
      ['remainders: 3 and 1', 'Two different ones.'],
      { ans: '(c) 2' },
    ],
  },
  '2025-A-047': {
    see: 'A number with three equal digits is always 111 × that digit.',
    paper: [
      ['QQQ = 111 × Q = 3 × 37 × Q', 'For example, 555 = 5 × 111. And 111 = 3 × 37.'],
      ['481 = 13 × 37', 'Break the other number. We try 37 because it is in 111.'],
      ['common: 37', 'Could 13 also be common? Q is only one digit, so it can’t have a 13 in it. And 481 has no other primes.'],
      { ans: '(c) 37' },
    ],
  },
  '2025-A-049': {
    see: 'We are not told who speaks the truth, or how many of the answers are true.',
    paper: [
      ['P: “Q stole it”,  Q: “I did not”', 'These two can’t both be true. So at least one of them is lying.'],
      ['if P lies → P or R may have done it', 'P’s answer has two parts, and we don’t know which part is false.'],
      ['if Q lies → Q may have done it', 'Then P is right.'],
      ['no rule on who lies → no single answer', 'Usually such a question says “only one tells the truth”. That line is missing here.'],
      { ans: '(d) cannot be concluded' },
    ],
  },
  '2025-A-050': {
    see: 'Each team plays 2 matches and has only one goal. So the goals decide the scores.',
    paper: [
      ['P: 3 = win + draw,   R: 1 = draw + loss', '3 points from two matches is 2 + 1. 1 point is 1 + 0.'],
      ['Q: 2 = draw + draw, or win + loss', 'Two ways. Test both.'],
      ['Q win + loss: P beats Q, Q beats R, P–R draw', 'P’s only goal is needed for beating Q, so P–R is 0–0. Then R’s goal must come against Q. But Q has only one goal and can’t win ✗.'],
      ['so Q draw + draw: P beats R', 'Q draws with both. P’s win must be against R.'],
      ['P–R: 1–0', 'P has just one goal, and it is used here. R has scored none in this match.'],
      ['P–Q: 0–0 ✓ I', 'P has no goal left, and it is a draw.'],
      ['Q–R: 1–1 ✓ II', 'Q and R must still score one each, and this is the only match left for it.'],
      { ans: '(c) both' },
    ],
  },
  '2025-A-057': {
    see: 'As many digits as letters, so it is a letter-digit table.',
    paper: [
      { grid: [['F', 'R', 'A', 'N', 'C', 'E'], ['6', '5', '4', '3', '2', '1']], why: 'From the first word.' },
      { grid: [['G', 'E', 'R', 'M', 'A', 'N', 'Y'], ['9', '1', '5', '8', '4', '3', '7']], why: 'From the second word. E, R, A and N have the same digits as before ✓.' },
      ['Y7  E1  M8  E1  N3', 'Read off the letters of YEMEN.'],
      { ans: '(d) 71813' },
    ],
  },
  '2025-A-058': {
    see: 'Two chains: P depends on T, and S and Q depend on R. List both and join them.',
    paper: [
      ['(P, T) = (3, 1), (6, 2), (9, 3)', 'P is 3 times T. T is not 0, and P must be one digit.'],
      ['Q = R + 3,  S = Q + 4 = R + 7', 'Write all with R.'],
      ['(Q, R, S) = (3, 0, 7), (4, 1, 8), (5, 2, 9)', 'S must be one digit, so R is at most 2.'],
      ['(3, 1) with (5, 2, 9) → 1', 'All digits must be different. The other two sets have a 3 or a 1.'],
      ['(6, 2) with (3, 0, 7), (4, 1, 8) → 2', 'The third set has a 2.'],
      ['(9, 3) with (4, 1, 8) → 1', 'The first set has a 3 and the third a 9.'],
      ['1 + 2 + 1 = 4', 'Add them.'],
      { ans: '(b) 4' },
    ],
  },
  '2025-A-064': {
    see: '“There exists” → one example is enough. Try the smallest numbers.',
    paper: [
      ['I:  2 → 2 + 1 = 3', '50% of 2 is 1.'],
      ['2 and 3: both have 2 factors ✓', 'Both are primes, so each has just 1 and itself.'],
      ['II:  2 → 2 + 3 = 5', '150% of 2 is 3.'],
      ['2 and 5: both have 2 factors ✓', 'Again both are primes.'],
      { ans: '(c) both' },
    ],
  },
  '2025-A-065': {
    see: 'Only the given roads can be used. So draw the map, and see which roads lead from D to F.',
    paper: [
      { path: [['W', 5, '5'], ['W', 14, '14'], ['N', 12, '12']], start: 'D', via: ['E', 'G'], end: 'F', why: 'D is 5 km east of E, and F is 12 km north of G. One way is D → E → G → F.' },
      ['E to G: 10 + 9 − 5 = 14', 'C and D are 10 km east of A and B, and F and G are 9 km west of them. So D to G is 19 km, and D to E is 5 of it.'],
      ['5 + 14 + 12 = 31', 'Add the roads.'],
      ['other way: D C A B F = 6 + 10 + 6 + 9 = 31 ✓', 'The way over C, A and B is just as long. So the answer is sure.'],
      { ans: '(c) 31 km' },
    ],
  },
  '2025-A-066': {
    see: 'All the numbers are cubes. So look at what is being cubed.',
    paper: [
      ['64 = 4³ → 343 = 7³', 'From 4 to 7 is + 3.'],
      ['216 = 6³ → 729 = 9³', 'From 6 to 9 is + 3 again.'],
      ['512 = 8³ → 11³', 'So from 8 go to 11.'],
      ['11 × 11 × 11 = 1331', 'Work it out.'],
      { ans: '(b) 1331' },
    ],
  },
  '2025-A-067': {
    see: 'Find the remainder of one power of 9. It may be the same for all.',
    paper: [
      ['9 ÷ 6 → 3', 'The remainder of 9.'],
      ['3 × 3 = 9 → 3 again', 'For each next power, multiply the remainder by 3. It is always 3.'],
      ['powers 3 to 100 → 98 terms', '100 − 3 + 1.'],
      ['98 × 3 = 294', 'Each term leaves 3, so add up the remainders.'],
      ['294 = 6 × 49 + 0', 'Nothing is left. A shorter way: two 3s make a 6, and 98 is even.'],
      { ans: '(a) 0' },
    ],
  },
  '2025-A-068': {
    see: 'First try the question without any statement. It may be complete already.',
    paper: [
      ['1 → 1,   2, 3, 5, 7 → 2', 'Count the factors. Primes have two.'],
      ['4 → 3  (1, 2, 4)', 'A square of a prime has three.'],
      ['6 → 4  (1, 2, 3, 6) ✓', 'The first one with exactly four. (8 also has four, but it is bigger.)'],
      ['no statement was needed', 'The question has one fixed answer, 6.'],
      { ans: '(d) without any statement' },
    ],
  },
  '2025-A-069': {
    see: 'P can be only 1, 2 or 3. So first see whether the question can be solved by itself.',
    paper: [
      ['11P × (10P + Q) = 11 × (100R + S)', 'PP = 11 × P, and RRSS = 1100R + 11S.'],
      ['P × (10P + Q) = 100R + S', 'Cancel 11. R is not 0, so the right side is more than 100.'],
      ['P = 1 → at most 14,  P = 2 → at most 48 ✗', 'Q is at most 4: 1 × 14 and 2 × 24. Both are too small.'],
      ['P = 3:  3 × 34 = 102 ✓', 'Only Q = 4 goes over 100. 3 × 32 is only 96.'],
      ['33 × 34 = 1122 ✓', 'It fits RRSS with R = 1 and S = 2. So Q is 4, and no statement was needed.'],
      { ans: '(d) without any statement' },
    ],
  },
  '2025-A-073': {
    see: 'P scored 4 late goals. But did Q also score in those minutes?',
    paper: [
      ['80th min: P = a, Q = a + 3', 'P is behind by 3.'],
      ['I:  P = a + 4', 'Q’s late goals are not known. Not enough.'],
      ['II:  Q = 4', 'It says nothing about P’s late goals. Not enough.'],
      ['I + II, a = 1:  5–4 → P wins', 'The score was 1–4, and Q scored no more.'],
      ['I + II, a = 0:  4–4 → draw', 'The score was 0–3, and Q scored one more. Two different answers.'],
      { ans: '(d) not even with both' },
    ],
  },
  '2025-A-075': {
    see: 'X : Y = Y : Z can go up or go down. Find one example, and then turn it round.',
    paper: [
      ['9 : 12 = 12 : 16 = 3 : 4', 'Three numbers in the same ratio.'],
      ['9 + 12 + 16 = 37 ✓', 'They fit the total.'],
      ['X, Y, Z = 9, 12, 16', 'Here X is the least, as in (a).'],
      ['X, Y, Z = 16, 12, 9', 'Turned round, it also fits: 16 : 12 = 12 : 9. Now X is the biggest, as in (b).'],
      { ans: '(d) cannot be determined' },
    ],
  },
  '2025-A-077': {
    see: 'For the least values, start each set as low as it is allowed.',
    paper: [
      ['I:  −5, −4, … 0 … 4, 5', 'The 11 smallest consecutive integers from −5.'],
      ['average = 0', 'Each minus has its plus, so the sum is 0.'],
      ['II:  0, 1, 2, … 10', '“Non-negative” means that 0 is allowed.'],
      ['product = 0', 'Anything × 0 is 0. It can’t be less, because there are no minus numbers.'],
      { ans: '(c) equal' },
    ],
  },
  '2025-A-078': {
    see: 'One is above the average by as much as another is below it. So they balance each other.',
    paper: [
      ['p = k + d,  q = k − d', 'Call the gap d.'],
      ['p + q = 2k', 'd cancels.'],
      ['p + q + r = 3k', 'Average × 3 is the total.'],
      ['r = 3k − 2k = k', 'What is left is exactly the average.'],
      { ans: '(a) k' },
    ],
  },
  '2025-A-080': {
    see: 'Try two different pairs of numbers with a gap of 10.',
    paper: [
      ['10 and 20 → 15', 'If the ends are themselves multiples of 5, only one lies between.'],
      ['11 and 21 → 15, 20', 'With other ends, two lie between.'],
      ['so 1 or 2', '(a) and (b) are not always true, and (d) is never true. “There can be more than one” is right.'],
      { ans: '(c) can be more than one' },
    ],
  },
}
