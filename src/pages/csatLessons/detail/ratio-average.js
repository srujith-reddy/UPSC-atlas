// Fuller explanations for the ratio-average lesson. Format: see ../index.js.

export default {
  tools: {
    totals: {
      why: 'You can’t add averages, but you can add totals. An average of 30 over 10 matches means 300 runs in all, whatever the single scores were. Once you have the total, adding or removing a score is simple.',
      steps: [
        'Change every average in the question into a total before doing anything else.',
        'A mark misread as 83 instead of 53 made the total 30 too big. Take 30 away.',
        'Check the count. After one more innings, divide by 11 and not by 10.',
      ],
      words: [
        'Average × number of matches = total runs. We need the total, because a new score can be added to a total but not to an average.',
        'Add the 80 runs of the new match to the total.',
        'Total ÷ matches = the new average. There are 11 matches now, not 10.',
      ],
      more: {
        q: 'The average age of 5 people is 24. One person leaves and the average becomes 22. How old was that person?',
        paper: [
          ['5 × 24 = 120', 'Average × number = total. So the ages of the 5 people add up to 120.'],
          [
            '4 × 22 = 88',
            'After one leaves, 4 people are left with an average of 22. Their ages add up to 88.',
          ],
          [
            '120 − 88 = 32',
            'The total fell by 32 because that person took their age with them. So they were 32.',
          ],
          {
            ans: '32 years',
          },
        ],
      },
      slip: 'Taking the average of two averages when the groups are not the same size.',
      try: {
        q: 'The average of 4 numbers is 15. A fifth number, 25, is added. What is the new average?',
        paper: [
          ['4 × 15 = 60', 'Average × number = total. So the four numbers add up to 60.'],
          ['60 + 25 = 85', 'Add the new number to the total.'],
          ['85 ÷ 5 = 17', 'There are 5 numbers now, so divide by 5.'],
          {
            ans: '17',
          },
        ],
        a: '85 ÷ 5 = 17.',
      },
    },
    parts: {
      why: 'A ratio of 3 : 2 means that for every 3 plates one person gets, the other gets 2. So the money is cut into 5 equal plates. Find the value of one plate and everything follows.',
      steps: [
        'For 1/2 : 1/3, multiply both by 6 to get 3 : 2. The ratio stays the same.',
        '3 + 2 = 5 plates in all.',
        'If the question gives a difference instead of the total, divide it by the difference in parts.',
        'Add the shares at the end to check that they make the total.',
      ],
      words: [
        'This is the ratio in the question. A half and a third don’t add up to 1, so you can’t use them as shares yet.',
        'Multiply both sides by 6 to clear the fractions: {1/2} × 6 = 3 and {1/3} × 6 = 2. Then 3 + 2 = 5 equal parts.',
        'All the money is 5 parts, so divide to get the value of one part.',
        'The first person has 3 parts.',
        'The second person has 2 parts. Check: 540 + 360 = 900.',
      ],
      more: {
        q: 'A and B share money in the ratio 7 : 4. A gets ₹120 more than B. How much does B get?',
        paper: [
          ['7 − 4 = 3 parts = 120', 'A has 3 parts more than B, and that is the ₹120.'],
          ['120 ÷ 3 = 40', '3 parts are ₹120, so one part is ₹40.'],
          ['4 × 40 = 160', 'B has 4 parts of ₹40.'],
          {
            ans: '₹160',
          },
        ],
      },
      slip: 'Sharing directly in 1/2 and 1/3. Half of 900 and a third of 900 don’t add up to 900. Clear the fractions first.',
      try: {
        q: 'Share ₹350 in the ratio 2 : 5. What is the smaller share?',
        paper: [
          ['2 + 5 = 7', 'The money is cut into 7 equal parts.'],
          ['350 ÷ 7 = 50', 'Find the value of one part.'],
          ['2 × 50 = 100', 'The smaller share has 2 parts.'],
          {
            ans: '₹100',
          },
        ],
        a: '2 parts of ₹50.',
      },
    },
    swap: {
      why: 'If 40 adults fill a bus and 60 children also fill it, then 40 adults and 60 children take the same space. So think in shares of the bus: 30 adults use 3/4 of it, whoever fills the rest.',
      steps: [
        'Find the thing that is equal: one full bus, one full lift, or the same total weight.',
        'Used share = number inside ÷ number that would fill it.',
        'Share left × the full number of the other kind.',
      ],
      words: [
        '40 adults fill the bus. So 30 adults use 30 out of 40 shares, which is three quarters of it.',
        'The whole bus minus three quarters: a quarter is still empty.',
        '60 children fill a whole bus. So a quarter of the bus takes a quarter of 60.',
      ],
      more: {
        q: '5 mangoes cost the same as 8 bananas. How many bananas cost the same as 15 mangoes?',
        paper: [
          ['15 ÷ 5 = 3', 'We know the value of 5 mangoes, so see how many fives there are in 15.'],
          ['3 × 8 = 24', 'So you need three lots of 8 bananas.'],
          {
            ans: '24',
          },
        ],
      },
      slip: 'Swapping one for one: “10 adults less, so 10 children more”. An adult takes more space than a child.',
      try: {
        q: 'A tank fills 12 buckets or 30 jugs. After 8 buckets are taken out, how many jugs can be filled?',
        paper: [
          ['{8/12} = {2/3} used', '12 buckets empty the tank, so 8 buckets take two thirds of it.'],
          ['30 × {1/3} = 10', 'One third is left. The full tank fills 30 jugs, so a third fills 10.'],
          {
            ans: '10 jugs',
          },
        ],
        a: 'One third is left: 10 jugs.',
      },
    },
    cross: {
      why: 'Think of a see-saw. The overall value sits at the balance point. The group that is closer to it must be heavier, and the group that is further away must be lighter. That is why the ratio is the opposite of the distances.',
      steps: [
        'The overall value must lie between the two. If it doesn’t, something is wrong.',
        'Always subtract the smaller from the bigger, so the gaps are positive.',
        'Write each gap on the opposite side, along the cross. Then read the ratio straight across.',
      ],
      words: [
        'Draw the cross. Put the two alloys on the left and the mixture, 50%, in the middle.',
        'The gap from the 60% alloy. Write it on the side of the 20% alloy.',
        'The gap from the 20% alloy. Write it on the side of the 60% alloy.',
        '50% is closer to 60%, so more of the 60% alloy is needed. The answer makes sense.',
      ],
      more: {
        q: 'Boys average 60 marks and girls average 70. The class average is 66. What is the ratio of boys to girls?',
        paper: [
          [
            'boys: 70 − 66 = 4',
            'The gap between the girls’ average and the class average. Write it on the boys’ side.',
          ],
          [
            'girls: 66 − 60 = 6',
            'The gap between the boys’ average and the class average. Write it on the girls’ side.',
          ],
          [
            '4 : 6',
            'Boys on the left, girls on the right. Cut by 2. The average, 66, is closer to the girls’ 70, so there must be more girls ✓.',
          ],
          {
            ans: '2 : 3',
          },
        ],
      },
      slip: 'Writing the gaps on their own side. That turns the ratio upside down. Check: the closer group must be the bigger one.',
      try: {
        q: 'Tea at ₹200 a kg is mixed with tea at ₹300 a kg to give ₹220 a kg. In what ratio?',
        paper: [
          ['300 − 220 = 80', 'The gap from the costly tea. Write it on the side of the cheap tea.'],
          [
            '220 − 200 = 20',
            'The gap from the cheap tea. Write it on the side of the costly tea. Then 80 : 20 is 4 : 1.',
          ],
          {
            ans: '4 : 1',
          },
        ],
        a: '80 : 20 = 4 : 1, with more of the cheaper tea.',
      },
    },
    replace: {
      why: 'After the first change the milk is mixed evenly. So when you take out 1 litre in 10, you take out a tenth of whatever milk is there, not a full litre of milk. Each round leaves 9/10 of the milk from before.',
      steps: [
        'Taking out 4 litres from 20 removes 4/20 = 1/5, so 4/5 stays.',
        'Multiply by the same fraction once for every round. The total amount never changes, because it is filled up again.',
      ],
      words: [
        '1 litre out of 10 is a tenth. So every time a tenth of the milk goes out and 9/10 stays.',
        'Start with 10 litres and multiply by 9/10 for each round. After the first round 9 litres are left. The second litre taken out is only part milk, so 8.1 are left, not 8.',
      ],
      more: {
        q: 'A 40 L drum of juice has 10 L replaced by water, twice. How much water is in it now?',
        paper: [
          [
            '{3/4} of the juice stays each time',
            '10 litres out of 40 is a quarter. If a quarter goes, 3/4 stays.',
          ],
          ['40 × {3/4} × {3/4} = 22.5', 'Multiply by 3/4 twice, because it was done twice.'],
          ['40 − 22.5 = 17.5', 'The drum is always full. What is not juice is water.'],
          {
            ans: '17.5 L',
          },
        ],
      },
      slip: 'Taking away the same amount each time: 10 − 1 − 1 = 8. The second litre is not pure milk.',
      try: {
        q: 'Half of a glass of milk is replaced by water, twice. What fraction is milk?',
        paper: [
          ['{1/2} × {1/2} = {1/4}', 'Half of the milk stays each time, and it was done twice.'],
          {
            ans: '{1/4}',
          },
        ],
        a: 'A quarter.',
      },
    },
    ages: {
      why: 'Everybody grows older by the same number of years. So once you write one person’s age as x, all the other ages in the story can be written with x too. One condition then gives the answer.',
      steps: [
        'Use x for the smaller age, so that “three times as old” becomes 3x and not a fraction.',
        'Make a small table: one row for each time, one column for each person. Every column goes up by the same number of years.',
        'Find the sentence that compares the two ages at one time, and turn it into an equation.',
        'If a father is 30 years older today, he was 30 years older on the day the son was born.',
      ],
      words: [
        'We want Y’s age now, so call it y.',
        'Y was born y years ago. At that time X was y years younger than 42.',
        'The question says that X’s age then was twice Y’s age now. Take y across: 3y = 42.',
        [
          'Move y across: 3y = 42.',
          ['42 − 14 = 28', 'Check: X was 28 then, and 28 is twice 14 ✓.'],
        ],
      ],
      more: {
        q: 'A mother is 4 times as old as her daughter. In 20 years she will be twice as old. How old is the daughter now?',
        paper: [
          {
            grid: [
              ['', 'daughter', 'mother'],
              ['now', 'x', '4x'],
              ['+ 20', 'x + 20', '4x + 20'],
            ],
            why: 'Make a table. The daughter is x, the mother 4x. After 20 years both are 20 years older.',
          },
          ['4x + 20 = 2(x + 20)', 'After 20 years the mother is twice as old as the daughter.'],
          ['2x = 20 → x = 10', 'Open the bracket: 4x + 20 = 2x + 40. So 2x = 20.'],
          {
            ans: '10 years',
          },
        ],
      },
      slip: 'Adding the years to only one person.',
      try: {
        q: 'A is 6 years older than B. Together they are 30. How old is B?',
        paper: [
          ['b + b + 6 = 30 → 2b = 24', 'Call B’s age b. Then A is b + 6, and together they are 30.'],
          ['24 ÷ 2 = 12', 'Half of 24 is B’s age.'],
          {
            ans: '12',
          },
        ],
        a: 'B is 12 and A is 18.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'The shares are 3 parts and 4 parts.',
      'Find how much one part is worth.',
      'The first one gets 3 parts.',
      'The second one gets 4 parts. Check: 360 + 480 = 840 ✓.',
    ],
    '2c': [
      'Average × how many = total. So go back to the total.',
      'Add the three that you know.',
      'What is missing is the fourth.',
    ],
    '3c': [
      'Find the total marks of class A.',
      'And of class B.',
      'All the marks ÷ all the students.',
      'Class B is bigger, so the answer is nearer to 70 than to 50 ✓.',
    ],
    '4c': [
      'Make a small table. Both grow older by the same 10 years.',
      'Then the mother is twice as old as the son.',
      'Open the bracket. Take 2x and 10 from both sides, and x = 10 is left.',
    ],
  },

  why: {
    'csat-2019-A-040': [
      'The mark was read as 83 but it was 53. So the total was 30 too big.',
      'The total was 30 too big. It was shared among 100 students, so the average was 0.3 too big.',
      [
        'Bring it down: option (b).',
        ['long way', 'Total 100 × 40 = 4000. Correct total 3970. Divide by 100: 39.7.'],
      ],
    ],
    'csat-2019-A-055': [
      'The same two children are in both groups. Give their weight one letter, because we never need them one by one.',
      'The two children and the mother are 3 people with an average of 50 kg. Average × number of people = total weight.',
      'The two children and the father are also 3 people, with an average of 52 kg.',
      'The father is 60 kg. Take him away, and what is left is the two children.',
      'Take the children out of the first total. The mother is 54 kg, option (d).',
    ],
    'csat-2018-A-068': [
      '18 adults fill the lift, so each adult takes 1/18 of it. 12 adults take 12/18, which is two thirds.',
      'The whole lift minus two thirds leaves one third free.',
      [
        '30 children fill the lift, so 10 children fill a third. Option (b).',
        ['not 6', '18 − 12 = 6 adults could still get in, but children take less space.'],
      ],
    ],
    'csat-2024-A-036': [
      'Write the question in short. All four groups have the same total weight. The boys are asked and the women’s weight is given, so use only B and W.',
      'One woman weighs 63 kg on average, and there are 4 women. Average × number = total, so the 4 women weigh 252 kg together. We find this total because the 6 boys weigh exactly the same.',
      'So the 6 boys also weigh 252 kg together. Total ÷ number = average, so divide by 6 to get one boy: 42 kg.',
    ],
    'csat-2020-A-057': [
      'Write the ratio from the question. Fractions are hard to share out, so clear them.',
      'Multiply all three by 12, the LCM of 2, 4 and 6. {1/2} × 12 = 6, {3/4} × 12 = 9, {5/6} × 12 = 10.',
      'The shares are 6, 9 and 10 parts. So all the money is 25 equal parts.',
      '₹2,500 is 25 parts, so divide to get one part: ₹100.',
      'The biggest and smallest shares differ by 4 parts: option (c). No need to work out each share.',
    ],
    'csat-2020-A-069': [
      'Average × innings = total runs. Averages can’t be subtracted from each other, but totals can.',
      'The question says the average went up by 2.6, so add it to the old average.',
      'The new average is for all 60 innings, so multiply by 60 to get the new total.',
      'New total minus old total = what he scored in the last ten innings.',
      'Option (c). 49 is in the options for people who stop at the new average.',
    ],
    'csat-2020-A-068': [
      'Each time a fifth of the liquid is taken out. So 4/5 of liquid A stays.',
      'The same thing was done twice, so multiply by 4/5 twice. In litres: 20 → 16 → 12.8.',
      [
        [
          '16 × {4/5} = 12.8',
          'The second 4 litres is a mixture, so only a fifth of the remaining A goes.',
        ],
        ['20 − 12.8 = 7.2', 'The bottle is full again, so the rest is B.'],
        [
          '12.8 : 7.2 = 16 : 9',
          'Divide both by 0.8. Option (c). With fractions it is quicker: A is 16/25, so B is 9/25.',
        ],
      ],
    ],
    'csat-2019-A-018': [
      'In 2002 Meenu was one-third of Meera’s age, so call them x and 3x. By 2010 both are 8 years older.',
      'In 2010 Meenu is half of Meera’s age. So twice Meenu’s age equals Meera’s age.',
      'Open the bracket and collect x. Meenu was 8 years old in 2002.',
      'She was 8 years old in 2002, so go back 8 years to her birth: option (b).',
    ],
    'csat-2026-A-065': [
      '“Equal amount of copper and zinc” means half and half.',
      'Draw the cross: P and Q on the left, R in the middle.',
      'How far Q is from R. In the cross, this gap is written on P’s side.',
      'How far P is from R. This gap is written on Q’s side.',
      'Cut by 10 to get 1 : 3, option (a). 50 is nearer to 60, so more of Q is needed ✓.',
    ],
    'csat-2024-A-016': [
      'No price is given, so take an easy one: 100 litres at ₹1 a litre.',
      'He sells at the cost price but still gains 20%. So he must collect 100 × 1.2 = 120 rupees.',
      'The mixture is sold at the same price as honey. So the only way to earn more is to have more litres.',
      'He sold 120 litres but had only 100 litres of honey. The extra 20 litres is water.',
      '20 litres of water are mixed with 100 litres of honey: 20%, option (a).',
    ],
    'csat-2020-A-018': [
      'This column is complete, so use it to find how many girls there are for each boy.',
      'The gaps are 8.8 − 8 = 0.8 and 9 − 8.8 = 0.2. Write each one on the opposite side.',
      'So there are 4 girls for every boy. The students are the same in Hindi, so this ratio can be used there too.',
      'Now Hindi. Take 4 girls with 8 marks each and 1 boy with 7. Total marks ÷ 5 students.',
      [
        'Five students in all. Option (a).',
        [
          'quick way',
          'In both subjects the girls are 1 mark ahead. So the overall is 0.2 below the girls again: 8 − 0.2 = 7.8.',
        ],
      ],
    ],
    'csat-2024-A-029': [
      '“n years back I was as old as you are now.” The father’s age fell from F to S, so n is the difference of their ages.',
      'The son is S now. n years ago he was n years younger, and n is F − S.',
      'The father’s present age is four times the son’s age then. Open the bracket.',
      'Take 4F to the other side: 5F = 8S. So the father has 8 parts and the son has 5.',
      'Their ages together are 130, and that is 8 parts + 5 parts.',
      '13 parts make 130 years, so one part is 10 years.',
      'The difference is 3 parts: option (a). The father is 80 and the son is 50.',
      '',
    ],
  },
}
