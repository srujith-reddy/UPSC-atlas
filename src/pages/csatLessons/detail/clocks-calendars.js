// Fuller explanations for the clocks and calendars lesson. Format: see ../index.js.

export default {
  tools: {
    angle: {
      why: 'The minute hand goes 360° in 60 minutes, so 6° a minute. The hour hand goes 30° in an hour, so half a degree a minute. At H o’clock the hour hand is at 30H. After M minutes the minute hand is at 6M and the hour hand has moved M/2 more. The difference is 30H − 5.5M.',
      steps: [
        'The two lines | | mean: take the bigger minus the smaller.',
        'There are two angles between the hands, and together they make 360°. We usually want the smaller one.',
      ],
      words: [
        'Draw the clock. At a quarter past nine, the hour hand is a little past 9.',
        '30° for each hour.',
        '5.5° for each minute.',
        'Take the smaller from the bigger. It is more than 180°, so this is the angle on the far side.',
        'The full circle is 360°, so the near side is what is left.',
      ],
      more: {
        q: 'What is the angle between the hands at 3:40?',
        paper: [
          { clock: [3, 40], why: 'Draw it. The hour hand is well past 3.' },
          ['30 × 3 = 90', '30° for each hour.'],
          ['5.5 × 40 = 220', '5.5° for each minute.'],
          ['220 − 90 = 130', 'Bigger minus smaller. It is under 180, so stop.'],
          { ans: '130°' },
        ],
      },
      slip: 'Thinking that the hour hand stays on the number. At 9:15 it has already moved 7.5° past the 9.',
      try: {
        q: 'What is the angle at 6:20?',
        paper: [['30 × 6 = 180', 'The hour part.'], ['5.5 × 20 = 110', 'The minute part.'], ['180 − 110 = 70', 'Bigger minus smaller.'], { ans: '70°' }],
        a: '70°.',
      },
    },
    gain: {
      why: 'It is a race on a round track. The minute hand is fast (6° a minute) and the hour hand is slow (0.5°). So the fast one closes in by 5.5° each minute. To know when they meet, divide the gap by 5.5.',
      steps: [
        'At 2:00 the hour hand is on the 2, which is 60° ahead.',
        'When the whole gap is gone, the hands are together.',
        'To be opposite, stop when 180° of gap is left, or go 180° past.',
      ],
      words: [
        'At 2:00 the minute hand is on 12 and the hour hand on 2. Each number is 30° apart, so the gap is 60°.',
        '6° − 0.5° = 5.5°. This is how much the gap shrinks each minute.',
        'Gap ÷ gain per minute = minutes. Multiply top and bottom by 2 to remove the decimal.',
      ],
      more: {
        q: 'When are the hands exactly opposite between 4:00 and 5:00?',
        paper: [
          ['at 4:00 the gap is 4 × 30 = 120', 'The hour hand is 120° ahead.'],
          ['120 + 180 = 300', 'The minute hand must catch up 120° and then go 180° ahead.'],
          ['{300/5.5} = {600/11}', 'Divide by the gain per minute. This is about 54.5.'],
          { ans: 'about 4:54½' },
        ],
      },
      slip: 'Dividing by 6 instead of 5.5. The hour hand also runs away slowly.',
      try: {
        q: 'When do the hands meet after 5:00?',
        paper: [['5 × 30 = 150', 'The gap at 5:00.'], ['{150/5.5} = {300/11}', 'About 27.3 minutes.'], { ans: 'about 27 min past 5' }],
        a: 'About 5:27.',
      },
    },
    odd: {
      why: 'After 7 days it is the same day again. So full weeks change nothing. Only the days left over after the full weeks matter, and these are called odd days.',
      steps: [
        'Leave out the first date and include the last one.',
        'Remainder 0: the same day. Remainder 1: the next day.',
      ],
      words: [
        'From 1 March to 1 April is 31 days, and from 1 April to 1 May is 30 days.',
        '61 days are 8 full weeks and 5 days more. Only the 5 matter.',
      ],
      more: {
        q: '15 August is a Saturday. What day is 2 October in the same year?',
        paper: [
          ['16 + 30 + 2 = 48', '16 days are left in August after the 15th, then 30 in September and 2 in October.'],
          ['48 = 7 × 6 + 6', '6 full weeks and 6 odd days.'],
          ['Sat + 6 = Fri', '6 days forward is the same as 1 day back.'],
          { ans: 'Friday' },
        ],
      },
      slip: 'Counting the first day as well. From Monday to Tuesday is 1 day, not 2.',
      try: {
        q: 'Today is Tuesday. What day will it be after 100 days?',
        paper: [['100 = 7 × 14 + 2', '14 full weeks and 2 days more.'], ['Tue + 2 = Thu', 'Only the 2 matter.'], { ans: 'Thursday' }],
        a: 'Thursday.',
      },
    },
    years: {
      why: 'A normal year is 365 days, which is 52 weeks and 1 day. So next year the same date falls one day later in the week. A leap year has one more day, so it moves two days. When the moves add up to 7, the week is back where it was.',
      steps: [
        '2024, 2028 and 2032 are leap years: they can be divided by 4.',
        'The calendar can repeat at 7 or 14.',
        'A leap year has 29 February, so it can’t match a normal year even if 1 January is the same day.',
      ],
      words: [
        'Write the years and what each adds. 2024 is a leap year, so it adds 2. Keep a running total until it reaches 7.',
        'The total reaches 7 at the end of 2026. So 1 January 2027 falls on the same day as 1 January 2021.',
        'Both are normal years, so the whole calendar is the same.',
      ],
      more: {
        q: '26 January 2023 was a Thursday. What day was 26 January 2025?',
        paper: [
          ['2023 → 2024: +1', '365 days between the two dates.'],
          ['2024 → 2025: +2', '29 February 2024 lies in between, so 366 days.'],
          ['1 + 2 = 3', 'Total odd days.'],
          ['Thu + 3 = Sun', 'Three days forward.'],
          { ans: 'Sunday' },
        ],
      },
      slip: 'Adding the leap day in the wrong year. It counts only if 29 February lies between the two dates.',
      try: {
        q: '1 May 2025 is a Thursday. What day is 1 May 2026?',
        paper: [['no 29 February between → +1', 'A normal gap of 365 days.'], { ans: 'Friday' }],
        a: 'Friday.',
      },
    },
    fast: {
      why: 'A fast clock is not wrong by a fixed amount. The error grows with time. If it gains 6 minutes in 24 hours, it gains 3 in 12 and 1 in 4. So find the error for one easy stretch and scale it.',
      steps: [
        '10 minutes in 24 hours means the clock shows 1450 minutes when only 1440 have passed.',
        'A fast clock always shows more time than has really passed.',
        'If the shown time is given, real time = shown time × 1440 ÷ 1450.',
      ],
      words: [
        'Write what is given.',
        'Half the time, so half the error.',
      ],
      more: {
        q: 'A clock loses 4 minutes every 24 hours. It is set right at 6 am on Monday. What does it show at 6 pm on Tuesday?',
        paper: [
          ['24 + 12 = 36 hours', 'From Monday 6 am to Tuesday 6 pm.'],
          ['24 h → 4 min slow', 'What is given.'],
          ['36 h → 6 min slow', 'One and a half times as long, so one and a half times the error.'],
          { ans: '5:54 pm' },
        ],
      },
      slip: 'Adding when you should take away. A fast clock is ahead, so the real time is earlier than it shows.',
      try: {
        q: 'A clock gains 2 minutes an hour. It is set right at 9 am. What does it show at 2 pm?',
        paper: [['5 × 2 = 10', '5 hours, 2 minutes each.'], { ans: '2:10 pm' }],
        a: '2:10 pm.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'The hour hand moves 30° in one hour, which is 60 minutes. So divide to get one minute.',
      '20 minutes, at half a degree each.',
    ],
    '1c': [
      'Draw it. The hour hand is half way between 2 and 3.',
      '30° for each full hour, and half a degree for each of the 30 minutes.',
      '6° for each minute.',
      'The angle is the difference of the two places.',
    ],
    '2c': [
      'They meet once in about 65 minutes, not 60. So in 12 hours there are only 11 meetings.',
      'A day has two rounds of 12 hours.',
    ],
    '3c': [
      'Every 7 days the same day comes again. So take out the full weeks, and only 2 days matter.',
      'Move two days forward from Monday.',
    ],
  },

  why: {
    'csat-2024-A-040': [
      'Draw the clock. The minute hand is on 5, and the hour hand is between 4 and 5. So the angle is small.',
      'The hour part: 30° for each hour.',
      'The minute part: 5.5° for each minute.',
      'Take the smaller from the bigger: option (c). It is small, as in the picture ✓.',
    ],
    'csat-2021-A-048': [
      'You need one date whose day you know. This paper was held on Sunday, 10 October 2021, the same date.',
      'From one 10 October to the next, the day moves by 1. If 29 February comes in between, it moves by 2. That happens only on the way to October 2024.',
      'Add all the moves.',
      '7 days is one full week, so it is the same day again: option (a).',
    ],
    'csat-2019-A-059': [
      'Write the years from 2009 with what each adds. 2012 is a leap year, so it adds 2. Stop when the total reaches 7.',
      'It reaches 7 after 2014 is over. So 2015 starts on the same day as 2009.',
      'Neither has a 29 February, so all the dates match: option (d).',
    ],
    'csat-2024-A-038': [
      'Write the years from 2025 with what each adds. 2028 is a leap year, so it adds 2.',
      'The total reaches 7 after 2030 is over. So 2031 starts on the same day as 2025.',
      'Neither is a leap year, so the whole calendar matches: option (c).',
    ],
    'csat-2023-A-049': [
      'Only the remainder after full weeks matters. 10¹⁰ is too big to divide, so look at smaller powers of 10.',
      'Each remainder is the one before × 10, divided by 7 again. 10 leaves 3, 30 leaves 2, 20 leaves 6, and so on.',
      '1 comes after six steps, and then it starts again from 3.',
      '10 is one full round of 6 and 4 more. So take the 4th remainder, 4.',
      '“On the 10¹⁰th day” counts today as day 1. So the 4th day is only 3 days ahead.',
      'Count 3 days from Sunday: option (a). If you go 4 days you get Thursday, which is there as a trap.',
    ],
    'csat-2022-A-007': [
      '28 years have 7 leap years. So they add 28 + 7 = 35 odd days, which is exactly 5 weeks. The calendar is the same again.',
      'Go back by 28 years until you reach a year that you know. Three jumps bring you to 2015.',
      'In June 2015, the 7th was a Sunday.',
      'So it is the same in June 2099: option (d).',
    ],
    'csat-2021-A-057': [
      'Draw the clock at 7:05. The hands are almost in one straight line.',
      'At 7:00 the hour hand is 210° ahead of the minute hand.',
      'For a straight line the gap must be 180°. So the minute hand has to gain 30°.',
      'It gains 5.5° a minute. So it takes a little more than 5 minutes: option (d).',
    ],
    'csat-2024-A-037': [
      'The minute hand has to gain a full 360° between two meetings: 360 ÷ 5.5 is about 65 minutes.',
      'After 10:00 they first meet near the 11: 10 × 30 ÷ 5.5 is about 54.5 minutes.',
      '65 minutes later, exactly at 12:00.',
      'Another 65 minutes later.',
      'The next one is after 2 p.m., so it doesn’t count. That leaves 3: option (a). There is no meeting between 11:00 and 12:00, and this is where people go wrong.',
    ],
    'csat-2014-A-012': [
      'The hands are together now. To be together again, the minute hand must gain one full round on the hour hand.',
      'It gains 5.5° a minute. Multiply top and bottom by 2 to remove the decimal.',
      'About 65 and a half, a little less. The nearest whole number is 65: option (c).',
    ],
    'csat-2019-A-049': [
      'First find how much time has passed on this clock.',
      'Monday 8 am to Tuesday 8 am, then to Wednesday 8 am, and then 10 hours to 6 pm.',
      'In 24 real hours the clock shows 10 minutes extra.',
      'Change to minutes and cut by 10: 1440 : 1450 is 144 : 145.',
      'The clock shows 58 hours. In minutes it is 3480.',
      'The real time is a bit less than the shown time. So multiply by 144/145.',
      'The difference is how far ahead the clock is now.',
      'The clock is fast, so the real time is 24 minutes before 6:00: option (a).',
    ],
  },
}
