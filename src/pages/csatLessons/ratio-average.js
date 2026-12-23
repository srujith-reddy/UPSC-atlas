// Lesson: ratios, averages, ages and mixtures. Format: see ./index.js.

export default {
  title: 'Ratios, averages, ages and mixtures',
  intro: 'Ratios and averages are about sharing and balancing. The one habit that solves most of these questions: work with totals, not averages. Average × count = total, and totals can be added and subtracted. This lesson starts there.',

  basics: [
    {
      h: 'What a ratio means',
      text: [
        'A ratio 2 : 3 means “for every 2 of the first, there are 3 of the second”. If there are 10 boys and 15 girls, the ratio is 10 : 15 = 2 : 3.',
        'To share ₹500 in the ratio 2 : 3: total parts = 5, one part = ₹100, so the shares are ₹200 and ₹300.',
        'Ratios can be scaled: 2 : 3 = 4 : 6 = 20 : 30. Multiply or divide both sides by the same number.',
      ],
      check: { q: 'Share ₹840 in the ratio 3 : 4.', a: '7 parts, one part = ₹120. Shares: ₹360 and ₹480.' },
    },
    {
      h: 'Ratios with fractions',
      text: [
        'A ratio like 1/2 : 3/4 is easier with whole numbers. Multiply every part by a number that clears all the bottoms (the LCM of 2 and 4 is 4): 2 : 3.',
        'Example: 1/2 : 2/3 : 3/4. Multiply by 12: 6 : 8 : 9.',
      ],
      check: { q: 'Simplify 1/3 : 1/4.', a: 'Multiply by 12: 4 : 3.' },
    },
    {
      h: 'Average and total',
      text: [
        'Average = total ÷ count. So total = average × count. This flip is the key.',
        'Example: 5 friends average 20 years. Total = 100. If a 26-year-old joins, total = 126 for 6 people, average = 21.',
        'If one number was written wrongly, fix the total: 100 students average 40 (total 4,000). One mark 53 was written as 83: the total is 30 too high. Correct total 3,970, correct average 39.7.',
      ],
      check: { q: 'The average of 4 numbers is 15. Three of them are 10, 12 and 20. What is the fourth?', a: 'Total = 60. 60 − 42 = 18.' },
    },
    {
      h: 'Weighted average',
      text: [
        'If 4 girls score 9 each and 1 boy scores 8, the average is (4 × 9 + 1 × 8) ÷ 5 = 44 ÷ 5 = 8.8. Not (9 + 8) ÷ 2.',
        'The bigger group pulls the average towards itself.',
        'Reverse it: if the overall average is 8.8, and the groups score 9 and 8, the distances are 0.2 and 0.8. The groups are in the opposite ratio: 0.8 : 0.2 = 4 : 1 (girls : boys).',
      ],
      check: { q: 'Class A (10 students) averages 50; class B (30 students) averages 70. Overall average?', a: '(10 × 50 + 30 × 70) ÷ 40 = 2,600 ÷ 40 = 65.' },
    },
    {
      h: 'Ages',
      text: [
        'The difference between two people’s ages never changes. If a father is 30 years older than his son now, he was 30 years older 10 years ago, and will be in 20 years.',
        'Both ages go up by the same amount over time.',
        'Set the younger person’s age as x at one point in time and write everything from there.',
      ],
      check: { q: 'A mother is 3 times her son’s age. In 10 years she will be twice his age. How old is the son?', a: 'Son x, mother 3x. 3x + 10 = 2(x + 10), so x = 10.' },
    },
  ],

  spot: {
    routine: [
      'Averages given? Turn them into totals at once.',
      'Ratios with fractions? Clear the fractions first.',
      'Two groups mixed (girls and boys, copper alloys)? Use the weighted average or the cross method.',
      'Ages? Note that the difference stays fixed, and write all ages from one unknown.',
    ],
    cues: [
      ['“average of …”, “misread as …”, “after the 60th innings”', 'Work with totals', 'totals'],
      ['“shared in the ratio 1/2 : 3/4 : 5/6”', 'Clear the fractions, then count parts', 'parts'],
      ['“6 boys weigh the same as 7 girls”, “18 adults or 30 children”', 'Equal-value swaps', 'swap'],
      ['Two groups with averages and an overall average; mixing two alloys', 'Weighted average (cross method)', 'cross'],
      ['“4 litres taken out and replaced”, repeated', 'Replacement formula', 'replace'],
      ['“n years ago”, “at your birth I was …”', 'Ages from one unknown', 'ages'],
    ],
  },

  tools: [
    {
      id: 'totals', name: 'Work with totals',
      when: 'Any average question.',
      steps: ['Total = average × count.', 'Add, remove or correct items in the total.', 'Divide by the new count for the new average.'],
      eg: 'After 10 matches a batsman averages 30 (total 300). He scores 80 in the 11th. New average = 380 ÷ 11 ≈ 34.5.',
    },
    {
      id: 'parts', name: 'Count the parts',
      when: 'Sharing in a ratio.',
      steps: ['Clear any fractions (multiply by the LCM of the bottoms).', 'Add the parts.', 'One part = total ÷ number of parts.', 'Multiply to get each share.'],
      eg: '₹900 in 1/2 : 1/3 (× 6 → 3 : 2): 5 parts of ₹180. Shares ₹540 and ₹360.',
    },
    {
      id: 'swap', name: 'Equal-value swaps',
      when: 'Different things worth the same in total (weights, lift space).',
      steps: ['Write what is equal: 18 adults = 30 children = one full lift.', 'Find what fraction is already used.', 'Fill the rest with the other kind.'],
      eg: 'A bus fits 40 adults or 60 children. With 30 adults (3/4 full), 1/4 is left: 15 children.',
    },
    {
      id: 'cross', name: 'Weighted average (cross method)',
      when: 'Two groups (or two mixtures) combine into an overall average.',
      steps: ['Write the two group values and the overall value between them.', 'Find each group’s distance from the overall value.', 'The amounts are in the opposite ratio of those distances.'],
      eg: 'Mix 20% and 60% copper alloys to get 50%: distances 30 and 10. Amounts are 10 : 30 = 1 : 3 (20%-alloy : 60%-alloy).',
    },
    {
      id: 'replace', name: 'Replacement formula',
      when: 'Part of a mixture is removed and replaced, again and again.',
      steps: ['After each replacement, the fraction of the original liquid left is (1 − removed ÷ total).', 'After n replacements: original left = total × (1 − removed ÷ total)ⁿ.'],
      eg: '10 L of milk, 1 L replaced by water twice: milk left = 10 × (9/10)² = 8.1 L.',
    },
    {
      id: 'ages', name: 'Ages from one unknown',
      when: 'Age statements at different times.',
      steps: ['Pick one unknown (usually the younger person now).', 'Write every age in terms of it, adding or subtracting the years.', 'Use the condition to make one equation.', 'Remember: the age difference never changes.'],
      eg: 'X is 42. At Y’s birth, X was twice Y’s present age. If Y is y, then at Y’s birth X was 42 − y = 2y, so y = 14.',
    },
  ],

  ladder: [
    {
      id: 'csat-2019-A-040', answer: 'b', level: 'Easy', tool: 'totals',
      notice: 'A mark was misread. Fix the total, not the average.',
      steps: ['Total = 100 × 40 = 4,000.', '83 was recorded instead of 53: 30 too many.', 'Correct total = 3,970.', 'Correct average = 3,970 ÷ 100 = 39.7.'],
      check: 'The error of 30 spread over 100 students is 0.3. 40 − 0.3 = 39.7 ✓.',
    },
    {
      id: 'csat-2019-A-055', answer: 'd', level: 'Easy', tool: 'totals',
      notice: 'Two averages of three people each: turn them into totals.',
      steps: ['Children + mother = 3 × 50 = 150.', 'Children + father = 3 × 52 = 156.', 'Father is 60, so the children weigh 156 − 60 = 96.', 'Mother = 150 − 96 = 54 kg.'],
      check: 'Quicker: the two totals differ by 6, so the father is 6 kg heavier than the mother: 60 − 6 = 54.',
    },
    {
      id: 'csat-2018-A-068', answer: 'b', level: 'Easy', tool: 'swap',
      notice: '18 adults or 30 children each fill the lift. Find the space left after 12 adults.',
      steps: ['12 adults use 12/18 = 2/3 of the lift.', '1/3 is left.', '1/3 of 30 children = 10.'],
      check: 'Ratio view: 3 adults take the space of 5 children. 6 adults’ worth of space is left = 10 children.',
    },
    {
      id: 'csat-2024-A-036', answer: 'b', level: 'Medium', tool: 'swap',
      notice: 'Groups of equal total weight. Find the total for the women, and the boys share the same total.',
      steps: ['4 women at 63 kg each = 252 kg.', '6 boys weigh the same: 252 kg.', 'Average boy = 252 ÷ 6 = 42 kg.'],
      check: 'The men and girls are not needed. Many questions give extra data.',
    },
    {
      id: 'csat-2020-A-057', answer: 'c', level: 'Medium', tool: 'parts',
      notice: 'A ratio with fractions. Clear them first.',
      steps: ['1/2 : 3/4 : 5/6. Multiply by 12: 6 : 9 : 10.', 'Parts: 6 + 9 + 10 = 25. One part = 2,500 ÷ 25 = ₹100.', 'Biggest share 10 parts, smallest 6 parts. Difference: 4 parts = ₹400.'],
      check: 'Shares are ₹600, ₹900, ₹1,000. They add up to ₹2,500 ✓.',
    },
    {
      id: 'csat-2020-A-069', answer: 'c', level: 'Medium', tool: 'totals',
      notice: 'Averages after 50 and after 60 innings: turn both into totals.',
      steps: ['After 50: 50 × 46.4 = 2,320.', 'After 60: average 46.4 + 2.6 = 49, total 60 × 49 = 2,940.', 'Last 10 innings: 2,940 − 2,320 = 620.', 'Average: 620 ÷ 10 = 62.'],
      check: 'Quick sense check: to lift 60 innings by 2.6, the 10 new innings must average 46.4 + 2.6 × 6 = 62 ✓.',
    },
    {
      id: 'csat-2020-A-068', answer: 'c', level: 'Medium', tool: 'replace',
      notice: 'Liquid taken out and replaced, twice: the replacement formula.',
      steps: ['Each time 4 of 20 litres is removed, so 16/20 = 4/5 of A stays.', 'After two times: A = 20 × 4/5 × 4/5 = 12.8 litres.', 'B = 20 − 12.8 = 7.2 litres.', 'A : B = 12.8 : 7.2 = 16 : 9.'],
      check: 'The second removal takes some B too. That is why the answer isn’t 12 : 8.',
    },
    {
      id: 'csat-2019-A-018', answer: 'b', level: 'Medium', tool: 'ages',
      notice: 'Two ratios of ages, 8 years apart. Use one unknown.',
      steps: ['In 2002: Meenu x, Meera 3x.', 'In 2010 (8 years later): Meenu x + 8, Meera 3x + 8.', 'Meenu is half of Meera: 2(x + 8) = 3x + 8, so x = 8.', 'Meenu was 8 in 2002, so she was born in 1994.'],
      check: '2010: Meenu 16, Meera 32. Half ✓.',
    },
    {
      id: 'csat-2026-A-065', answer: 'a', level: 'Medium', tool: 'cross',
      notice: 'Two alloys mixed to reach 50% copper: the cross method.',
      steps: ['P is 20% copper, Q is 60% copper, target 50%.', 'Distances from 50: P is 30 away, Q is 10 away.', 'Amounts are in the opposite ratio: P : Q = 10 : 30 = 1 : 3.'],
      check: '1 kg of P (0.2 kg copper) + 3 kg of Q (1.8 kg copper) = 2 kg copper in 4 kg = 50% ✓.',
    },
    {
      id: 'csat-2024-A-016', answer: 'a', level: 'Hard', tool: 'cross',
      notice: 'Water costs nothing. Selling the mixture at honey’s price must give a 20% gain.',
      steps: ['Say 1 litre of honey costs ₹1. Take 100 litres of honey: cost ₹100.', 'To gain 20%, you must sell ₹120 worth.', 'At ₹1 a litre, that is 120 litres of mixture.', 'So add 20 litres of water: 20% of the honey.'],
      check: 'The gain comes only from the free water, so water = 20% of honey.',
    },
    {
      id: 'csat-2020-A-018', answer: 'a', level: 'Hard', tool: 'cross',
      notice: 'The English row gives the overall average, which tells you how many girls there are compared with boys. Use it for Hindi.',
      steps: ['English: girls 9, boys 8, overall 8.8.', 'Distances: girls 0.2 away, boys 0.8 away. So girls : boys = 0.8 : 0.2 = 4 : 1.', 'Hindi: (4 × 8 + 1 × 7) ÷ 5 = 39 ÷ 5 = 7.8.'],
      check: 'The same students sit both papers, so the girl : boy ratio is the same in both columns.',
    },
    {
      id: 'csat-2024-A-029', answer: 'a', level: 'Hard', tool: 'ages',
      notice: '“n years back I was as old as you are now”: n is exactly the age difference.',
      steps: ['Let the father be F and the son S. Then n = F − S.', 'Son n years back: S − n = S − (F − S) = 2S − F.', '“My age is four times your age n years back”: F = 4(2S − F), so 5F = 8S, and F : S = 8 : 5.', 'F + S = 130 = 13 parts, one part = 10. F = 80, S = 50.', 'Difference: 30 years.'],
      check: '30 years ago the father was 50, the son’s age now ✓. The son was 20, and 4 × 20 = 80 ✓.',
    },
  ],

  traps: [
    ['Averaging averages', 'Two groups of different sizes: weight them, don’t just take the middle.'],
    ['Forgetting to fix the total', 'For a misread mark, change the total, then divide again.'],
    ['Ignoring the second removal', 'In replacement questions, the mixture taken out the second time also contains B.'],
    ['Changing the age difference', 'Ages move together; the gap never changes.'],
    ['Using extra data', 'Some questions give facts you don’t need (men and girls in the weights question). Use only what the question asks for.'],
  ],
  speed: 'With totals and the cross method, most of these take about a minute. If you are writing three equations, look for the shortcut.',
}
