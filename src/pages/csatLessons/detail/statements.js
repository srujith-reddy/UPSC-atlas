// Fuller explanations for the statements and conclusions lesson. Format: see ../index.js.

export default {
  tools: {
    circles: {
      why: '“All cats are animals” means that the cat circle lies fully inside the animal circle. When you draw the words, your eyes can see what is forced and what is only possible. A conclusion follows only if it is true in every picture you can draw.',
      steps: [
        'One circle for one word, even if the word comes twice.',
        '“All A are B”: A inside B. “No A is B”: two circles apart. “Some A are B”: they cross.',
        'Try hard to break it. You are the lawyer on the other side.',
        'One picture that breaks it is enough to reject the conclusion.',
      ],
      words: [
        'Draw A inside B, because all A are B. Draw C away from B, because no B is C.',
        'A can’t get out of B, and B never touches C. So A can’t touch C in any picture. The conclusion is forced.',
      ],
      more: {
        q: 'Some A are B, and all B are C. Does “some A are C” follow?',
        paper: [
          ['A and B cross, B is inside C', 'Draw the two statements.'],
          ['the shared part of A and B is in B → in C', 'The A’s that are in B are carried into C. No picture can avoid this.'],
          { ans: 'follows' },
        ],
      },
      slip: 'Turning “all” around. “All cats are animals” does not mean that all animals are cats.',
      try: {
        q: 'All roses are flowers, and some flowers are red. Must some roses be red?',
        paper: [['red may touch only the other flowers', 'Draw red so that it crosses the flower circle but stays away from the roses. This fits both statements.'], { ans: 'doesn’t follow' }],
        a: 'No. The red ones may all be other flowers.',
      },
    },
    given: {
      why: 'These questions test one habit: can you stop at what is written? In real life we fill in the rest from what we know. Here, a conclusion that needs even one extra fact from your head does not follow.',
      steps: [
        'Say it again in your own words, and add nothing.',
        'Ask yourself: “Where is this written?” If the answer is “everyone knows that”, reject it.',
        'Look for a word that has quietly changed.',
      ],
      words: [
        'Write only what the sentence says.',
        'It sounds sensible, but the sentence doesn’t say what people will do. They may have no other choice.',
      ],
      more: {
        q: '“Most students in this school walk to school.” Does “some students don’t walk” follow?',
        paper: [
          ['given: most walk', 'More than half.'],
          ['the others: not said', 'In strict logic, “most” doesn’t tell you about the rest. But in ordinary use it means not all.'],
          { ans: 'be careful: “most” does not prove it' },
        ],
      },
      slip: 'Accepting a conclusion because it is true in real life. Ask only whether the statement forces it.',
      try: {
        q: '“This bridge was built in 1950.” Does “this bridge is weak now” follow?',
        paper: [['given: its age', 'Only the year is given.'], ['weak? ✗', 'It may have been repaired. Nothing is said about its strength.'], { ans: 'doesn’t follow' }],
        a: 'No.',
      },
    },
    ifthen: {
      why: '“If it rains, the road is wet.” Rain makes the road wet, so a dry road means no rain. But a wet road does not prove rain, because someone may have washed it. An if-then rule works forward, and it works backwards only with “not”.',
      steps: [
        'This is the rule itself.',
        'Turn it around and put “not” on both sides. This is always safe.',
        'B may have happened for another reason.',
        'The rule talks only about what happens when A is true.',
      ],
      words: [
        'Write the rule with an arrow.',
        'Going against the arrow is not allowed. I could have passed for some other reason.',
        'Turn it round and put “not” on both sides. If I had studied, I would have passed. I didn’t pass, so I didn’t study.',
      ],
      more: {
        q: '“If a number is divisible by 6, it is even.” What do you know if a number is odd? And if it is even?',
        paper: [
          ['÷ 6 → even', 'The rule.'],
          ['odd → not ÷ 6 ✓', 'Turned round with “not”, so it is safe.'],
          ['even → ÷ 6? ✗', 'Against the arrow. 8 is even but not divisible by 6.'],
          { ans: 'only “odd” tells you' },
        ],
      },
      slip: 'Going against the arrow. “If A then B” and “if B then A” are two different rules.',
      try: {
        q: '“If the alarm rings, there is smoke.” There is no smoke. What do you know?',
        paper: [['no smoke → no alarm ✓', 'Turn the rule round and put “not” on both sides.'], { ans: 'the alarm is not ringing' }],
        a: 'The alarm is not ringing.',
      },
    },
    chains: {
      why: 'Think of people on a staircase. If A is above B and B is above C, then A is above C, because you only went down. But if A is above B and C is also above B, you went down and then up. Now nobody knows who is higher, A or C.',
      steps: [
        'Ignore everything outside those two letters.',
        '=, > and ≥ go together. =, < and ≤ go together.',
        'With only ≥ and =, the two may be equal, so you can’t say “greater”.',
        'Down and then up: you can’t compare the ends.',
      ],
      words: [
        'Go from A to D. The signs are >, ≥ and =. None of them turns, and one is strict. So A > D.',
        'Go from A to C. First down, then up. A may be 5 and C may be 3, or the other way round.',
      ],
      more: {
        q: 'P ≤ Q < R = S. Is P < S?',
        paper: [
          ['P ≤ Q < R = S', 'Go from P to S. The signs are ≤, < and =. All go one way.'],
          ['one strict sign ✓', 'The < in the middle makes the whole thing strict.'],
          { ans: 'yes, P < S' },
        ],
      },
      slip: 'Saying “less than” when all the signs are ≤ or =. The two could be equal.',
      try: {
        q: 'A ≥ B = C ≥ D. Is A > D?',
        paper: [['A ≥ B = C ≥ D', 'All go one way, but no sign is strict.'], ['A = D is possible ✗', 'All four could be 5.'], { ans: 'not always' }],
        a: 'Not always. They may be equal.',
      },
    },
    overlap: {
      why: 'If 60 seats are taken by one group and 50 by another in a hall of 100, that is 110 people for 100 seats. At least 10 seats must have been counted twice. Those are the people in both groups.',
      steps: [
        'Change them to the same form, all percent or all fractions.',
        'This is the smallest overlap. It can be bigger.',
        '40% and 50% can sit apart, so nothing is forced.',
      ],
      words: [
        'Add the two groups. There are only 100% of the students, but this is 110.',
        'So at least 10% were counted twice. They are girls and they wear glasses.',
      ],
      more: {
        q: 'In a town, 3/4 own a phone and 1/2 own a bicycle. Must some people own both?',
        paper: [
          ['{3/4} + {1/2} = {5/4}', 'Add the two groups.'],
          ['{5/4} − 1 = {1/4}', 'It is more than the whole town, so at least this part owns both.'],
          { ans: 'yes, at least {1/4}' },
        ],
      },
      slip: 'Saying “must” when the parts add up to 1 or less. Then they may not overlap at all.',
      try: {
        q: '40% read English papers and 55% read Hindi papers. Must some read both?',
        paper: [['40 + 55 = 95', 'Less than 100, so the two groups can be fully separate.'], { ans: 'no, not forced' }],
        a: 'No.',
      },
    },
    either: {
      why: '“Either A or B” is a promise that at least one of them is true. If one fails, the other has to keep the promise. But if one is true, the promise is already kept, and the other can be anything.',
      steps: [
        'Cross out the one that is false. What is left must be true.',
        'Both may be true, unless the statement says that they can’t be.',
      ],
      words: [
        'Write the two, and cross out the one that is false.',
        'The promise says that at least one is true. Sunday is out, so it must be the other.',
      ],
      more: {
        q: '“Either Meera or John has the key.” Meera has a key. Does John have one?',
        paper: [
          ['Meera ✓  or  John ?', 'The promise is already kept by Meera.'],
          ['John: yes or no', 'Nothing is forced about John. There may be two keys.'],
          { ans: 'can’t say' },
        ],
      },
      slip: 'Thinking that one being true makes the other false. That needs the words “but not both”.',
      try: {
        q: '“Either the bus is late or the driver is ill.” The bus is on time. What do you know?',
        paper: [['~~late~~  or  ill', 'Cross out the one that is false. The other must be true.'], { ans: 'the driver is ill' }],
        a: 'The driver is ill.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'It compares only two cities.',
      'Other cities are not mentioned, so one of them may be hotter.',
    ],
    '1c': [
      '“All” puts one circle inside the next.',
      'Roses are inside flowers, and flowers inside “fade”. So the roses can’t get out of it.',
    ],
    '2c': [
      '“Some” makes two circles cross. “All” puts one inside the other.',
      'The students who are players are carried into “fit”.',
    ],
    '3c': [
      'Write the rule with an arrow.',
      'If P were true, Q would be true as well. But Q is false, so P can’t be true.',
    ],
    '4c': [
      'Read from P to S, sign by sign.',
      'All the signs go one way, so the ends can be compared.',
    ],
  },

  why: {
    'csat-2026-A-048': [
      'Each “every” puts one circle inside the next: red in blue, blue in green, green in yellow.',
      'P: blue is inside green, and green is inside yellow. So all blue is in yellow: right.',
      'Q: red is inside blue, and blue is inside green: right.',
      'R: red is the smallest circle, inside all the others: right. All three, option (d).',
    ],
    'csat-2020-A-033': [
      'Draw dogs and black things as two circles. Every cat is a dog and is also black, so the cats sit in the middle, where both circles cross.',
      'The only doubtful place is the part with dogs that are not cats.',
      'Both statements talk only about cats. The other dogs may be black, or white, or anything.',
      'Conclusion I needs every dog to be black. A white dog would break it, and white dogs are allowed.',
      'Conclusion II needs some dog that is not black. If all dogs happen to be black, it breaks, and that is allowed too. So neither: option (c).',
    ],
    'csat-2024-A-058': [
      'Write only what the statement says. It is about making milk.',
      'Selling abroad is a different thing. A country may drink all the milk that it makes.',
      'Buying from abroad is also a different thing. A big producer may still need to buy some. Neither follows: option (d).',
    ],
    'csat-2022-A-039': [
      'Draw it. Teachers are inside engineers, and engineers are inside scientists. The doctors’ circle cuts into the teachers’.',
      'Look at the doctors who are teachers. They are carried into engineers and also into scientists.',
      'I: some scientists are doctors, which is right. II: “all engineers are doctors” is not forced, because most engineers may be outside. III: some engineers are doctors, which is right. Option (c).',
    ],
    'csat-2021-A-010': [
      'Draw it so that the conclusions fail, if you can. Mobiles are inside computers, and radios cut into mobiles. Watches must cut into computers, but we may put them in a corner away from the mobiles.',
      'Check that this picture breaks none of the statements. It doesn’t. So it is allowed.',
      'In this picture no radio is a watch. So “certainly” is wrong for conclusion I.',
      'And no mobile is a watch. So conclusion II is not certain either. Option (d).',
    ],
    'csat-2021-A-015': [
      'Draw it. Chairs are inside tables. Almirahs cut into chairs, and cats cut into almirahs.',
      'Some almirahs are chairs, and every chair is a table. So those almirahs are tables. This is forced in every picture.',
      'Conclusion II only says “may not be”. We need just one allowed picture where some cats are outside the chairs, and this is one. So both follow: option (c).',
    ],
    'csat-2025-A-019': [
      'We need B and E. Read from B to E: B is above C, and then C is below D. The signs turn round, so B and E can’t be compared. Statement I is wrong.',
      'Now S and V. The signs are =, ≤ and =. They all go one way, so S is less than or equal to V.',
      'No sign is strict, so S and V may be equal. The word “always less” is wrong. Neither statement is correct: option (d).',
    ],
    'csat-2021-A-046': [
      '“Certainly correct” means that it is forced. An overlap is forced only when two parts add to more than the whole. So look for two big parts. Option (b) talks about literate people and those under 25.',
      'Add the two parts. It is more than 1, which is the whole village.',
      'So at least 2/15 of the villagers are in both groups. There is no way to avoid it.',
      'That is what option (b) says. The other options are not forced.',
    ],
    'csat-2023-A-078': [
      'Write rule I with an arrow.',
      'Write rule II with an arrow.',
      'Test conclusion 1. If T is true, then rule II did not work. So R and S can’t both be true. At least one of them is false.',
      'If it is S that is false, turn rule I around: P would have made S true, so P is false.',
      'So either R is false, or S is false and then P is false. In both cases one of P and R is false. Conclusion 1 is right.',
      'Conclusion 2 goes against the arrow. Q may be true for some other reason. So it is wrong, and the answer is (a).',
    ],
    'csat-2024-A-074': [
      'The main statement promises that at least one of the two is true.',
      'S says that he is not a Producer. Then the other must be true: he is a Director, which is P. So S leads to P.',
      'R says that he is not a Director. Then he must be a Producer, which is Q. So R leads to Q. Both pairs work: option (c).',
    ],
  },
}
