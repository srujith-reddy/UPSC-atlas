// Fuller explanations for the charts and tables lesson. Format: see ../index.js.

export default {
  tools: {
    pie: {
      why: 'A pie chart is one whole thing cut into slices. The full circle is 360°, and it is also 100%. So 1% is 3.6°. Degrees and percent are just two ways to say how big a slice is.',
      steps: [
        'All the slices together make the full circle, so the missing one is what is left.',
        'Check with an easy one: 25% is a quarter, and a quarter of the circle is 90°.',
        'If the total is ₹10,000 and the slice is 25%, the amount is ₹2,500.',
      ],
      words: [
        'Add the three slices you know.',
        'A full circle is 360°. What is left is the fourth slice.',
        'Compare the slice with the full circle. A quarter is 25%.',
      ],
      more: {
        q: 'In a pie chart of a family’s spending, food is 126°. They spend ₹40,000 in all. How much goes to food?',
        paper: [
          ['{126/360} = {35/100}', 'The share of food in the full circle: 126 ÷ 3.6 = 35%.'],
          ['{35/100} × 40000 = 14000', 'Take this share of the total money.'],
          { ans: '₹14,000' },
        ],
      },
      slip: 'Reading degrees as percent. A slice of 90° is 25%, not 90%.',
      try: {
        q: 'A slice is 15% of a pie. How many degrees is it?',
        paper: [['15 × 3.6 = 54', '1% is 3.6°, so 15% is 15 times that.'], { ans: '54°' }],
        a: '54°.',
      },
    },
    rate: {
      why: 'If you run 10 km fast and 1 km slowly, your overall speed is close to the fast one. The two rates don’t count equally. When you add the tops and add the bottoms, each part counts for exactly as much as it should.',
      steps: [
        'Runs with runs, rupees with rupees.',
        'Balls with balls, people with people.',
        'You can average two rates only when their bottoms are equal, and that is rare.',
      ],
      words: [
        'All the runs he made in both innings.',
        'All the balls he faced in both innings.',
        'Runs ÷ balls gives runs per ball for the whole match.',
      ],
      more: {
        q: 'A shop sells 20 pens at ₹10 each and 5 pens at ₹30 each. What is the average price of a pen?',
        paper: [
          ['20 × 10 + 5 × 30 = 350', 'All the money received.'],
          ['20 + 5 = 25', 'All the pens sold.'],
          ['{350/25} = 14', 'Total money ÷ total pens.'],
          { ans: '₹14' },
        ],
      },
      slip: 'Averaging the two rates: (10 + 30) ÷ 2 = 20. More pens were sold at ₹10, so the average must be closer to 10.',
      try: {
        q: 'A car goes 100 km on 5 litres and then 50 km on 5 litres. How many km does it give per litre?',
        paper: [['100 + 50 = 150', 'Total distance.'], ['{150/10} = 15', 'Total distance ÷ total litres.'], { ans: '15 km a litre' }],
        a: '15 km per litre.',
      },
    },
    change: {
      why: 'A rise of ₹10 is big for a ₹20 item and tiny for a ₹1,000 item. So a change has to be compared with where it started. That is why we always divide by the old value.',
      steps: [
        'If it comes out negative, it is a fall.',
        'Growth from 1992 to 1993 is measured on 1992.',
        '“Every year” is a strong claim. Start with the year where the change looks smallest.',
      ],
      words: [
        'Work out what a 5% rise would be. The old value is 21 lakh. 10% is 2.1, so 5% is 1.05.',
        'The real rise is only 1 lakh. That is less than 1.05, so it is less than 5%.',
      ],
      more: {
        q: 'Sales are 200, 230 and 250 in three years. Did they grow by 10% or more every year?',
        paper: [
          ['10% of 200 = 20', 'First year: a rise of 20 is needed. The real rise is 30 ✓.'],
          ['10% of 230 = 23', 'Second year: now the old value is 230, so 23 is needed.'],
          ['250 − 230 = 20', 'The real rise is less than 23. One failure is enough.'],
          { ans: 'no' },
        ],
      },
      slip: 'Dividing by the new value, or by the first year each time. Use the year just before.',
      try: {
        q: 'A price goes from ₹80 to ₹100. What is the percentage rise?',
        paper: [['100 − 80 = 20', 'The change.'], ['{20/80} = {1/4}', 'Divide by the old price.'], { ans: '25%' }],
        a: '25%.',
      },
    },
    pattern: {
      why: 'If the question asks for a value that is not in the table, there must be a rule hidden in the table. In most of these, one thing stays fixed: the same gap, the same ratio, or the same product.',
      steps: [
        'If the gaps are equal, just go one step more.',
        'If one row goes up while the other goes down, multiply them. The product is often the same.',
        'Test your rule on every column before you use it.',
      ],
      words: [
        'The price goes up and the quantity comes down. So try multiplying them.',
        'The second column gives the same product.',
        'The third also. So the money spent is always 80.',
        'The product must be 80 at price 16 also, so divide.',
      ],
      more: {
        q: 'A tank has 90 litres at 1 pm, 78 at 2 pm and 66 at 3 pm. How much will it have at 5 pm?',
        paper: [
          ['90 − 78 = 12,  78 − 66 = 12', 'Look at the gaps. They are equal, so 12 litres go every hour.'],
          ['66 − 2 × 12 = 42', '3 pm to 5 pm is two more hours.'],
          { ans: '42 litres' },
        ],
      },
      slip: 'Guessing from the last gap alone. Test the rule on all the columns.',
      try: {
        q: 'Workers and days: 4 workers take 15 days, 5 take 12 and 6 take 10. How long do 3 take?',
        paper: [['4 × 15 = 5 × 12 = 6 × 10 = 60', 'One goes up and the other comes down, so multiply. It is always 60.'], ['60 ÷ 3 = 20', 'Keep the product the same.'], { ans: '20 days' }],
        a: '20 days.',
      },
    },
    weighted: {
      why: 'A weight says how much a part matters. If the interview has a weight of 0.6 and the test 0.4, one mark in the interview is worth more than one in the test. So multiply each mark by what it is worth before adding.',
      steps: [
        'Keep the order: first weight with first score, and so on.',
        'If the weights add up to 1, the final score lies between the lowest and highest scores.',
        'Selecting 3 people means the third-best score is the cut-off.',
      ],
      words: [
        'First score × its weight.',
        'Second score × its weight. It counts more.',
        'Add the two. The final score is nearer to 10, because that part has the bigger weight.',
      ],
      more: {
        q: 'Theory has a weight of 0.7 and practical 0.3. Ravi gets 60 and 90. Meena gets 70 and 60. Who is ahead?',
        paper: [
          ['Ravi: 0.7 × 60 + 0.3 × 90 = 69', '42 from theory and 27 from practical.'],
          ['Meena: 0.7 × 70 + 0.3 × 60 = 67', '49 from theory and 18 from practical.'],
          { ans: 'Ravi' },
        ],
      },
      slip: 'Adding the plain scores and forgetting the weights. That can change the order of the people.',
      try: {
        q: 'Weights are 0.5, 0.3 and 0.2, and the scores are 8, 6 and 5. What is the final score?',
        paper: [['4 + 1.8 + 1 = 6.8', '0.5 × 8, 0.3 × 6 and 0.2 × 5. Then add.'], { ans: '6.8' }],
        a: '6.8.',
      },
    },
    claims: {
      why: 'A table can’t prove “always” by showing a few good rows, but one bad row is enough to break it. So with strong words, look for the row that breaks the claim. With soft words like “generally”, a few odd rows don’t matter.',
      steps: [
        'Circle that word before you look at the table.',
        'Look at the biggest and smallest values first. The odd rows are often there.',
        'Compare a few high rows with a few low rows.',
        'A table on income can’t tell you why people are poor.',
      ],
      words: [
        'Write two rows that look odd next to each other.',
        'B has more growth than A but much less income. “Always” means there can be no such row, so one is enough to break it.',
      ],
      more: {
        q: 'Marks: P studied 6 hours and got 80, Q studied 5 hours and got 85, R studied 1 hour and got 30. Is “more study does not always give more marks” right?',
        paper: [
          ['P 6 h → 80,  Q 5 h → 85', '“Not always” needs just one pair that goes the other way. P studied more than Q but got less.'],
          { ans: 'right' },
        ],
      },
      slip: 'Rejecting “generally” because of one odd row. “Generally” allows a few exceptions.',
      try: {
        q: 'Towns A, B and C have 10, 20 and 30 buses and 5, 9 and 7 accidents. Is “more buses always means more accidents” right?',
        paper: [['B 20 → 9,  C 30 → 7 ✗', 'C has more buses than B but fewer accidents. One such row breaks “always”.'], { ans: 'not right' }],
        a: 'Not right.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Write both with powers of 10.',
      'Divide, to see how many times one fits into the other.',
    ],
    '1c': [
      'The whole circle, 360°, is 100%. So find what 1% is.',
      'Take it 30 times.',
    ],
    '2c': [
      'Write both days one under the other, and add the items and the money separately.',
      'Average price is all the money ÷ all the items. Don’t average ₹20 and ₹40, because more items were sold on Monday.',
    ],
    '3c': [
      'First find the change.',
      'Then compare it with where it started, 80.',
    ],
    '4c': [
      'Tick the richer states one by one.',
      '“Always” allows no exception, and here there is one.',
    ],
  },

  why: {
    'csat-2022-A-070': [
      'Add the four slices that are given.',
      'All five slices together make the full circle, 360°. So what is left is A.',
      'The question asks for a percentage, so compare the slice with the full circle and multiply by 100. Option (d).',
    ],
    'csat-2021-A-074': [
      'The body is 100%. Take away proteins and water, and the rest is the other dry elements.',
      'The question says that p is proteins plus the other dry elements.',
      '100% is 360°, so 1% is 3.6°. Multiply to get the angle: option (c).',
    ],
    'csat-2021-A-045': [
      '“Fastest” means the most runs per ball, not the most runs. The match has two innings, so add the runs of both and the balls of both. Then divide.',
      'You don’t need exact values. 55 is more than half of 97. The others are all below half. Option (b).',
    ],
    'csat-2020-A-052': [
      'Births add people and deaths take them away. So natural growth is the difference of the two rates.',
      'Only the four periods in the options are needed. This is option (a).',
      'Option (b).',
      'Option (c). It is much bigger than the first two.',
      'Option (d). It is bigger than 22.2 by just 0.1, so it is the maximum.',
    ],
    'csat-2014-A-041': [
      'Test each option. For (a), “every year” means that one bad year is enough. A 5% rise on 21 lakh is 1.05 lakh.',
      'The real rise is 1 lakh, which is less. So (a) is wrong.',
      'For (b), 10% of 1225 crore is 122.5 crore.',
      'The real rise is 120, which is less. So (b) is wrong.',
      'For (c), don’t divide. Ask what the income would be if everyone had exactly ₹5,000. 1 lakh × 5,000 = 50 crore.',
      'Multiply the population by 50 and compare with the real income. The real one is bigger in all four years, so (c) is right.',
      'Test (d) too. Income ÷ population in 1994.',
      'In 1995 it is higher than in 1994. So (d) is wrong.',
    ],
    'csat-2014-A-038': [
      'The maximum marks are different in each subject, so don’t average the percentages. For each student add all the marks and all the maximum marks, and then divide. Both come to 0.6, which is 60%.',
      'The question asks for the difference between the two: option (d).',
    ],
    'csat-2015-A-010': [
      'The price goes up and the use comes down. So try price × litres, which is the money he spends.',
      'The same again in the second column.',
      'And in the third.',
      'And in the fourth. So the rule is: he always spends ₹2,400.',
      'At ₹80 a litre he will still spend ₹2,400. Divide to get the litres: option (a).',
    ],
    'csat-2013-A-049': [
      'Average speed needs km and hours. The km are not given, but the payment is. So find what 1 km costs: ₹6 of hire plus the diesel for 1 km. A litre costs ₹40 and runs “mileage” km, so 1 km needs 40 ÷ mileage.',
      'Fill one row for each car: cost per km, then km, then km ÷ hours.',
      'This is how the km were found: total payment ÷ cost of one km.',
      'The same for car A: 6 + 40/8 = 11, and 2120 ÷ 11 is about 193. Then 193 ÷ 20 hours is about 9.6 km/h, the highest. Option (a).',
    ],
    'csat-2026-A-070': [
      'Write the weights at the top, so that you use them in the right order.',
      'Candidate 1: 0.2 × 5, 0.3 × 4 and 0.5 × 6. Then add.',
      'Candidate 2 in the same way.',
      'Candidate 3. The weak scores hardly matter, because the third part has the biggest weight.',
      'Candidate 4: too low.',
      'Candidate 5: high in the first two parts, but the third part pulls it down.',
      'Put the scores in order. Exactly three have to pass, so the cut-off is the score of the third person: option (a).',
    ],
    'csat-2018-A-074': [
      'Statement 1 says “generally”. So look at the overall pattern, not at single rows.',
      'Take two states with high income and two with low income. The rich ones have many more phones.',
      'A few states are odd, but “generally” allows that. So statement 1 is right.',
      'Statement 2 says “always”. One bad row is enough. State 3 has very high growth but the lowest income of all, so it is wrong.',
      'Statement 3 says “not necessarily”. One example proves it. State 4 has high growth and hardly any phones. So it is right, and the answer is (c).',
    ],
  },
}
