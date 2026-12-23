// Lesson: clocks and calendars. Format: see ./index.js.

export default {
  title: 'Clocks and calendars',
  intro: 'Clocks and calendars run on a few fixed numbers. For clocks: the minute hand moves 6° a minute, the hour hand 0.5° a minute. For calendars: 7 days a week, so only the remainder after dividing by 7 matters. Learn these and every question becomes a short sum.',

  basics: [
    {
      h: 'How fast the hands move',
      text: [
        'A full circle is 360°. The minute hand goes round in 60 minutes: 6° a minute.',
        'The hour hand goes round in 12 hours: 30° an hour, which is 0.5° a minute.',
        'So the minute hand gains 5.5° a minute on the hour hand.',
      ],
      check: { q: 'How far does the hour hand move in 20 minutes?', a: '20 × 0.5 = 10°.' },
    },
    {
      h: 'The angle at any time',
      text: [
        'Angle = |30 × H − 5.5 × M|, where H is the hour and M the minutes. If it is more than 180°, take 360 minus it.',
        'Example: 3:20. 30 × 3 = 90, 5.5 × 20 = 110. Angle = 20°.',
      ],
      check: { q: 'Angle at 2:30?', a: '|60 − 165| = 105°.' },
    },
    {
      h: 'When the hands meet',
      text: [
        'The hands meet every 720/11 minutes, which is 65 5/11 minutes (about 65.5). Not every 60 minutes.',
        'So in 12 hours they meet 11 times, not 12. Between 11 and 1 they meet only once, at 12:00.',
      ],
      check: { q: 'How many times do the hands meet in a full day?', a: '22 times.' },
    },
    {
      h: 'Odd days: the remainder after 7',
      text: [
        'Days of the week repeat every 7. So for any number of days, only the remainder after dividing by 7 matters. This remainder is called “odd days”.',
        'A normal year has 365 days = 52 weeks + 1 day. A leap year has 2 odd days.',
        'Example: 1 Jan 2025 was a Wednesday. 2025 is a normal year, so 1 Jan 2026 is one day later: Thursday.',
      ],
      table: [
        ['Normal year', '1 odd day'],
        ['Leap year', '2 odd days'],
        ['Month of 31 / 30 / 29 / 28 days', '3 / 2 / 1 / 0 odd days'],
      ],
      check: { q: 'Today is Monday. What day is it after 100 days?', a: '100 ÷ 7 leaves 2. Monday + 2 = Wednesday.' },
    },
    {
      h: 'Leap year rule',
      text: [
        'A year is a leap year if it divides by 4. Century years (1900, 2100) must divide by 400. So 2000 was a leap year, 2100 will not be.',
      ],
      check: { q: 'Is 2100 a leap year?', a: 'No. It is a century year not divisible by 400.' },
    },
  ],

  spot: {
    routine: [
      'Clock angle: use |30H − 5.5M|.',
      'Hands meeting or opposite: use the 5.5° a minute gain.',
      'Day of the week: count the days, divide by 7, use the remainder.',
      'Same calendar: add up odd days year by year until the total is a multiple of 7 (and the leap status matches).',
    ],
    cues: [
      ['“angle between the hands at 4:25”', 'Angle formula', 'angle'],
      ['“how many times do the hands coincide”, “at what time are they opposite”', 'The 5.5° gain', 'gain'],
      ['“If today is …, which day is …”', 'Odd days', 'odd'],
      ['“Which year has the same calendar as …”', 'Odd days by year', 'years'],
      ['A clock gains or loses minutes', 'Proportion of gain', 'fast'],
    ],
  },

  tools: [
    {
      id: 'angle', name: 'Angle formula',
      when: 'Angle at a given time.',
      steps: ['Angle = |30H − 5.5M|.', 'If more than 180°, use 360 − angle.'],
      eg: '9:15: |270 − 82.5| = 187.5 → 360 − 187.5 = 172.5°.',
    },
    {
      id: 'gain', name: 'The 5.5° gain',
      when: 'When hands meet, are opposite, or at a given angle.',
      steps: ['At H o’clock, the minute hand is 30H° behind.', 'To meet: it must gain 30H° at 5.5° a minute: 30H ÷ 5.5 minutes past H.', 'To be opposite: gain 30H ± 180.'],
      eg: 'Meet after 2:00: 60 ÷ 5.5 = 10 10/11 minutes past 2.',
    },
    {
      id: 'odd', name: 'Odd days',
      when: 'Day of the week after some days.',
      steps: ['Count the days between the two dates.', 'Divide by 7: the remainder is how many days to move forward.'],
      eg: 'From 1 March to 1 May: 31 + 30 = 61 days. 61 ÷ 7 leaves 5. Five days later in the week.',
    },
    {
      id: 'years', name: 'Odd days by year',
      when: 'Same calendar, or day of a date years away.',
      steps: ['Each normal year adds 1, each leap year adds 2.', 'Keep adding until the total is a multiple of 7.', 'For the same calendar, the new year must also be leap if the old one was, and normal if it was normal.'],
      eg: 'Same calendar as 2021: 2021 +1, 2022 +1, 2023 +1, 2024 +2, 2025 +1, 2026 +1 = 7. 2027 is normal like 2021, so 2027 has the same calendar.',
    },
    {
      id: 'fast', name: 'Proportion of gain',
      when: 'A clock runs fast or slow.',
      steps: ['Find how much it gains per hour of real time.', 'Shown time = real time × (1 + gain rate).', 'Work back from the shown time.'],
      eg: 'Gains 6 minutes a day: in 12 real hours it shows 12 hours 3 minutes.',
    },
  ],

  ladder: [
    {
      id: 'csat-2024-A-040', answer: 'c', level: 'Easy', tool: 'angle',
      notice: 'Angle at a set time: the formula.',
      steps: ['30 × 4 = 120. 5.5 × 25 = 137.5.', 'Angle = 17.5°.'],
      check: 'The minute hand is at 150°, the hour hand at 120 + 12.5 = 132.5°. Difference 17.5° ✓.',
    },
    {
      id: 'csat-2021-A-048', answer: 'a', level: 'Easy', tool: 'odd',
      notice: 'Find a date you know and count odd days.',
      steps: ['Anchor: 10 October 2021 was a Sunday (the day of this exam).', '2022, 2023 are normal (+1 each), 2024 leap (+2), 2025, 2026 normal (+1 each); and 10 Oct 2027 crosses Feb 2027 (normal, +1).', 'Total from Oct 2021 to Oct 2027: 1 + 1 + 2 + 1 + 1 + 1 = 7. A multiple of 7.', 'So 10 October 2027 is also a Sunday.'],
      check: 'Each year adds the odd days of the February it crosses. 2024 is the only leap year crossed.',
    },
    {
      id: 'csat-2019-A-059', answer: 'd', level: 'Easy', tool: 'years',
      notice: 'Same calendar: add odd days year by year from 2009.',
      steps: ['2009 +1, 2010 +1, 2011 +1, 2012 +2, 2013 +1, 2014 +1 = 7.', 'So 2015 starts on the same day as 2009.', '2009 and 2015 are both normal years. Same calendar: 2015.'],
      check: 'Count the odd days of each year from 2009 up to 2014, not including 2015.',
    },
    {
      id: 'csat-2024-A-038', answer: 'c', level: 'Medium', tool: 'years',
      notice: 'Same method, but a leap year falls in between.',
      steps: ['2025 +1, 2026 +1, 2027 +1, 2028 +2, 2029 +1, 2030 +1 = 7.', '2031 starts on the same day as 2025. Both are normal years.', 'Same calendar: 2031.'],
      check: '2029 is too early: the total by then is only 5.',
    },
    {
      id: 'csat-2023-A-049', answer: 'a', level: 'Medium', tool: 'odd',
      notice: 'A huge number. Only its remainder after 7 matters, and today counts as day 1.',
      steps: ['10 ÷ 7 leaves 3. Powers of 10 leave 3, 2, 6, 4, 5, 1, then repeat every 6.', '10¹⁰: 10 ÷ 6 leaves 4, so the remainder is the 4th in the cycle: 4.', 'Today (Sunday) is day 1, so day N is N − 1 days later. (4 − 1) = 3 days after Sunday: Wednesday.'],
      check: '“Exactly on the 10¹⁰th day” counts today as the first day. That’s why we move N − 1.',
    },
    {
      id: 'csat-2022-A-007', answer: 'd', level: 'Medium', tool: 'years',
      notice: 'A far-off date. Every 28 years the calendar repeats (in the same century).',
      steps: ['2099 − 28 − 28 − 28 = 2015. So June 2099 has the same days as June 2015.', '7 June 2015 was a Sunday.', 'So 7 June 2099 is a Sunday.'],
      check: 'The 28-year rule works only if no century non-leap year (like 2100) falls in between. 2015 to 2099 is fine.',
    },
    {
      id: 'csat-2021-A-057', answer: 'd', level: 'Medium', tool: 'gain',
      notice: 'Opposite hands: the angle is 180°. Start from the angle at 7:00.',
      steps: ['At 7:00 the angle is 210°, which is 150° the short way.', 'To reach 180°, the hands must close 30° of the 210° gap: 30 ÷ 5.5 ≈ 5.45 minutes.', 'So at about 7:05 and a half. Between 7:05 and 7:10.'],
      check: '210 − 5.5 × 5.45 ≈ 180 ✓.',
    },
    {
      id: 'csat-2024-A-037', answer: 'a', level: 'Hard', tool: 'gain',
      notice: 'Meetings happen every 65 5/11 minutes. Between 11 and 1 there is only one (at 12:00).',
      steps: ['Meetings in this period: about 10:54, 12:00 and 1:05.', 'There is none between 11:00 and 12:00 except at 12:00 itself.', '3 times.'],
      check: 'The next one after 1:05 is about 2:11, after 2:00 p.m.',
    },
    {
      id: 'csat-2014-A-012', answer: 'c', level: 'Hard', tool: 'gain',
      notice: 'The hands are together. When are they together again?',
      steps: ['The minute hand must gain a full 360° on the hour hand.', 'At 5.5° a minute: 360 ÷ 5.5 = 65 5/11 minutes.', 'Nearest integer: 65.'],
      check: 'The answer doesn’t depend on it being 8 o’clock.',
    },
    {
      id: 'csat-2019-A-049', answer: 'a', level: 'Hard', tool: 'fast',
      notice: 'The clock gains 10 minutes per 24 real hours. Find the real time from the shown time.',
      steps: ['From Monday 8:00 a.m. to Wednesday 6:00 p.m. the clock shows 58 hours.', 'For 24 real hours, it shows 24 h 10 min = 1,450 minutes.', 'Real minutes = 58 × 60 × 1,440 ÷ 1,450 = 3,456 minutes = 57 h 36 min.', 'Monday 8:00 a.m. + 57 h 36 min = Wednesday 5:36 p.m.'],
      check: 'Rough check: in about 2.4 days it gains about 24 minutes. 6:00 − 0:24 = 5:36 ✓.',
    },
  ],

  traps: [
    ['Hands meeting every hour', 'They meet every 65 5/11 minutes: 11 times in 12 hours.'],
    ['Including the last year', 'For “same calendar”, add odd days of the years before the target year.'],
    ['Century leap years', '1900 and 2100 are not leap years; 2000 is.'],
    ['Counting today', 'Check whether “the nth day” counts today as day 1.'],
  ],
  speed: 'Most clock and calendar questions take under a minute with the formulas. Write the odd days year by year in a row; don’t do it in your head.',
}
