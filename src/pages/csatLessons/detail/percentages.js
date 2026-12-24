// Fuller explanations for the percentages lesson. Format: see ../index.js.

export default {
  tools: {
    whole: {
      why: 'A percentage and its amount always move together. If 75% is ₹9,000, then a third of that percentage (25%) is a third of the money (₹3,000). So you can walk from the percentage you know to 100% in easy steps.',
      steps: [
        'Write it as an arrow, 75% → 9000. The arrow means “stands for”.',
        '9000 ÷ 0.75 works, but dividing by a decimal is slow in the exam. The next step is easier.',
        'Go down to a small percentage that fits into 100 (25%, 20% or 10%), then multiply up to 100%.',
      ],
      words: [
        'Write what the question tells you.',
        [
          ['9000 ÷ 3 = 3000', '75 ÷ 3 = 25, so do the same to the money. 25% is ₹3,000.'],
          ['3000 × 4 = 12000', '25 × 4 = 100, so four of these make the full price.'],
          ['75% of 12000 = 9000', 'Check by going back. It matches.'],
        ],
        '',
      ],
      more: {
        q: 'A tank has 210 litres and is 35% full. How much can it hold?',
        paper: [
          ['35% → 210', '210 litres is the part, not the whole.'],
          [
            '5% → 30',
            [
              ['210 ÷ 7 = 30', '35 ÷ 7 = 5, and 5 fits into 100 neatly.'],
              ['30 × 20 = 600', 'There are twenty 5s in 100.'],
            ],
          ],
          ['100% → 600', '× 20'],
          {
            ans: '600 litres',
          },
        ],
      },
      slip: 'Taking the percentage of the number you are given. 75% of 9000 is 6750, but 9000 is already the 75%. Ask: is my number the part or the whole?',
      try: {
        q: '45 students are 60% of a class. How many students are in the class?',
        paper: [
          ['60% → 45', 'Write what the question tells you.'],
          ['20% → 15', 'Divide both sides by 3 to reach 20%, an easy step.'],
          ['100% → 75', 'The class is 100%, which is five 20%s.'],
          {
            ans: '75',
          },
        ],
        a: '60% → 45, 20% → 15, 100% → 75.',
      },
    },
    multiply: {
      why: 'Each change acts on the new price, not on the old one. After a 25% rise, ₹100 becomes ₹125. A 20% fall now takes 20% of ₹125, which is ₹25, not ₹20. Multiplying handles this for you. Adding and subtracting percentages doesn’t.',
      steps: [
        'Start from 1 (the full amount). Add for a rise and take away for a fall: 1 + 0.25 = 1.25, and 1 − 0.20 = 0.8.',
        'Look for pairs that make round numbers: 1.25 × 0.8 = 1. Fractions help too: 5/4 × 4/5 = 1.',
        'Compare the answer with 1. The part above or below 1 is the change: 1.32 is a 32% rise, 0.9 is a 10% fall.',
        'So you can pick the easiest order. If a question asks which discount comes first, it makes no difference to the final price.',
      ],
      words: [
        '+25% is × 1.25, −20% is × 0.8, +10% is × 1.1. The first two cancel exactly (1.25 × 0.8 = 1), so 1.1 is left.',
      ],
      more: {
        q: 'A shop gives 20% off, then another 10% off the reduced price. What single discount is that?',
        paper: [
          ['0.8 × 0.9 = 0.72', 'After 20% off you pay 80%. After the second discount you pay 90% of that.'],
          [
            '1 − 0.72 = 0.28',
            'You pay 72%, so you save 28%. It is less than 30% because the second 10% is taken on a smaller price.',
          ],
          {
            ans: '28%',
          },
        ],
      },
      slip: 'Adding the percentages: 25 − 20 + 10 = 15. UPSC nearly always puts this wrong number in the options.',
      try: {
        q: 'A number goes up 50% and then down 50%. What is the net change?',
        paper: [
          ['1.5 × 0.5 = 0.75', 'Up 50% is × 1.5 and down 50% is × 0.5. 0.75 means only 75% is left.'],
          {
            ans: '25% fall',
          },
        ],
        a: '1.5 × 0.5 = 0.75, a 25% fall.',
      },
    },
    hundred: {
      why: 'When a question gives only percentages, the actual amounts don’t matter: the answer is the same for ₹100 or ₹1 lakh. So choose the number that makes percentages easiest. On 100, 20% is simply 20.',
      steps: [
        'Which one should be 100? The one the others are compared with: usually the last name in the chain, or the word after “than”.',
        'Go one link at a time. Each new percentage is taken on the number just before it, not on 100 again.',
        'Answer = difference ÷ the number after “than” × 100. This last step is where most marks are lost.',
      ],
      words: [
        'Start with Z = 100, because the others are compared with Z. Then X = 100 − 20 = 80 and Y = 100 − 28 = 72.',
        'We need how much less Y is than X, so subtract.',
        '“Less than X”, so divide by X. 0.1 is 10%.',
      ],
      more: {
        q: 'A’s income is 25% more than B’s. By what percent is B’s income less than A’s?',
        paper: [
          ['B = 100, A = 125', 'A is compared with B, so B is 100.'],
          ['125 − 100 = 25', 'How much more it is than the base.'],
          [
            '{25/125} = 0.2',
            'The gap is the same 25, but now it is measured against A. A bigger base gives a smaller percentage.',
          ],
          {
            ans: '20%',
          },
        ],
      },
      slip: 'Dividing by 100 at the end out of habit. Divide by the number that comes after “than”.',
      try: {
        q: 'P is 50% more than Q. By what percent is Q less than P?',
        paper: [
          ['Q = 100, P = 150', 'P is compared with Q, so take Q as 100.'],
          ['{50/150} = {1/3}', '“Less than P”, so divide the gap of 50 by P, which is 150.'],
          {
            ans: '33⅓%',
          },
        ],
        a: '50 ÷ 150 = 1/3 = 33⅓%.',
      },
    },
    profit: {
      why: 'Profit answers “how much did my money grow?”. The money you put in is the cost price, so profit is measured on cost. A discount answers “how much did the shop cut from the price tag?”, so it is measured on the marked price.',
      steps: [
        'Turn it into one multiplier: 25% profit → SP = 1.25 × CP. 20% loss → SP = 0.8 × CP. To go back from SP to CP, divide.',
        'With a price tag, work in this order: MP → take off the discount → SP → undo the profit → CP.',
        'Both items sell at the same price, so the one sold at a loss had cost more. The loss is on a bigger amount and wins every time. At 10% each it is 10 × 10 ÷ 100 = 1%.',
      ],
      words: [
        '20% off the tag, so the buyer pays 80% of ₹1,000. That is the selling price.',
        '₹800 already includes the 25% profit. So it is 125% of the cost.',
        [
          'Undo the profit by dividing. Easier: 125% → 800, so 25% → 160 and 100% → 640.',
          ['640 + 160 = 800', 'Check: 25% of 640 is 160. It matches.'],
        ],
      ],
      more: {
        q: 'A trader marks goods 40% above cost and gives a 10% discount. What is his profit?',
        paper: [
          ['CP = 100', 'No amounts are given, so let the cost be 100.'],
          ['MP = 140', '40% above cost'],
          [
            'SP = 140 × 0.9 = 126',
            [
              'The 10% discount is on the marked price of 140, so it is ₹14, not ₹10.',
              ['126 − 100 = 26', '₹26 on a cost of ₹100 is 26%.'],
            ],
          ],
          {
            ans: '26% profit',
          },
        ],
      },
      slip: 'Taking the profit away from the selling price. 25% of 800 is 200, which gives a cost of 600: wrong. The 25% belongs to the cost.',
      try: {
        q: 'A book sold for ₹330 gives 10% profit. What did it cost?',
        paper: [
          ['110% → 330', 'The cost is 100%. With 10% profit he sells at 110%.'],
          ['10% → 30', 'Divide both sides by 11 to reach 10%.'],
          ['100% → 300', 'The cost is 100%, which is ten 10%s.'],
          {
            ans: '₹300',
          },
        ],
        a: '330 ÷ 1.1 = 300.',
      },
    },
    'price-qty': {
      why: 'You have a fixed amount to spend, say ₹100. At ₹4 a kg you get 25 kg. At ₹5 a kg you get 20 kg. The price became 5/4 of the old price and the quantity became 4/5 of the old quantity. The fraction simply turns upside down.',
      steps: [
        'Check that the money spent stays the same. If it changes, this tool doesn’t apply.',
        'Write the rise as a fraction. 25% more is 125/100 = 5/4. Turn it over to get 4/5, which means 1/5 less.',
        'The same with 20%: 120/100 = 6/5, turned over 5/6, so 1/6 less.',
        'The question gives the drop in kg. If 1/5 of the old quantity is 4 kg, all five fifths are 20 kg. Then price = money ÷ quantity.',
      ],
      words: [
        'A 25% rise takes the price from 100 to 125, which is 5/4. The money is fixed, so the quantity goes the opposite way: turn it over to 4/5.',
        '4/5 is 1/5 less than the whole. The question says that this is 4 kg.',
        'One fifth is 4 kg, so five fifths, the old quantity, is 20 kg.',
      ],
      more: {
        q: 'The price of sugar falls 20%, so I get 5 kg more for ₹500. What is the new price per kg?',
        paper: [
          [
            'price × {4/5} → quantity × {5/4}',
            'A 20% fall makes the price 4/5. So the quantity becomes 5/4.',
          ],
          ['{1/4} more = 5 kg', '5/4 is 1/4 more than before. The question says that this is 5 kg.'],
          ['old: 5 × 4 = 20 kg', 'One quarter is 5 kg, so the old quantity was four quarters.'],
          ['new: 20 + 5 = 25 kg', 'Add the 5 kg extra.'],
          ['{500/25} = 20', 'The question asks for the new price, so divide by the new quantity.'],
          {
            ans: '₹20 per kg',
          },
        ],
      },
      slip: 'Saying “price up 25%, so quantity down 25%”. It is down 20%. Also check whether the old price or the new price is asked.',
      try: {
        q: 'The price of petrol rises 50%. By what fraction must I cut my use to spend the same?',
        paper: [
          [
            'price × {3/2} → use × {2/3}',
            'A 50% rise is 3/2. The money is fixed, so turn the fraction over: 2/3. That is a cut of 1/3.',
          ],
          {
            ans: 'cut {1/3}',
          },
        ],
        a: '3/2 turned over is 2/3, so cut 1/3.',
      },
    },
    venn: {
      why: 'People who play both games are in both lists. If you just add 60 and 30, you count them twice. A Venn diagram gives them a place of their own in the middle, so everyone is counted once.',
      steps: [
        'With percentages the full group is 100%, even if the question gives no number of people.',
        'Always fill the middle first. Then take it away from each circle to get the “only” parts.',
        '“Only one” means exactly one, so leave out the middle. “At least one” includes the middle.',
        'Neither is what lies outside both circles. All four parts must add up to 100.',
      ],
      words: [
        [
          ['both = 10', 'Start in the middle.'],
          ['60 − 10 = 50', 'Only cricket: take the “both” people out of the cricket circle.'],
          ['30 − 10 = 20', 'Only football.'],
        ],
        'The three parts inside the circles are everyone who plays at least one game.',
        'Everyone is 100%. Those outside the circles play neither.',
      ],
      more: {
        q: '70% of people read newspaper A, 45% read B, and everyone reads at least one. What percent read only one?',
        paper: [
          [
            'both = 70 + 45 − 100 = 15',
            'The total should be 100 but it comes to 115. The extra 15 were counted twice, so they read both.',
          ],
          {
            venn: {
              names: ['A 70', 'B 45'],
              n: ['55', '15', '30'],
            },
            why: [
              ['70 − 15 = 55', 'Only A.'],
              ['45 − 15 = 30', 'Only B.'],
            ],
          },
          ['55 + 30 = 85', '“Only one” leaves out the 15 in the middle.'],
          {
            ans: '85%',
          },
        ],
      },
      slip: 'Mixing pass and fail. If the question gives passes for some and fails for others, change them all to the same thing before you draw.',
      try: {
        q: '50% like tea, 40% like coffee and 20% like both. What percent like neither?',
        paper: [
          [
            '50 + 40 − 20 = 70',
            'Add the two groups and take away “both” once, because it was counted twice. This is everyone who likes at least one.',
          ],
          ['100 − 70 = 30', 'The rest of the 100% like neither.'],
          {
            ans: '30%',
          },
        ],
        a: '100 − (50 + 40 − 20) = 30%.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      '12.5% is half of 25%, and 25% is a quarter. So it is an eighth.',
      'Taking an eighth means dividing by 8.',
    ],
    '1c': [
      'Write what is given.',
      'Go down to 10%, because it is easy to go anywhere from there.',
      'Ten times 10% is the whole.',
    ],
    '2c': [
      'Start with 100. The first rise is 10, and the second is 10% of 110, which is 11.',
      'Compare the end with the start.',
    ],
    '3c': [
      'Take B as 100, because the “25% more” is measured on B.',
      'Now the question measures on A, so divide the difference of 25 by A.',
    ],
    '4c': [
      'A loss of 10% means that he got back only 90% of the cost.',
      'Divide by 0.9 to go from 90% to the whole.',
    ],
  },

  why: {
    'csat-2019-A-016': [
      'She has run 12 km, and that is 80% of the race. So 12 is the part. We need the whole.',
      [
        ['12 ÷ 4 = 3', '80 ÷ 4 = 20, so do the same to 12. 20% of the race is 3 km.'],
        ['3 × 5 = 15', 'Five lots of 20% make 100%. The race is 15 km, option (b).'],
      ],
      '',
    ],
    'csat-2020-A-040': [
      'A 20% loss means he got back only 80% of what he paid.',
      '₹3,00,000 is the selling price, so it is the 80%, not the 100%.',
      '',
      '300000 is 80%, so 20% is a quarter of it: 75000. This is his loss. Add it back to get the cost price.',
    ],
    'csat-2021-A-078': [
      [
        'No price is given, so start with ₹100. A 20% fall takes off ₹20.',
        [
          '25% of 80 = 20',
          'The question says “the new price is increased”, so the 25% is taken on 80, not on 100.',
        ],
      ],
      'Add 25%. 25% of 80 is 20, so we are back at the starting price. The net change is 0%.',
    ],
    'csat-2024-A-026': [
      'P is compared with Q, and Q with R. R is at the end of the chain, so give it 100.',
      '“Q is 20% lower than R” means Q is 80% of R.',
      'P is 20% lower than Q. Take 20% of 80, which is 16. (Taking 20 again gives 60, a common mistake.)',
      'Now compare P with R = 100.',
      'How much more R earns than P. We need this gap before we can turn it into a percentage.',
      '“More than P’s salary”, so divide by P, which is 64.',
      '1/16 is 6.25%, and 9 × 6.25 = 56.25%. Option (b).',
    ],
    'csat-2014-A-023': [
      'Both goats sell at the same price but no price is given. ₹99 is a good choice, because it divides exactly by both 1.1 and 0.9.',
      [
        ['99 ÷ 1.1 = 90', 'The first goat made 10% profit, so ₹99 is 110% of its cost.'],
        ['99 ÷ 0.9 = 110', 'The second goat lost 10%, so ₹99 is only 90% of its cost.'],
      ],
      'A loss or a profit is always counted on what he paid. So add the two cost prices.',
      'He sold both for ₹99, so he got ₹198 in all. That is ₹2 less than he paid.',
      'The loss of ₹2 is compared with the cost price of ₹200. That is 1 in 100, or 1%.',
    ],
    'csat-2022-A-020': [
      'Take 100. +25% gives 125. Then −20% takes off 25 and brings it back to 100. Then +10% gives 110.',
      'The 20% fall is on 125, and 20% of 125 is 25. So the price is back at 100.',
      [
        'The last rise is 10% of 100.',
        ['110 − 100 = 10', 'A 10% increase overall, option (b).'],
      ],
    ],
    'csat-2020-A-070': [
      'The money is fixed at ₹1,200. The price goes up by 25%, which is 5/4, so the quantity becomes 4/5 of what it was.',
      '4/5 is left, so 1/5 is lost. The question says this loss is 6 kg.',
      'One fifth is 6 kg, so the person used to buy 30 kg.',
      'The old price is the money divided by the old quantity: ₹40, option (b).',
      'Check with the new price. At ₹50 you get 1200 ÷ 50 = 24 kg, which is 6 kg less. The ₹50 in the options is this new price, but the question asks for the original.',
      '',
    ],
    'csat-2018-A-041': [
      '“Fails by 30 marks” means 30 more marks would have been just enough. So the pass mark is 60.',
      'The pass mark is 40% of the maximum marks. So 40% and 60 marks are the same thing.',
      [
        ['60 ÷ 2 = 30', '20% is 30 marks.'],
        ['30 × 5 = 150', 'Five 20s make 100, so the maximum is 150: option (c).'],
      ],
      '',
    ],
    'csat-2024-A-028': [
      '80% passed in English, so 20% failed. 70% passed in Hindi, so 30% failed. We need those who failed, so change to failed first.',
      'Draw two circles. The 15% who failed in both go in the middle.',
      'The 20% includes those who failed in both. Take them away.',
      'The same for Hindi.',
      'Failed in just one subject = only English + only Hindi.',
    ],
    'csat-2024-A-047': [
      'P depends on R, and R depends on Q. Q depends on nothing, so start there.',
      '“20% more than Q” means 120% of Q, so multiply by 1.2.',
      'P costs 25% more than R. A quarter of 120 is 30.',
      'With Q = 100, all three together cost 370. We need this total because the question gives the real total.',
      'The real total is ₹3,330, so each unit is worth ₹9.',
      'The question asks for P, which is 150 units. Option (d).',
    ],
    'csat-2024-A-027': [
      'You will multiply by 4 and also divide by 4, so choose a number that divides by 4 easily.',
      [
        ['4 × 4 = 16', 'What the answer should have been.'],
        ['4 ÷ 4 = 1', 'What came out by mistake.'],
      ],
      'The number should have become 16 times (× 4 twice) but it stayed 1 time. The gap is 15.',
      'The change is measured against the right result, 16. 1/16 is 6.25%, so 15/16 is 100 − 6.25 = 93.75%. Option (d).',
    ],
    'csat-2020-A-055': [
      'Each marriage has one man and one woman, and there are no widows or widowers. So the two numbers are equal. This is the key to the question.',
      'M is the number of men and W the number of women. Write the equal numbers using the two percentages.',
      [
        '4 × M = 3 × W. So for every 3 men there are 4 women.',
        ['take 300 and 400', 'Hundreds make the percentages easy.'],
      ],
      '40% of the men are graduates, and we took 300 men.',
      '30% of the women are graduates, and we took 400 women.',
      'All the graduates on top, all the people below. Percentages of different groups can’t be added directly, so use real numbers.',
      'As a percentage. 7 × 34 = 238 with 2 left over, so it is 34 2/7 %. Option (c).',
    ],
  },
}
