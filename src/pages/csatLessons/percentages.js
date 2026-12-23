// Lesson: percentages, profit and interest. Format: see ./index.js.

export default {
  title: 'Percentages, profit and interest',
  intro: 'Percent means “out of 100”. Almost every percentage question becomes easy once you turn each change into a multiplier (a 20% rise means × 1.2) and keep asking “percent of what?”. This lesson builds that habit from zero.',

  basics: [
    {
      h: 'What a percentage is',
      text: [
        '25% means 25 out of 100, which is 25/100 = 1/4. So 25% of 80 = 80 × 1/4 = 20.',
        'Learn these by heart; they save a lot of time:',
      ],
      table: [
        ['10%', '1/10'],
        ['12.5%', '1/8'],
        ['20%', '1/5'],
        ['25%', '1/4'],
        ['33⅓%', '1/3'],
        ['50%', '1/2'],
        ['60%', '3/5'],
        ['75%', '3/4'],
      ],
      check: { q: 'What is 12.5% of 640?', a: '12.5% = 1/8, so 640 ÷ 8 = 80.' },
    },
    {
      h: 'Finding the whole from a part',
      text: [
        'If 12 is 80% of something, the whole is 12 ÷ 0.8 = 15.',
        'Think of it as: 80% → 12, so 1% → 12 ÷ 80 = 0.15, and 100% → 15.',
        'This one idea solves questions like “she had finished only 80% of the race at 12 km”.',
      ],
      check: { q: '30 marks is 40% of the total. What is the total?', a: '30 ÷ 0.4 = 75.' },
    },
    {
      h: 'Changes as multipliers',
      text: [
        'A 20% increase: new = old × 1.2. A 20% decrease: new = old × 0.8.',
        'Two changes one after another: multiply the multipliers. Up 20% then down 20%: 1.2 × 0.8 = 0.96, so a 4% fall overall, not 0%.',
        'Down 20% then up 25%: 0.8 × 1.25 = 1. Back to the start.',
        'Shortcut for two changes a% and b%: net change = a + b + (a × b ÷ 100). Up 10% and up 20%: 10 + 20 + 2 = 32%.',
      ],
      check: { q: 'A price goes up 10% and then up 10% again. Total rise?', a: '1.1 × 1.1 = 1.21, so 21%. (Shortcut: 10 + 10 + 1 = 21.)' },
    },
    {
      h: '“Percent of what?” The base matters',
      text: [
        'A earns ₹80 and B earns ₹100. B earns 20% more than A? No: 20 more than 80 is 25% more (20 ÷ 80). A earns 20% less than B (20 ÷ 100).',
        'The percentage is always worked out on the thing you compare against (after “than”).',
      ],
      check: { q: 'A is 25% more than B. By what percent is B less than A?', a: 'Take B = 100, A = 125. B is 25 less than 125: 25 ÷ 125 = 20%.' },
    },
    {
      h: 'Profit, loss and discount',
      text: [
        'Profit and loss are percentages of the cost price (CP). Sold at ₹120 after buying at ₹100: profit 20%.',
        'Selling price = CP × (1 + profit%). A 20% loss: SP = CP × 0.8.',
        'Discount is a percentage of the marked price (MP): MP ₹500, 10% discount, SP = ₹450.',
        'Compound interest is just repeated percentage increase: ₹1,000 at 10% for 2 years = 1,000 × 1.1 × 1.1 = ₹1,210.',
      ],
      check: { q: 'A phone sold for ₹9,000 at a 10% loss. What was the cost?', a: 'SP = CP × 0.9, so CP = 9,000 ÷ 0.9 = ₹10,000.' },
    },
  ],

  spot: {
    routine: [
      'Find the base: “percent of what?”. Underline the word after “than” or “of”.',
      'If no actual number is given, start with 100. It makes every percentage a plain number.',
      'Turn each rise or fall into a multiplier and multiply them in order.',
      'For “price up, how much less can I buy?”, remember: spending fixed means quantity changes the other way.',
    ],
    cues: [
      ['“is 80% of”, “only 75% of the amount”', 'Part to whole', 'whole'],
      ['“increased by … then decreased by …”', 'Multiply the multipliers', 'multiply'],
      ['“X is 20% less than Y, which is 20% less than Z”', 'Start with 100', 'hundred'],
      ['“profit”, “loss”, “discount”, “marked price”', 'Profit is on cost; discount is on marked price', 'profit'],
      ['“price rises 25%, buys 6 kg less for the same money”', 'Price up, quantity down', 'price-qty'],
      ['“passed in English … failed in both”', 'Venn diagram in percent', 'venn'],
    ],
  },

  tools: [
    {
      id: 'whole', name: 'Part to whole',
      when: 'A part and its percentage are given; find the whole.',
      steps: ['Write: part = percent × whole.', 'Whole = part ÷ percent (as a decimal).', 'Or scale: if 80% is 12, then 100% is 12 × 100 ÷ 80.'],
      eg: '₹9,000 is 75% of the price. Price = 9,000 ÷ 0.75 = ₹12,000.',
    },
    {
      id: 'multiply', name: 'Multiply the multipliers',
      when: 'Several changes, one after another.',
      steps: ['Write each change as a multiplier: +25% → 1.25, −20% → 0.8, +10% → 1.1.', 'Multiply them all.', 'Above 1: a rise (1.1 → 10% rise). Below 1: a fall (0.96 → 4% fall).', 'Order doesn’t matter: 0.9 × 0.8 = 0.8 × 0.9.'],
      eg: '+25%, −20%, +10%: 1.25 × 0.8 × 1.1 = 1.1. A 10% rise.',
    },
    {
      id: 'hundred', name: 'Start with 100',
      when: 'Percentages of percentages, with no actual amounts.',
      steps: ['Give the base thing the value 100.', 'Work out the others in plain numbers.', 'Answer the comparison, dividing by the right base.'],
      eg: 'Z = 100. X is 20% less: 80. Y is 28% less: 72. Y is 8 less than X: 8 ÷ 80 = 10% less.',
    },
    {
      id: 'profit', name: 'Profit is on cost; discount is on marked price',
      when: 'Buying and selling questions.',
      steps: ['SP = CP × (1 + profit%) or CP × (1 − loss%).', 'SP = MP × (1 − discount%).', 'If two items sell at the same price, one at +x% and one at −x%, the overall result is always a loss of x²/100 %.'],
      eg: 'Marked ₹1,000, 20% discount, still 25% profit: SP = 800 = CP × 1.25, so CP = ₹640.',
    },
    {
      id: 'price-qty', name: 'Price up, quantity down',
      when: 'Fixed spending, and the price changes.',
      steps: ['Price × quantity stays the same.', 'Price × 5/4 (a 25% rise) means quantity × 4/5 (a 20% fall).', 'Price × 6/5 (20% rise) means quantity × 5/6 (a 16⅔% fall).', 'Use the drop in quantity to find the original quantity, then the price.'],
      eg: 'Price up 25%, so you buy 20% less. If that is 4 kg less, you used to buy 20 kg.',
    },
    {
      id: 'venn', name: 'Venn diagram in percent',
      when: 'Pass/fail in two subjects, read two papers, and so on.',
      steps: ['Use the total as 100%.', 'At least one = A + B − both.', 'Only one = at least one − both.', 'Neither = 100 − at least one.'],
      eg: '60% play cricket, 30% football, 10% both: at least one = 80%, neither = 20%.',
    },
  ],

  ladder: [
    {
      id: 'csat-2019-A-016', answer: 'b', level: 'Easy', tool: 'whole',
      notice: '12 km is 80% of the race. Find the whole.',
      steps: ['80% → 12 km.', 'Whole race = 12 ÷ 0.8 = 15 km.'],
      check: '80% of 15 = 12 ✓.',
    },
    {
      id: 'csat-2020-A-040', answer: 'd', level: 'Easy', tool: 'profit',
      notice: 'Sold at a 20% loss: selling price = 80% of cost.',
      steps: ['3,00,000 = CP × 0.8.', 'CP = 3,00,000 ÷ 0.8 = 3,75,000.'],
      check: 'The trap is ₹3,60,000 (adding 20% of 3,00,000). The loss is a percentage of the cost, not of the selling price.',
    },
    {
      id: 'csat-2021-A-078', answer: 'a', level: 'Easy', tool: 'multiply',
      notice: 'Two changes, one after the other: multiply the multipliers.',
      steps: ['−20% → × 0.8. +25% → × 1.25.', '0.8 × 1.25 = 1.', 'No change.'],
      check: 'With numbers: ₹100 → ₹80 → ₹100 ✓.',
    },
    {
      id: 'csat-2024-A-026', answer: 'b', level: 'Medium', tool: 'hundred',
      notice: 'A chain of “less than”s with no amounts. Start with 100.',
      steps: ['R = 100.', 'Q is 20% lower: 80. P is 20% lower than Q: 64.', 'R is 36 more than P.', 'As a percentage of P: 36 ÷ 64 = 0.5625 = 56.25%.'],
      check: 'Divide by P (the base, after “than”). Dividing by 100 gives 36%, the trap.',
    },
    {
      id: 'csat-2014-A-023', answer: 'c', level: 'Medium', tool: 'profit',
      notice: 'Same selling price, +10% on one and −10% on the other: the known rule says a loss of 10²/100 = 1%.',
      steps: ['Say each goat sells for ₹99.', 'Profit 10%: cost = 99 ÷ 1.1 = ₹90.', 'Loss 10%: cost = 99 ÷ 0.9 = ₹110.', 'Cost 200, sold for 198: a loss of 2 on 200 = 1%.'],
      check: 'It is never “no profit, no loss”: the loss is on a bigger cost than the profit.',
    },
    {
      id: 'csat-2022-A-020', answer: 'b', level: 'Medium', tool: 'multiply',
      notice: 'Three changes in a row: multiply.',
      steps: ['+25% → 1.25. −20% → 0.8. +10% → 1.1.', '1.25 × 0.8 = 1, then × 1.1 = 1.1.', 'A 10% increase.'],
      check: 'Adding 25 − 20 + 10 = 15% is the trap.',
    },
    {
      id: 'csat-2020-A-070', answer: 'b', level: 'Medium', tool: 'price-qty',
      notice: 'Fixed spending (₹1,200), price up 25%: quantity goes down by 1/5.',
      steps: ['Price × 5/4 means quantity × 4/5, a fall of 1/5.', 'That fall is 6 kg, so the old quantity was 6 × 5 = 30 kg.', 'Old price = 1,200 ÷ 30 = ₹40 per kg.'],
      check: 'New price ₹50: 1,200 ÷ 50 = 24 kg, which is 6 kg less ✓.',
    },
    {
      id: 'csat-2018-A-041', answer: 'c', level: 'Medium', tool: 'whole',
      notice: 'He got 30 and missed passing by 30, so the pass mark is 60. That is 40% of the total.',
      steps: ['Pass mark = 30 + 30 = 60.', '60 is 40% of the maximum.', 'Maximum = 60 ÷ 0.4 = 150.'],
      check: '40% of 150 = 60 ✓.',
    },
    {
      id: 'csat-2024-A-028', answer: 'b', level: 'Medium', tool: 'venn',
      notice: 'Passed English, passed Hindi, failed both: turn passes into fails and use a Venn diagram.',
      steps: ['Failed English: 20%. Failed Hindi: 30%. Failed both: 15%.', 'Failed at least one: 20 + 30 − 15 = 35%.', 'Failed only one: 35 − 15 = 20%.'],
      check: 'Only English failed: 20 − 15 = 5. Only Hindi failed: 30 − 15 = 15. Total 20 ✓.',
    },
    {
      id: 'csat-2024-A-047', answer: 'd', level: 'Hard', tool: 'hundred',
      notice: 'Three prices linked by percentages. Start from the bottom of the chain (Q).',
      steps: ['Let Q = 100.', 'R is 20% more than Q: 120. P is 25% more than R: 150.', 'Total: 100 + 120 + 150 = 370, which stands for ₹3,330.', 'So 1 unit = ₹9, and P = 150 × 9 = ₹1,350.'],
      check: 'Q = 900, R = 1,080, P = 1,350. Sum 3,330 ✓.',
    },
    {
      id: 'csat-2024-A-027', answer: 'd', level: 'Hard', tool: 'hundred',
      notice: 'Right answer 4x, wrong answer x/4. The change is measured against the right answer.',
      steps: ['Take x = 4. Right: 16. Wrong: 1.', 'Change: 16 − 1 = 15.', 'As a percentage of the right answer: 15 ÷ 16 = 93.75%.'],
      check: 'Choosing x = 4 avoids fractions. Any number gives the same percentage.',
    },
    {
      id: 'csat-2020-A-055', answer: 'c', level: 'Hard', tool: 'hundred',
      notice: 'Each married man has exactly one married wife, so married men = married women.',
      steps: ['40% of men = 30% of women. So 0.4 M = 0.3 W, and M : W = 3 : 4.', 'Take 300 men and 400 women.', 'Married: 40% of 300 = 120 men, and 30% of 400 = 120 women. 240 people.', 'Out of 700 adults: 240 ÷ 700 = 34 2/7 %.'],
      check: 'Averaging 40% and 30% to get 35% is the trap: there are more women than men.',
    },
  ],

  traps: [
    ['Wrong base', 'Always divide by the thing after “than”. 36 more than 64 is 56.25% more, not 36%.'],
    ['Adding successive changes', 'Up 20% then down 20% is not 0%. Multiply: 1.2 × 0.8 = 0.96.'],
    ['Profit on selling price', 'Profit and loss are percentages of the cost price.'],
    ['Same %, same price, “no loss”', 'Equal profit and loss percentages at the same selling price always give a small loss.'],
    ['Averaging percentages of different groups', 'Weight them by group size, or use real numbers like 300 and 400.'],
  ],
  speed: 'Most percentage questions take 45 to 75 seconds with the fraction table and “start with 100”. Avoid long decimals; use fractions.',
}
