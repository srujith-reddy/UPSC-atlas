// Lesson: statements, conclusions, syllogisms and inequalities. Format: see ./index.js.

export default {
  title: 'Statements, conclusions, syllogisms and inequalities',
  intro: 'Here you judge what must follow from some given statements, and nothing else. Your own knowledge doesn’t count: if the statement says “all cats are green”, take it as true. The tools are circle diagrams for “all/some/no”, careful reading of “if … then”, and simple rules for chains like A > B < C.',

  basics: [
    {
      h: 'Use only what is given',
      text: [
        'Statement: “India is the largest producer of milk.” Does it follow that India is the largest exporter? No. Producing and exporting are different things, and the statement says nothing about exports.',
        'A conclusion “follows” only if it must be true whenever the statements are true. “Probably” or “in real life” is not enough.',
      ],
      check: { q: 'Statement: “Delhi is hotter than Shimla in May.” Conclusion: “Delhi is the hottest city in India in May.” Does it follow?', a: 'No. The statement compares only Delhi and Shimla.',
        paper: [
          'given: Delhi > Shimla',
          ['Delhi ? Jaipur', 'not told'],
          { ans: 'doesn’t follow' },
        ],
      },
    },
    {
      h: 'All, some, no: draw circles',
      text: [
        '“All A are B”: circle A sits inside circle B.',
        '“Some A are B”: circles A and B overlap (at least one thing is in both).',
        '“No A is B”: circles A and B don’t touch.',
        'Example: “All dogs are animals” and “Some animals are black”. Does “some dogs are black” follow? Draw it: the black part of “animals” might be outside the dog circle. So it does not follow.',
      ],
      check: { q: '“All roses are flowers. All flowers fade.” Does “all roses fade” follow?', a: 'Yes. Roses are inside flowers, flowers are inside “things that fade”.',
        paper: [
          { draw: { w: 134, h: 134, circles: [[67, 105, 24], [67, 86, 43], [67, 67, 62]], text: [[67, 110, 'roses'], [67, 62, 'flowers'], [67, 24, 'fade']] } },
          'roses are inside “fade” ✓',
          { ans: 'follows' },
        ],
      },
    },
    {
      h: '“Some” chains don’t join',
      text: [
        '“Some A are B” and “Some B are C” together tell you nothing about A and C. The A-part of B and the C-part of B may be different.',
        'But “Some A are B” and “All B are C” does give “Some A are C”: the A’s that are B are also C.',
        'Rule of thumb: you can carry a “some” through an “all”, but not through another “some”.',
      ],
      check: { q: '“Some students are players. All players are fit.” Does “some students are fit” follow?', a: 'Yes. The students who are players are fit.',
        paper: [
          { draw: { w: 214, h: 112, circles: [[56, 60, 44], [104, 60, 28], [130, 56, 52]], text: [[40, 64, 'students'], [106, 65, 'players'], [156, 34, 'fit']] } },
          'some students are in players, so they are in fit ✓',
          { ans: 'follows' },
        ],
      },
    },
    {
      h: 'If … then: only one direction works',
      text: [
        '“If it rains, the road is wet.” If it rains → wet. That is all.',
        'If the road is wet, it didn’t necessarily rain (someone may have washed it). This reverse is the most common trap.',
        'But if the road is not wet, it did not rain. “If A then B” always gives “if not B then not A”.',
      ],
      check: { q: '“If P then Q.” Q is false. What about P?', a: 'P must be false.',
        paper: [
          'P → Q',
          ['Q ✗ → P ✗', 'P would have made Q true'],
          { ans: 'P is false' },
        ],
      },
    },
    {
      h: 'Chains of inequalities',
      text: [
        'A > B > C: you can link them, so A > C.',
        'A > B < C: the signs point opposite ways at B, so you can’t compare A and C.',
        'A ≥ B > C gives A > C (one strict sign is enough). A ≥ B ≥ C gives only A ≥ C (they might be equal).',
      ],
      check: { q: 'P > Q = R ≥ S. Is P > S?', a: 'Yes. P > Q, Q = R, R ≥ S, so P > S.',
        paper: [
          'P > Q = R ≥ S',
          ['no sign turns round, one is >', 'so strictly bigger'],
          { ans: 'yes, P > S' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Ignore what you know about the real world. Only the statements count.',
      'For all/some/no, draw circles quickly.',
      'For “if … then”, note the direction, and remember the reverse doesn’t follow.',
      'For a conclusion, ask: is there any way the statements are true but this conclusion is false? If yes, it doesn’t follow.',
    ],
    cues: [
      ['“All … are …”, “Some … are …”, “No … is …”', 'Circle diagrams', 'circles'],
      ['A real-world statement with conclusions (milk, policy)', 'Only what is given', 'given'],
      ['“If X is correct, then Y …”', 'If-then direction', 'ifthen'],
      ['A ≤ B > C < D', 'Inequality chains', 'chains'],
      ['Fractions of a group: 1/3 literate, 4/5 young', 'Forced overlap', 'overlap'],
      ['“either … or …”', 'Either-or pairs', 'either'],
    ],
  },

  tools: [
    {
      id: 'circles', name: 'Circle diagrams',
      when: 'Syllogisms with all, some, no.',
      steps: ['Draw a circle for each word (cats, dogs …).', 'Place them as each statement says.', 'For each conclusion, try to draw a picture that fits the statements but breaks the conclusion.', 'If you can, it doesn’t follow. If you can’t, it follows.'],
      eg: 'All A are B, and no B is C. Is “no A is C” right?',
      paper: [
        { draw: { w: 210, h: 116, circles: [[60, 58, 50], [60, 74, 24], [164, 58, 36]], text: [[60, 28, 'B'], [60, 80, 'A'], [164, 64, 'C']] } },
        'A is inside B, B never touches C ✓',
        { ans: 'follows' },
      ],
    },
    {
      id: 'given', name: 'Only what is given',
      when: 'Real-world statements with conclusions.',
      steps: ['Ask what the statement actually says.', 'Reject conclusions that need outside facts.', 'Reject conclusions that change the meaning (largest producer ≠ largest exporter).'],
      eg: '“The government raised the price of fuel.” Does “people will use less fuel” follow?',
      paper: [
        'given: price up',
        ['less use?', 'likely, but not said'],
        { ans: 'doesn’t follow' },
      ],
    },
    {
      id: 'ifthen', name: 'If-then direction',
      when: 'Rules of the form “if A then B”.',
      steps: ['A true → B true.', 'B false → A false.', 'B true → nothing about A.', 'A false → nothing about B.'],
      eg: '“If I study, I pass.” What do you know if I passed? And if I failed?',
      paper: [
        'study → pass',
        ['pass → study ✗', 'maybe I just got lucky'],
        ['fail → didn’t study ✓', 'turn it round, with “not”'],
        { ans: 'only “failed” tells you' },
      ],
    },
    {
      id: 'chains', name: 'Inequality chains',
      when: 'Long chains like A ≤ B > C < D.',
      steps: ['Find the two letters in the conclusion.', 'Read the signs between them.', 'If all point the same way, you can link them. One strict sign (>, <) makes the result strict.', 'If the signs point opposite ways anywhere between them, no conclusion.'],
      eg: 'A > B ≥ C = D. Is A > D? And if A > B < C, is A > C?',
      paper: [
        ['A > B ≥ C = D', 'all one way ✓'],
        ['A > B < C', 'turns round ✗'],
        { ans: 'A > D: yes, A > C: can’t say' },
      ],
    },
    {
      id: 'overlap', name: 'Forced overlap',
      when: 'Fractions of the same group.',
      steps: ['If two fractions add up to more than 1, the groups must overlap.', 'Overlap is at least the sum − 1.', 'If they add to 1 or less, they may not overlap at all.'],
      eg: '60% of a class wear glasses and 50% are girls. Must some girls wear glasses?',
      paper: [
        ['60 + 50 = 110', 'more than 100'],
        ['110 − 100 = 10', 'at least this many are both'],
        { ans: 'yes, at least 10%' },
      ],
    },
    {
      id: 'either', name: 'Either-or pairs',
      when: '“Either A or B” statements.',
      steps: ['If one is false, the other must be true: not A → B, not B → A.', 'If one is true, nothing is forced about the other (unless it says “but not both”).'],
      eg: '“Either the shop is open or it is Sunday.” It is not Sunday. Is the shop open?',
      paper: [
        'open  or  ~~Sunday~~',
        'one of the two must be true',
        { ans: 'yes, open' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2026-A-048', answer: 'd', level: 'Easy', tool: 'circles',
      notice: 'Three “every … is …” statements in a chain: circles inside circles.',
      paper: [
        { draw: { w: 172, h: 172, circles: [[86, 143, 24], [86, 124, 43], [86, 105, 62], [86, 86, 81]], text: [[86, 148, 'red'], [86, 100, 'blue'], [86, 62, 'green'], [86, 24, 'yellow']] } },
        'P.  blue in yellow ✓',
        'Q.  red in green ✓',
        'R.  red in yellow ✓',
        { ans: '(d) P, Q and R' },
      ],
      steps: ['Red is inside blue, blue inside green, green inside yellow.', 'P: blue inside yellow. Yes.', 'Q: red inside green. Yes.', 'R: red inside yellow. Yes.', 'All three.'],
      check: 'An “all” chain always links from start to end.',
    },
    {
      id: 'csat-2020-A-033', answer: 'c', level: 'Easy', tool: 'circles',
      notice: 'Both statements are about cats. They say nothing about dogs that aren’t cats.',
      paper: [
        { venn: { names: ['Dogs', 'Black'], n: ['?', 'cats', ''] } },
        '? = dogs that are not cats',
        ['they may be black, or not', 'nothing is said'],
        'I.  all dogs black ✗',
        'II.  some dogs not black ✗',
        { ans: '(c) neither' },
      ],
      steps: ['Cats are inside dogs, and cats are inside black things.', 'The other dogs (not cats) could be any colour.', 'I (all dogs black): not forced.', 'II (some dogs not black): not forced either; they could all be black.', 'Neither follows.'],
      check: 'Draw a picture where all dogs are black (breaks II) and one where some aren’t (breaks I).',
    },
    {
      id: 'csat-2024-A-058', answer: 'd', level: 'Easy', tool: 'given',
      notice: 'A real fact about milk. Use only what the statement says: “largest producer”.',
      paper: [
        'given: makes the most milk',
        ['I.  sells the most abroad?', 'not said ✗'],
        ['II.  buys none from abroad?', 'not said ✗'],
        { ans: '(d) neither' },
      ],
      steps: ['I: largest exporter. Producing a lot doesn’t mean exporting a lot (India drinks most of its milk). Doesn’t follow.', 'II: doesn’t import milk. The statement says nothing about imports. Doesn’t follow.', 'Neither.'],
      check: 'Conclusions that sound likely still fail if the statement doesn’t force them.',
    },
    {
      id: 'csat-2022-A-039', answer: 'c', level: 'Medium', tool: 'circles',
      notice: 'One “some” followed by two “all”s. Carry the “some” forward through the “all”s.',
      paper: [
        { draw: { w: 222, h: 128, circles: [[66, 98, 24], [66, 79, 43], [66, 60, 62], [116, 98, 34]], text: [[58, 103, 'teachers'], [66, 54, 'engineers'], [66, 18, 'scientists'], [180, 94, 'doctors']] } },
        'some doctors are in teachers → in all the bigger circles',
        'I.  ✓   II.  ✗   III.  ✓',
        { ans: '(c) I and III' },
      ],
      steps: ['Some doctors are teachers. Those teachers are engineers, and engineers are scientists.', 'So some doctors are engineers (III) and some doctors are scientists (I).', 'II (all engineers are doctors): nothing says that. Doesn’t follow.', 'I and III.'],
      check: '“Some scientists are doctors” is the same as “some doctors are scientists”.',
    },
    {
      id: 'csat-2021-A-010', answer: 'd', level: 'Medium', tool: 'circles',
      notice: '“Some computers are watches” is a “some” after the “all”. “Some” chains don’t join.',
      paper: [
        { draw: { w: 236, h: 142, circles: [[126, 66, 60], [106, 80, 26], [66, 86, 28], [196, 66, 28]], text: [[130, 28, 'computers'], [110, 85, 'mobiles'], [50, 134, 'radios'], [204, 116, 'watches']] } },
        'this picture fits every statement',
        'I.  radios and watches needn’t meet ✗',
        'II.  mobiles and watches needn’t meet ✗',
        { ans: '(d) neither' },
      ],
      steps: ['Some radios are mobiles, all mobiles are computers: some radios are computers.', 'Some computers are watches. But those computers might not be radios or mobiles.', 'I (some radios are watches): not certain.', 'II (some mobiles are watches): not certain.', 'Neither.'],
      check: 'The word “certainly” in the conclusions is a hint: the question tests what is forced.',
    },
    {
      id: 'csat-2021-A-015', answer: 'c', level: 'Medium', tool: 'circles',
      notice: 'One certain conclusion and one “may not” conclusion. “May” only needs to be possible.',
      paper: [
        { draw: { w: 246, h: 122, circles: [[44, 66, 32], [98, 66, 34], [146, 70, 24], [170, 64, 52]], text: [[34, 71, 'cats'], [92, 22, 'almirahs'], [150, 75, 'chairs'], [186, 34, 'tables']] } },
        'I.  some almirahs → chairs → tables ✓',
        'II.  “may not be”: some cats can be outside chairs ✓',
        { ans: '(c) both' },
      ],
      steps: ['Some almirahs are chairs, all chairs are tables: those almirahs are tables. I follows.', 'II: “some cats may not be chairs”. Nothing forces all cats to be chairs, so it is possible that some aren’t. II follows.', 'Both.'],
      check: '“May” conclusions follow when they are possible, not certain.',
    },
    {
      id: 'csat-2025-A-019', answer: 'd', level: 'Medium', tool: 'chains',
      notice: 'Two inequality chains. Read the signs between the two letters asked about.',
      paper: [
        ['I.  B > C < D > E', 'turns round at C ✗'],
        'II.  S = T ≤ U = V → S ≤ V',
        'S can equal V, so not “always less” ✗',
        { ans: '(d) neither' },
      ],
      steps: ['I: between B and E: B > C < D > E. The sign flips at C, so B and E can’t be compared. Not always true.', 'II: between S and V: S = T ≤ U = V. So S ≤ V, but S could equal V. “Always less” is not true.', 'Neither.'],
      check: '≤ allows equal. “Always less than” needs a strict sign somewhere in between.',
    },
    {
      id: 'csat-2021-A-046', answer: 'b', level: 'Medium', tool: 'overlap',
      notice: 'Several fractions of the same village. Look for two that must overlap.',
      paper: [
        'literate {1/3}, under 25 {4/5}',
        ['{1/3} + {4/5} = {17/15}', 'more than 1'],
        ['{17/15} − 1 = {2/15}', 'must be both'],
        'so some under 25 are literate ✓',
        { ans: '(b) certain' },
      ],
      steps: ['Literate 1/3, under 25 is 4/5.', '1/3 + 4/5 = 17/15, more than 1. So they must overlap by at least 2/15.', 'So some villagers under 25 are literate: certain. (b).', 'The others need information we don’t have.'],
      check: 'Houses (1/2) and under 25 (4/5) also overlap, so (d) “no villager under 25 has a house” is actually false.',
    },
    {
      id: 'csat-2023-A-078', answer: 'a', level: 'Hard', tool: 'ifthen',
      notice: 'Two if-then rules. Use “if not B then not A” and avoid the reverse.',
      paper: [
        'I.  P → Q and S',
        'II.  R and S → not T',
        'T true → R ✗ or S ✗',
        ['S ✗ → P ✗', 'rule I turned round'],
        'so R ✗ or P ✗ → 1 ✓',
        'Q → P?  goes backwards → 2 ✗',
        { ans: '(a) 1 only' },
      ],
      steps: ['Rule II: if R and S are both true, T is false. So if T is true, R and S are not both true: R is false or S is false.', 'If S is false, rule I (P → S) says P is false.', 'So if T is true, R is false or P is false. Conclusion 1 follows.', 'Conclusion 2 (Q true → P true) is the reverse of rule I. Doesn’t follow.', '1 only.'],
      check: 'Q being true tells you nothing about P. That is the reverse trap.',
    },
    {
      id: 'csat-2024-A-074', answer: 'c', level: 'Hard', tool: 'either',
      notice: '“Either a Director or a Producer”: if one is false, the other must be true.',
      paper: [
        ['Director  or  Producer', 'one must be true'],
        'S: ~~Producer~~ → Director = P ✓',
        'R: ~~Director~~ → Producer = Q ✓',
        { ans: '(c) both SP and RQ' },
      ],
      steps: ['SP: “not a Producer” → “a Director”. Forced by the main statement. Valid.', 'RQ: “not a Director” → “a Producer”. Also forced. Valid.', 'Both pairs work.'],
      check: 'The reverse (P → S, “Director, so not Producer”) wouldn’t work unless the main statement said “but not both”.',
    },
  ],

  traps: [
    ['Using real-world knowledge', 'Judge only from the statements, even if they sound odd.'],
    ['Joining two “some”s', '“Some A are B” and “some B are C” say nothing about A and C.'],
    ['Reversing if-then', '“If A then B” does not give “if B then A”.'],
    ['Treating ≤ as <', '≤ allows equal, so “always less than” fails.'],
    ['Mixing “certainly” and “may”', '“Certainly” needs it forced. “May” only needs it possible.'],
  ],
  speed: 'Most of these take 45 to 60 seconds with a quick circle sketch. Don’t argue from common sense; draw.',
}
