// Fuller explanations for the time and work lesson. Format: see ../index.js.

export default {
  tools: {
    units: {
      why: '“A takes 12 days” is hard to add to “B takes 18 days”. But if the job is 36 bricks to lay, then A lays 3 a day and B lays 2 a day, and those you can add. The number of bricks is our choice, so choose one that divides exactly.',
      steps: [
        'Any common multiple works. The LCM keeps the numbers small.',
        'Someone who takes more days does fewer units a day.',
        'A pipe that empties the tank works against the others, so its units are taken away.',
        'The more people work, the fewer days it takes. The answer must be less than the fastest person’s time.',
      ],
      words: [
        'We may choose the size of the job. Pick a number that both 12 and 18 divide exactly, so that there are no fractions. That is the LCM.',
        'So say the job is 36 small units.',
        'A finishes 36 units in 12 days, so A does 3 a day.',
        'B finishes the same 36 units in 18 days, so B does 2 a day.',
        'Together they do 3 + 2 = 5 units a day. Total units ÷ units a day = days.',
      ],
      more: {
        q: 'A tap fills a tank in 6 hours. A leak empties it in 9 hours. How long does it take to fill with both open?',
        paper: [
          { lcm: [6, 9], why: 'Choose a tank size that both 6 and 9 divide.' },
          ['tank = 18 units', 'The LCM is 18.'],
          ['18 ÷ 6 = 3', 'The tap brings in 3 units an hour.'],
          ['18 ÷ 9 = 2', 'The leak takes out 2 units an hour.'],
          ['{18/3 − 2} = 18', 'The leak works against the tap, so subtract. Only 1 unit an hour stays in the tank.'],
          { ans: '18 hours' },
        ],
      },
      slip: 'Adding or averaging the days. 12 and 18 days don’t make 15. Two people together must be faster than the faster one alone.',
      try: {
        q: 'A takes 10 days and B takes 15 days. How long do they take together?',
        paper: [['job = 30 units', 'The LCM of 10 and 15.'], ['30 ÷ 10 = 3,  30 ÷ 15 = 2', 'Units a day for A and for B.'], ['{30/3 + 2} = 6', 'Add the units, because they work together.'], { ans: '6 days' }],
        a: '6 days.',
      },
    },
    part: {
      why: 'If a person works at the same pace, the days and the work grow together. A fifth of the job takes a fifth of the time. So come down to one easy piece, then go up to the whole.',
      steps: [
        'Going through one small part is easier than dividing by a fraction.',
        '20% is one fifth of the job, so the whole takes 5 times as long.',
        'Once everyone’s time for the full job is known, choose the LCM and go on.',
      ],
      words: [
        'Write what is given: two fifths take 6 days.',
        'Halve both sides to reach one fifth.',
        'The whole job is five fifths, so multiply by 5.',
      ],
      more: {
        q: 'Asha does 30% of a job in 9 days. How long does the whole job take?',
        paper: [
          ['30% → 9 days', 'Write what is given.'],
          ['10% → 3 days', 'Divide both sides by 3 to reach an easy step.'],
          ['100% → 30 days', 'The whole job is ten of these.'],
          { ans: '30 days' },
        ],
      },
      slip: 'Multiplying the days by the fraction. The whole job must take longer than a part of it.',
      try: {
        q: '3/4 of a wall takes 12 days. How long does the whole wall take?',
        paper: [['{1/4} → 4 days', 'Three quarters take 12 days, so one quarter takes 12 ÷ 3.'], ['{4/4} → 16 days', 'Four quarters make the whole.'], { ans: '16 days' }],
        a: '16 days.',
      },
    },
    'man-days': {
      why: 'Think of the job as plates of food. 20 men for 30 days need 600 plates, one each day. If more men come, the plates finish sooner. The number of plates does not change, only how fast they go.',
      steps: [
        'This is the size of the job. It stays the same whoever does it.',
        'More workers, fewer days.',
        'Count what is left, not what was there in the beginning.',
      ],
      words: [
        '10 days are over, so the 20 men still had 20 days of work left. That is 20 × 20 = 400 man-days.',
        '10 more men join, so now 30 men share this work.',
        'Work left ÷ men = days.',
      ],
      more: {
        q: '12 workers can build a wall in 15 days. How many workers are needed to build it in 9 days?',
        paper: [
          ['12 × 15 = 180', 'The size of the job in man-days.'],
          ['{180/9} = 20', 'The job stays the same. Divide it by the days we have.'],
          { ans: '20 workers' },
        ],
      },
      slip: 'Thinking that more men take more days. If your answer goes the wrong way, you have multiplied where you should divide.',
      try: {
        q: 'Food lasts 40 people for 12 days. How long will it last 60 people?',
        paper: [['40 × 12 = 480', 'The food, counted in one-person days.'], ['480 ÷ 60 = 8', 'Share it among 60 people.'], { ans: '8 days' }],
        a: '8 days.',
      },
    },
    rounds: {
      why: 'When people take turns, the work grows in a pattern that repeats. One full round always adds the same amount. So jump ahead by full rounds, and count carefully only near the end.',
      steps: [
        'Find the units a day of each person first.',
        'If A does 3 and B does 2, a round of two days adds 5.',
        'Stop just before the total. Don’t go past it.',
        'The person who finishes may need only a part of the day. That day is still counted.',
      ],
      words: [
        'Write the days in a row, with whose turn it is. Below, keep adding the work: 3, then + 2 = 5, then + 3 = 8, and so on.',
        'The job is 12 units. After day 4 only 10 are done, and during day 5 it goes past 12. So it is finished on day 5.',
      ],
      more: {
        q: 'P does 4 units a day and Q does 3. They take turns, P first. On which day is a 30-unit job done?',
        paper: [
          ['1 round: 4 + 3 = 7', 'One round is two days, one of each.'],
          ['4 rounds: 7 × 4 = 28', 'The most full rounds that fit into 30. That is 8 days.'],
          ['30 − 28 = 2', 'What is left for day 9. It is P’s turn, and P can do 4, so it gets done.'],
          { ans: 'day 9' },
        ],
      },
      slip: 'Using the “together” method. When they take turns, only one works each day, so don’t add their speeds for one day.',
      try: {
        q: 'A does 2 units a day and B does 1. They take turns, A first. When is a 9-unit job done?',
        paper: [['3 rounds: 3 × 3 = 9', 'One round adds 2 + 1 = 3 units. Three rounds make exactly 9.'], ['3 × 2 = 6', 'Each round has two days.'], { ans: 'at the end of day 6' }],
        a: 'Day 6.',
      },
    },
    leave: {
      why: 'The whole job is made of two parts: what they did together and what one person did alone. If you know one part, the other is what is left. So start from the part where everything is given, which is usually the end.',
      steps: [
        'Choose the size of the job and find everyone’s units a day.',
        'You know the person and the days, so this part can be worked out.',
        'What is left was done by the whole team.',
        'The team’s speed is the sum of everyone who was working then.',
      ],
      words: [
        'Start from the end, where only B worked. We know B’s speed and days, so multiply.',
        'The rest of the 30 units was done when both were working.',
        'Together they do 5 units a day, so divide to get the days.',
      ],
      more: {
        q: 'A takes 10 days and B takes 15 days for a job. A works alone for 4 days, and then B finishes it. How long does B work?',
        paper: [
          ['job = 30 units: A 3, B 2 a day', 'The LCM of 10 and 15 is 30. So A does 30 ÷ 10 = 3 a day and B does 2.'],
          ['3 × 4 = 12', 'What A did in 4 days.'],
          ['30 − 12 = 18', 'What is left for B.'],
          ['18 ÷ 2 = 9', 'B does 2 units a day.'],
          { ans: '9 days' },
        ],
      },
      slip: 'Giving the days of the wrong part. Read again: does the question ask for the days together, the days alone, or the total?',
      try: {
        q: 'A and B do 7 units a day together. A does 4. They work together for 3 days on a 30-unit job, and then A leaves. How long does B need?',
        paper: [['30 − 7 × 3 = 9', 'Take away what they did together.'], ['7 − 4 = 3', 'B’s units a day.'], ['9 ÷ 3 = 3', 'The work left ÷ B’s speed.'], { ans: '3 days' }],
        a: '3 days.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'In one day A does a quarter of the job, and B does a twelfth.',
      'Together they do a third each day. So it takes 3 days.',
    ],
    '1c': [
      'Find a number that 6, 8 and 12 all divide. This keeps fractions away.',
      'Think of the job as 24 small units.',
      'A’s units in a day.',
      'B’s units in a day.',
      'C’s units in a day.',
      'Working together, their units add up.',
      'All the units ÷ units in a day.',
    ],
    '2c': [
      'Write what is given.',
      'The whole is 4 times 25%, so it takes 4 times as long.',
    ],
    '3c': [
      'This is the size of the job, in days of one worker.',
      'The same job has to fit into 10 days.',
    ],
    '4c': [
      'Take a tank that both 12 and 6 divide.',
      'A’s units in a minute.',
      'B’s units in a minute.',
      'The whole tank ÷ what both fill in a minute.',
    ],
  },

  why: {
    'csat-2015-A-053': [
      'The size of the tank is not given, so we may choose it. Take a number that both 20 and 30 divide: the LCM.',
      'So say the tank holds 60 units.',
      'A fills 60 units in 20 minutes, so A brings in 3 a minute.',
      'B fills the same tank in 30 minutes, so B brings in 2 a minute.',
      'Both are open, so 5 units come in every minute. Tank ÷ units a minute = 12 minutes: option (b).',
    ],
    'csat-2020-A-071': [
      '20% is one fifth of the job. If a fifth takes 8 days, the whole takes 5 times as long.',
      '25% is a quarter. So the whole job takes Y 4 times 6 days.',
      'Now it is the usual question. Choose a job size that both 40 and 24 divide.',
      'The LCM is 120, so say the job is 120 units.',
      'X’s units a day.',
      'Y’s units a day.',
      'The question does not ask for the whole job. It asks for 40% of it, which is 48 units.',
      'Together they do 8 units a day: option (a).',
    ],
    'csat-2021-A-080': [
      'Write what is given: seven eighths take 21 days.',
      'Divide both sides by 7 to reach one eighth.',
      'The whole job is eight eighths, so it takes 24 days.',
      'The job itself becomes 50% bigger, so the time also becomes 50% more.',
      'He has already worked for 21 days. “How many more” means take them away: option (d).',
    ],
    'csat-2016-A-060': [
      'Count the work in percent. Together they do 60% in 4 days, so 60 ÷ 4 = 15% a day.',
      'Shyam alone does the other 40% in 8 days, so 40 ÷ 8 = 5% a day.',
      'Together is Ram + Shyam. Take Shyam away, and Ram does 10% a day.',
      'The whole job is 100%, so Ram alone needs 10 days: option (c).',
    ],
    'csat-2024-A-007': [
      'Men × days is the size of the job, and it is the same job both times. M is the number of men now, N the new number.',
      'Divide both sides by 5k. The k cancels, and 6/5 is left.',
      '6/5 means 6 men in place of every 5.',
      '1 extra man on every 5 men is 20%: option (c). Compare with the old number, 5, because the question asks for the increase.',
    ],
    'csat-2013-A-064': [
      'After 10 days, food for 20 days was left for 1000 soldiers. Count it in one-soldier days: 20000.',
      '1000 more soldiers come, so 2000 have to share it.',
      'Food left ÷ soldiers = days: option (d).',
    ],
    'csat-2016-A-076': [
      'Each one did a different part, so the days can’t be compared yet. Find the days for the whole job. 25% is a quarter, so × 4. 40% goes into 100% two and a half times, so × 2.5. A third, so × 3. The fewest days wins: Z with 39, just before X with 40. Option (d).',
    ],
    'csat-2022-A-057': [
      'Write the given fact in short: M for a man, W for a woman.',
      'Write what is asked. 12 men have been replaced by 12 women.',
      'So it depends on who works faster. If a man is faster, the new team is slower.',
      'If a woman is faster, the new team is faster.',
      'If they are equal, nothing changes. The question never compares a man with a woman, so nothing can be said: option (d).',
    ],
    'csat-2023-A-020': [
      'Choose a job size that 8, 16 and 12 all divide.',
      'The LCM is 48, so say the job is 48 units.',
      '48 ÷ 8 = 6, 48 ÷ 16 = 3 and 48 ÷ 12 = 4.',
      'They take turns, one a day. So one round is 3 days and adds 13 units.',
      'Three rounds give 39 units in 9 days. A fourth round would go past 48, so stop here.',
      'Now go day by day. Day 10 is A’s turn: 39 + 6 = 45. Day 11 is B’s turn, and B does the last 3 units.',
      'Day 1 is a Monday. Every 7 days it is Monday again, so day 8 is a Monday. Then day 11 is a Thursday.',
      'It ends on a Thursday, so statement 1 is right. It takes 11 days and not 10, so statement 2 is wrong. Option (a).',
    ],
    'csat-2025-A-059': [
      'A third takes X 6 days, so the whole takes 3 times that.',
      'A third takes Y 8 days, so again × 3.',
      'Three quarters take Z 12 days. A quarter takes 4, so the whole takes 16. That is the same as × 4/3.',
      'Choose a job size that 18, 24 and 16 all divide.',
      'The LCM is 144, so say the job is 144 units.',
      'Divide the job by each one’s days: 144 ÷ 18 = 8, 144 ÷ 24 = 6 and 144 ÷ 16 = 9.',
      'All three work together at first, so add their units.',
      'Start from the end, where only Y worked: 8 2/3 days at 6 units a day.',
      'The rest was done by all three together.',
      'Units ÷ units a day gives the days together: option (b).',
    ],
  },
}
