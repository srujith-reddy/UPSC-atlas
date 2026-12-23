// Lesson: time and work, pipes and tanks. Format: see ./index.js.

export default {
  title: 'Time and work, pipes and tanks',
  intro: 'Work questions feel hard because of fractions like 1/8 + 1/12. A simple trick removes them: imagine the job has a convenient number of units (the LCM of the days). Then each person just does a whole number of units per day. This lesson builds everything on that trick.',

  basics: [
    {
      h: 'Work per day',
      text: [
        'If A finishes a job in 10 days, A does 1/10 of the job each day.',
        'If B finishes it in 15 days, B does 1/15 a day.',
        'Working together, they add: 1/10 + 1/15 = 3/30 + 2/30 = 5/30 = 1/6 of the job a day. So together they take 6 days.',
      ],
      check: { q: 'A takes 4 days, B takes 12 days. Together?', a: '1/4 + 1/12 = 3/12 + 1/12 = 4/12 = 1/3 a day. 3 days.' },
    },
    {
      h: 'The units trick: no fractions',
      text: [
        'Same example: A takes 10 days, B takes 15 days. Pretend the job is 30 units (the LCM of 10 and 15).',
        'A does 30 ÷ 10 = 3 units a day. B does 30 ÷ 15 = 2 units a day. Together 5 units a day.',
        'Days together = 30 ÷ 5 = 6. Same answer, no fractions.',
      ],
      check: { q: 'A: 6 days, B: 8 days, C: 12 days. Together?', a: 'Job = 24 units. A 4, B 3, C 2 a day = 9 a day. 24 ÷ 9 = 2⅔ days.' },
    },
    {
      h: 'Percentages and parts of the job',
      text: [
        'If X does 20% of a job in 8 days, X would do 100% in 8 × 5 = 40 days.',
        'If someone does 3/4 of a job in 12 days, the whole job takes 12 ÷ 3/4 = 16 days.',
        'Always turn “part of the job in some days” into “whole job in how many days” first.',
      ],
      check: { q: 'Y does 25% of a job in 6 days. Whole job?', a: '6 × 4 = 24 days.' },
    },
    {
      h: 'More workers, fewer days',
      text: [
        'Men × days = total work (in man-days). 10 men in 12 days = 120 man-days.',
        'So 15 men would take 120 ÷ 15 = 8 days. Double the men, half the days.',
        'Food works the same way: food for 1,000 soldiers for 30 days = 30,000 soldier-days.',
      ],
      check: { q: '8 workers finish in 15 days. How many workers to finish in 10 days?', a: '8 × 15 = 120 worker-days. 120 ÷ 10 = 12 workers.' },
    },
    {
      h: 'Pipes and tanks',
      text: [
        'A pipe that fills is a worker doing positive work. A pipe that empties is a worker doing negative work.',
        'A fills in 20 minutes, B empties in 30 minutes. Tank = 60 units: A +3 a minute, B −2 a minute. Together +1 a minute: 60 minutes to fill.',
      ],
      check: { q: 'A fills in 12 min, B fills in 6 min. Both open?', a: 'Tank 12 units: A 1, B 2 a minute = 3. 12 ÷ 3 = 4 minutes.' },
    },
  ],

  spot: {
    routine: [
      'Turn every “part of the job” into “whole job in n days”.',
      'Take the job as the LCM of all the days. Find units per day for each person.',
      'If people work in turns, work out one full round, then count rounds.',
      'If the number of workers changes, use man-days.',
    ],
    cues: [
      ['“A can do it in 10 days, B in 15, together?”', 'Units trick', 'units'],
      ['“20% of the work in 8 days”, “1/3 of the work in 6 days”', 'Part to whole job', 'part'],
      ['“more men”, “soldiers joined”, “food for”', 'Man-days', 'man-days'],
      ['“A works on Monday, B on Tuesday …”, “one at a time”', 'Work in rounds', 'rounds'],
      ['“worked together for n days, then one left”', 'Units done, units left', 'leave'],
      ['“pipes fill … another empties”', 'Pipes as plus and minus workers', 'units'],
    ],
  },

  tools: [
    {
      id: 'units', name: 'Units trick',
      when: 'Each person’s (or pipe’s) time for the whole job is known.',
      steps: ['Total work = LCM of everyone’s days.', 'Units a day for each = total ÷ their days.', 'Add the units of those working together (subtract for emptying pipes).', 'Time = total units ÷ units a day.'],
      eg: 'A 12 days, B 18 days: work = 36. A 3, B 2 a day. Together 5: 36 ÷ 5 = 7.2 days.',
    },
    {
      id: 'part', name: 'Part to whole job',
      when: 'Someone does a fraction or a percentage of the job in some days.',
      steps: ['Whole job time = days ÷ fraction done.', '20% in 8 days → 8 ÷ 0.2 = 40 days.', 'Then use the units trick.'],
      eg: '2/5 of a job in 6 days → whole job in 6 ÷ 2/5 = 15 days.',
    },
    {
      id: 'man-days', name: 'Man-days',
      when: 'The number of workers (or eaters) changes.',
      steps: ['Total work = workers × days.', 'New days = total work ÷ new workers.', 'If time is already used, subtract the man-days used first.'],
      eg: '20 men, 30 days. After 10 days, 10 more men join. Left: 20 × 20 = 400 man-days. With 30 men: 400 ÷ 30 ≈ 13.3 days.',
    },
    {
      id: 'rounds', name: 'Work in rounds',
      when: 'People take turns, one a day (or one an hour).',
      steps: ['Use the units trick.', 'Add one round of turns.', 'Count full rounds until the work is nearly done.', 'Then go turn by turn for the last part. Note the day of the week if asked.'],
      eg: 'A 3 units/day, B 2 units/day, taking turns, job 12 units: rounds of 5. After 2 rounds (4 days): 10. Day 5 (A): 13 ≥ 12, done on day 5.',
    },
    {
      id: 'leave', name: 'Units done, units left',
      when: 'Some people leave or join partway.',
      steps: ['Use the units trick.', 'Units left after the change = what the remaining worker did (units a day × days).', 'Units done before = total − units left.', 'Days before = units done ÷ (team’s units a day).'],
      eg: 'Job 30 units. A and B together do 5 a day; then A leaves and B (2 a day) finishes in 5 days (10 units). Before: 20 units ÷ 5 = 4 days together.',
    },
  ],

  ladder: [
    {
      id: 'csat-2015-A-053', answer: 'b', level: 'Easy', tool: 'units',
      notice: 'Two pipes with full-tank times: the units trick.',
      steps: ['Tank = LCM of 20 and 30 = 60 units.', 'A: 3 units a minute. B: 2 units a minute.', 'Together: 5 a minute. 60 ÷ 5 = 12 minutes.'],
      check: '25 minutes (the average) is the trap. Two pipes together are always faster than the faster pipe alone.',
    },
    {
      id: 'csat-2020-A-071', answer: 'a', level: 'Easy', tool: 'part',
      notice: 'Parts of the work in some days: turn them into whole-job times.',
      steps: ['X: 20% in 8 days → whole job in 40 days.', 'Y: 25% in 6 days → whole job in 24 days.', 'Job = 120 units. X: 3 a day, Y: 5 a day. Together 8 a day.', '40% of the job = 48 units. 48 ÷ 8 = 6 days.'],
      check: 'Together the whole job takes 15 days; 40% of 15 = 6 ✓.',
    },
    {
      id: 'csat-2021-A-080', answer: 'd', level: 'Easy', tool: 'part',
      notice: '7/8 of the job in 21 days: find the whole-job time first.',
      steps: ['Whole job: 21 ÷ 7/8 = 24 days.', 'The job grows by 50%: it now takes 24 × 1.5 = 36 days.', 'He has worked 21 days, so 36 − 21 = 15 more days.'],
      check: '“How many more days” means subtract the 21 days already worked.',
    },
    {
      id: 'csat-2016-A-060', answer: 'c', level: 'Medium', tool: 'part',
      notice: 'Together 60% in 4 days, then Shyam alone does the other 40% in 8 days. Find each speed.',
      steps: ['Together: 60% in 4 days = 15% a day.', 'Shyam alone: 40% in 8 days = 5% a day.', 'Ram = 15% − 5% = 10% a day.', 'Ram alone: 100% ÷ 10% = 10 days.'],
      check: 'Working in percent per day is the units trick with 100 units.',
    },
    {
      id: 'csat-2024-A-007', answer: 'c', level: 'Medium', tool: 'man-days',
      notice: 'Same work, fewer days: more men. Men × days stays the same.',
      steps: ['Men × 6k = new men × 5k.', 'New men = old men × 6/5 = old men × 1.2.', 'A 20% increase.'],
      check: 'The k cancels. Don’t try to find it.',
    },
    {
      id: 'csat-2013-A-064', answer: 'd', level: 'Medium', tool: 'man-days',
      notice: 'Food lasts a number of soldier-days. Soldiers double partway.',
      steps: ['Food: 1,000 soldiers × 30 days.', 'After 10 days, food left for 1,000 soldiers for 20 days = 20,000 soldier-days.', 'Now 2,000 soldiers: 20,000 ÷ 2,000 = 10 days.'],
      check: 'Doubling the eaters halves the days left: 20 → 10 ✓.',
    },
    {
      id: 'csat-2016-A-076', answer: 'd', level: 'Medium', tool: 'part',
      notice: 'Four people, each with part of the job in some days. Turn all into whole-job times and compare.',
      steps: ['W: 25% in 30 days → 120 days.', 'X: 1/4 in 10 days → 40 days.', 'Y: 40% in 40 days → 100 days.', 'Z: 1/3 in 13 days → 39 days.', 'Z is fastest.'],
      check: 'X (40 days) and Z (39 days) are close. Work each out fully.',
    },
    {
      id: 'csat-2022-A-057', answer: 'd', level: 'Medium', tool: 'man-days',
      notice: 'Men and women swap numbers. Without knowing how a man’s work compares with a woman’s, you can’t say.',
      steps: ['24 men + 12 women take 30 days.', '12 men + 24 women: fewer men, more women.', 'If a man works faster, it takes longer than 30 days. If a woman works faster, less. If equal, 30 days.', 'No ratio is given, so the data is not enough.'],
      check: 'Before calculating, ask: does the question give everything needed?',
    },
    {
      id: 'csat-2023-A-020', answer: 'a', level: 'Hard', tool: 'rounds',
      notice: 'One person a day in turns: units trick, then count rounds.',
      steps: ['Job = LCM of 8, 16, 12 = 48 units. A 6, B 3, C 4 units a day.', 'One round (Mon–Wed): 13 units.', 'After 3 rounds (9 days): 39 units. Day 10 (A): 45. Day 11 (B): 48. Done on day 11.', 'Day 1 is Monday, so day 8 is Monday and day 11 is Thursday.', 'Statement 1 (Thursday) is true; statement 2 (10 days) is false.'],
      check: 'The turns keep going through the weekend, so just count days.',
    },
    {
      id: 'csat-2025-A-059', answer: 'b', level: 'Hard', tool: 'leave',
      notice: 'All three work, then two quit and Y finishes. Find how much Y did alone, and the rest was the team’s.',
      steps: ['Whole-job times: X 18 days (1/3 in 6), Y 24 days, Z 16 days (3/4 in 12).', 'Job = LCM of 18, 24, 16 = 144 units. X 8, Y 6, Z 9 a day. Together 23.', 'Y alone for 8⅔ days: 6 × 26/3 = 52 units.', 'Before that: 144 − 52 = 92 units at 23 a day = 4 days.'],
      check: 'n = 4: 4 × 23 = 92, plus 52 = 144 ✓.',
    },
  ],

  traps: [
    ['Adding days instead of speeds', 'Two people together never take the average of their times. Add the work per day.'],
    ['Using part-times as whole-times', '“20% in 8 days” means 40 days for the whole job, not 8.'],
    ['Forgetting work already done', 'For “how many more days” or “after 10 days”, subtract what is already done.'],
    ['Answering without enough data', 'Men and women with no ratio between them: the answer can’t be found.'],
    ['Emptying pipes as positive', 'A pipe that empties subtracts units.'],
  ],
  speed: 'With the units trick, most work questions take 60 to 90 seconds. Pick the LCM quickly; any common multiple works if the LCM isn’t obvious.',
}
