// Lesson: equations and simplification. Format: see ./index.js.

export default {
  title: 'Equations and simplification',
  intro: 'These are word problems: coins, marks, vessels, people sharing money. The skill is turning the story into one or two simple equations. Often you don’t even need algebra: assuming “all of one kind”, working backwards or trying the options is faster.',

  basics: [
    {
      h: 'Turning words into an equation',
      text: [
        'Give the unknown a letter, then write each sentence as maths.',
        '“A number plus 7 is 20”: x + 7 = 20, so x = 13.',
        '“Three times a number is 5 more than twice it”: 3x = 2x + 5, so x = 5.',
        'Useful word-to-symbol pairs: “is” → =, “more than” → +, “less than” → −, “times” or “of” → ×, “twice” → 2 ×, “half” → ÷ 2.',
      ],
      check: { q: 'Write “5 less than twice a number is 11”, and solve.', a: '2x − 5 = 11, so 2x = 16 and x = 8.' },
    },
    {
      h: 'Two unknowns: subtract one equation from the other',
      text: [
        'Two pens and one pencil cost ₹25. One pen and one pencil cost ₹15.',
        'Write: 2p + c = 25 and p + c = 15.',
        'Subtract the second from the first: (2p + c) − (p + c) = 25 − 15, so p = 10. Then c = 15 − 10 = 5.',
        'The trick is to line up the equations so that one letter cancels.',
      ],
      check: { q: 'x + y = 20 and x − y = 4. Find x and y.', a: 'Add them: 2x = 24, x = 12. Then y = 8.' },
    },
    {
      h: 'Order of operations (BODMAS)',
      text: [
        'Brackets first, then Division and Multiplication (left to right), then Addition and Subtraction (left to right).',
        'Example: 10 − 5 × 1 ÷ 5. First 5 × 1 = 5, then 5 ÷ 5 = 1, then 10 − 1 = 9.',
        'Doing it left to right without the rule gives (10 − 5) × 1 ÷ 5 = 1, which is wrong.',
      ],
      check: { q: 'Work out 8 + 6 ÷ 3 × 2.', a: '6 ÷ 3 = 2, then 2 × 2 = 4, then 8 + 4 = 12.' },
    },
    {
      h: 'Overlapping groups (Venn diagrams)',
      text: [
        'Out of 40 students, 25 like tea, 20 like coffee and 10 like both.',
        'If you add 25 + 20 = 45, the 10 who like both are counted twice. So the number who like at least one = 25 + 20 − 10 = 35.',
        'Those who like neither = 40 − 35 = 5.',
        'Drawing two overlapping circles and filling the middle first makes these easy.',
      ],
      check: { q: '100 people: 60 read Hindi papers, 50 read English papers, 20 read both. How many read neither?', a: 'At least one: 60 + 50 − 20 = 90. Neither: 100 − 90 = 10.' },
    },
  ],

  spot: {
    routine: [
      'Read the last line: what exactly is asked? Sometimes it is a total, not a single value.',
      'If there are two kinds of things (₹1 and ₹2 coins, right and wrong answers), try the “assume all one kind” trick.',
      'If the story moves forward step by step and gives the end, work backwards.',
      'Look at the options. If they are concrete numbers, plugging them in may be quickest.',
    ],
    cues: [
      ['Two kinds of items with a total count and a total value (coins, marks, wheels)', 'Assume all one kind', 'assume'],
      ['Two facts about the same unknowns (3 pens + 5 pencils = 2 pens + 7 pencils)', 'Line up and subtract', 'subtract'],
      ['“gives half and 2 more”, the final amount is given', 'Work backwards', 'backwards'],
      ['Symbols standing for +, −, ×, ÷; “insert the signs”', 'BODMAS', 'bodmas'],
      ['“failed in English … failed in both”', 'Venn diagram', 'venn'],
      ['A frog climbing out, a snail on a wall', 'Watch the last step', 'last-step'],
      ['Concrete number options', 'Try the options', 'options'],
    ],
  },

  tools: [
    {
      id: 'assume', name: 'Assume all one kind',
      when: 'Two kinds of item, total count and total value given.',
      steps: ['Pretend all items are the cheaper (or simpler) kind and work out the total.', 'Compare with the real total: the gap is the extra.', 'Each swap to the other kind adds a fixed amount. Gap ÷ that amount = how many of the other kind.'],
      eg: '20 coins of ₹2 and ₹5 make ₹64. All ₹2: ₹40. Gap: 24. Each ₹5 adds 3. 24 ÷ 3 = 8 five-rupee coins, 12 two-rupee coins.',
    },
    {
      id: 'subtract', name: 'Line up and subtract',
      when: 'Two equations with the same unknowns.',
      steps: ['Write both equations one under the other.', 'Subtract (or add) to cancel one letter.', 'Solve for the other, then put it back to find the first.'],
      eg: 'Full can = 30 kg, half-full can = 18 kg. Subtract: half the water = 12 kg, so water = 24 kg and the empty can = 6 kg.',
    },
    {
      id: 'backwards', name: 'Work backwards',
      when: 'A series of steps and the final result is known.',
      steps: ['Start from the end.', 'Undo each step in reverse order: + becomes −, × becomes ÷, “gives half and 2 more” becomes (amount − 2) × 2.', 'Keep going until you reach the start.'],
      eg: 'I doubled a number and added 3 to get 17. Backwards: 17 − 3 = 14, 14 ÷ 2 = 7.',
    },
    {
      id: 'bodmas', name: 'BODMAS',
      when: 'Calculations with mixed signs, or replacing symbols.',
      steps: ['Rewrite symbols as real signs first.', 'Then: brackets, ÷ and ×, + and −.', 'If you must choose signs, test each option in order.'],
      eg: '12 ÷ 4 + 2 × 3 = 3 + 6 = 9.',
    },
    {
      id: 'venn', name: 'Venn diagram',
      when: 'Groups that overlap (both, only, neither).',
      steps: ['Draw two (or three) circles.', 'Fill the overlap (“both”) first.', 'Then “only A” = A − both, “only B” = B − both.', 'At least one = A + B − both. Neither = total − at least one.'],
      eg: '30 play cricket, 20 football, 8 both: only cricket 22, only football 12, at least one 42.',
    },
    {
      id: 'last-step', name: 'Watch the last step',
      when: 'Climbing up and sliding back.',
      steps: ['Net progress per round = climb − slide.', 'On the final jump there is no slide.', 'So find when one more climb gets you out: rounds before that × net progress + one climb ≥ height.'],
      eg: 'Wall 10 m, climbs 3 m, slips 2 m. After 7 days he is at 7 m; on day 8 he climbs 3 m to 10 m. Answer 8 days, not 10.',
    },
    {
      id: 'options', name: 'Try the options',
      when: 'Concrete numbers in the options and a story that is easy to check.',
      steps: ['Pick an option.', 'Check every condition in the story.', 'Only one option will pass all of them.'],
      eg: '“If one bee sits on each flower, one bee is left; if two sit on each, one flower is empty.” Try 3 flowers and 4 bees: 4 − 3 = 1 left ✓; two per flower fills 2 flowers, 1 empty ✓.',
    },
  ],

  ladder: [
    {
      id: 'csat-2020-A-079', answer: 'a', level: 'Easy', tool: 'subtract',
      notice: 'Two weights of the same vessel: full and one-third full. Subtract to remove the vessel.',
      steps: ['Full: vessel + all water = 40.', 'One-third full: vessel + 1/3 water = 20.', 'Subtract: 2/3 of the water = 20, so all the water = 30.', 'Vessel = 40 − 30 = 10 kg.'],
      check: 'One-third full: 10 + 10 = 20 ✓.',
    },
    {
      id: 'csat-2011-A-039', answer: 'd', level: 'Easy', tool: 'assume',
      notice: 'Two kinds of coins, a total count (50) and a total value (₹75). Assume all ₹1.',
      steps: ['If all 50 coins were ₹1: ₹50.', 'Real total is ₹75, so ₹25 is missing.', 'Swapping a ₹1 coin for a ₹2 coin adds ₹1. So 25 coins are ₹2.', '₹1 coins: 50 − 25 = 25. So 25 and 25.'],
      check: '25 × 1 + 25 × 2 = 75 ✓.',
    },
    {
      id: 'csat-2021-A-053', answer: 'c', level: 'Easy', tool: 'subtract',
      notice: 'Both spent the same amount: write the two baskets as equal and cancel.',
      steps: ['3 pens + 5 pencils = 2 pens + 7 pencils.', 'Take 2 pens and 5 pencils off both sides: 1 pen = 2 pencils.', 'So a pen costs twice a pencil.'],
      check: 'Like a balance: remove the same things from both sides and it stays balanced.',
    },
    {
      id: 'csat-2019-A-074', answer: 'd', level: 'Easy', tool: 'bodmas',
      notice: 'Symbols for signs. Replace them, then use BODMAS.',
      steps: ['10 # 5 @ 1 $ 5 = 10 − 5 × 1 ÷ 5.', 'Multiply and divide first: 5 × 1 ÷ 5 = 1.', 'Then 10 − 1 = 9.'],
      check: 'Going left to right gives 1, which is option (b). That is the trap.',
    },
    {
      id: 'csat-2021-A-058', answer: 'a', level: 'Medium', tool: 'assume',
      notice: 'Right answers and wrong answers: two kinds, total 90, total marks 387. Assume all right.',
      steps: ['All 90 right: 90 × 5 = 450 marks.', 'Real score: 387. Lost: 450 − 387 = 63.', 'Each wrong answer loses its 5 marks and also costs 2: a loss of 7.', 'Wrong answers: 63 ÷ 7 = 9.'],
      check: '81 right × 5 = 405, minus 9 × 2 = 18, gives 387 ✓.',
    },
    {
      id: 'csat-2015-A-038', answer: 'c', level: 'Medium', tool: 'subtract',
      notice: 'Wheels of cars and bikes, and “twice the number of vehicles”: write it and cancel.',
      steps: ['Cars c, bikes b. Wheels: 4c + 2b.', 'Twice the vehicles plus 100: 2(c + b) + 100 = 2c + 2b + 100.', '4c + 2b = 2c + 2b + 100, so 2c = 100 and c = 50.'],
      check: 'Every vehicle has at least 2 wheels; the extra 100 wheels come only from cars, 2 extra each: 50 cars.',
    },
    {
      id: 'csat-2016-A-014', answer: 'c', level: 'Medium', tool: 'options',
      notice: 'Small numbers in the options. Test them against both conditions.',
      steps: ['Try 3 flowers and 4 bees.', 'One bee per flower: 3 bees sit, 1 left over ✓.', 'Two bees per flower: 4 bees fill 2 flowers, 1 flower empty ✓.', 'Answer: 3 and 4.'],
      check: 'Algebra: bees = flowers + 1 and bees = 2 × (flowers − 1). So f + 1 = 2f − 2, f = 3, bees = 4.',
    },
    {
      id: 'csat-2020-A-080', answer: 'b', level: 'Medium', tool: 'last-step',
      notice: 'A frog jumps up and slides back. The last jump has no slide.',
      steps: ['Each jump-and-slide gains 30 − 15 = 15 cm.', 'The well is 450 cm. The final jump adds 30 cm, so the frog must start it at 420 cm or higher.', '420 ÷ 15 = 28 jumps to reach 420 cm.', 'The 29th jump takes it to 450 cm and out.'],
      check: 'Dividing 450 by 15 gives 30, the trap. It ignores the last jump.',
    },
    {
      id: 'csat-2022-A-028', answer: 'd', level: 'Medium', tool: 'backwards',
      notice: 'Coins passed on step by step, and the end is known (D has 10). Work backwards.',
      steps: ['D has 10 = half of C’s coins + 2. So half of C = 8, and C had 16.', 'C got 16 = half of B’s coins + 2. Half of B = 14, B had 28.', 'B got 28 = half of A’s coins + 2. Half of A = 26, A had 52.'],
      check: 'Forward: A gives 26 + 2 = 28 to B; B gives 14 + 2 = 16 to C; C gives 8 + 2 = 10 to D ✓.',
    },
    {
      id: 'csat-2015-A-036', answer: 'a', level: 'Medium', tool: 'venn',
      notice: 'Failed in English, failed in Maths, failed in both: a Venn diagram.',
      steps: ['Failed in at least one = 62 + 52 − 24 = 90.', 'Passed in both = 130 − 90 = 40.'],
      check: 'Adding 62 + 52 = 114 counts the 24 twice. Always subtract “both” once.',
    },
    {
      id: 'csat-2021-A-055', answer: 'b', level: 'Hard', tool: 'subtract',
      notice: 'Two “if” statements about X, Y and Z. Write each as an equation.',
      steps: ['“If Z gives X ₹40, all three are equal”: X + 40 = Y = Z − 40. So Y = Z − 40.', '“If Y gives X ₹40, Y has half of Z”: Y − 40 = Z ÷ 2.', 'Put Y = Z − 40 in: Z − 80 = Z ÷ 2, so Z ÷ 2 = 80 and Z = 160.', 'Y = 120, X = 80. Total: 360.'],
      check: 'If Z gives 40: X = 120, Y = 120, Z = 120 ✓.',
    },
    {
      id: 'csat-2024-A-006', answer: 'd', level: 'Hard', tool: 'bodmas',
      notice: 'Choose signs to make the value as small as possible, but not negative. First ask: can it be 0?',
      steps: ['Try to make 0, using each sign at most twice.', '5 − 4 − 3 + 2 × 1: multiply first, 2 × 1 = 2.', '5 − 4 − 3 + 2 = 0. ✓', 'Signs used: − twice, + once, × once. All allowed. So the smallest is 0.'],
      check: 'Check 0 first whenever the question asks for the smallest non-negative value.',
    },
  ],

  traps: [
    ['Answering the wrong thing', 'The question may ask for the total, or the other item. Read the last line again before marking.'],
    ['Left-to-right instead of BODMAS', '× and ÷ come before + and −.'],
    ['Counting “both” twice', 'In Venn questions, at least one = A + B − both.'],
    ['Forgetting the last jump', 'In climb-and-slide questions, the final climb has no slide.'],
    ['Solving fully when options can be tested', 'With four concrete options, checking them is often faster than algebra.'],
  ],
  speed: 'Aim for 60 to 90 seconds. Writing the two equations should take 20 seconds; if it takes longer, try the options.',
}
