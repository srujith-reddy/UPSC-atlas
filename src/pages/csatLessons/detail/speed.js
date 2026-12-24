// Fuller explanations for the speed, time and distance lesson. Format: see ../index.js.

export default {
  tools: {
    units: {
      why: 'Speed, distance and time only fit together when the units match. If the length is in metres and the time in seconds, the speed must be in metres per second. 1 km is 1,000 m and 1 hour is 3,600 seconds. So 1 km/h is 1000/3600 = 5/18 m/s.',
      steps: [
        'Going the other way, from m/s to km/h, multiply by 18/5. A km/h number is always the bigger one.',
        'The front reaches the man first, but the train has passed only when its last coach goes by. So it moves its own full length.',
        'Use metres with m/s, and the time comes out in seconds.',
      ],
      words: [
        'The length is in metres and we want seconds, so change the speed from km/h to m/s.',
        'Time = distance ÷ speed. The man has no length, so the train only has to move its own 120 m.',
      ],
      more: {
        q: 'A 150 m train runs at 54 km/h. How long does it take to cross a 300 m platform?',
        paper: [
          ['54 × {5/18} = 15', 'Change km/h to m/s, because the lengths are in metres.'],
          ['150 + 300 = 450', 'The front enters the platform, and the train is out only when its last coach leaves. So it covers the platform and its own length.'],
          ['{450/15} = 30', 'Time = distance ÷ speed.'],
          { ans: '30 s' },
        ],
      },
      slip: 'Forgetting the length of the train. For a man or a pole the distance is the train’s length. For a platform or a bridge, add its length too.',
      try: {
        q: 'A 100 m train passes a pole in 5 seconds. What is its speed in km/h?',
        paper: [['{100/5} = 20', 'Speed = distance ÷ time. This is in m/s.'], ['20 × {18/5} = 72', 'Change m/s to km/h by turning 5/18 over.'], { ans: '72 km/h' }],
        a: '20 m/s is 72 km/h.',
      },
    },
    relative: {
      why: 'If two people walk towards each other at 3 and 4 km/h, the gap between them shrinks by 7 km every hour, because both are eating it up. If one walks behind the other, the gap changes only by the difference, 1 km an hour. So think about the gap, not about the two people.',
      steps: [
        'Both are closing the gap, so the speeds help each other.',
        'The one in front is running away, so only the extra speed closes the gap.',
        'First find the gap at the moment both are moving. If one started earlier, the gap is what they covered alone.',
      ],
      words: [
        'The man walked alone for 2 hours, so he is 8 km ahead when the bus starts. This is the gap.',
        'Both go the same way. Every hour the bus covers 40 km and the man 4 km, so the gap shrinks by 36 km.',
        'Time = gap ÷ relative speed. That gives a part of an hour, so multiply by 60 to get minutes.',
      ],
      more: {
        q: 'Two trains start towards each other from stations 300 km apart, at 70 and 80 km/h. When do they meet?',
        paper: [
          ['70 + 80 = 150', 'They come towards each other, so the gap shrinks by both speeds together.'],
          ['{300/150} = 2', 'The gap is 300 km. Divide it by how fast it shrinks.'],
          { ans: 'after 2 hours' },
        ],
      },
      slip: 'Adding the speeds when both go the same way. If one is chasing the other, subtract.',
      try: {
        q: 'A car at 60 km/h is 30 km behind a truck at 45 km/h. How long does it take to catch the truck?',
        paper: [['60 − 45 = 15', 'Same direction, so only the extra speed closes the gap.'], ['{30/15} = 2', 'Gap ÷ relative speed.'], { ans: '2 hours' }],
        a: '2 hours.',
      },
    },
    average: {
      why: 'You spend more time at the slow speed than at the fast one, because the same road takes longer when you are slow. So the slow speed counts more, and the average comes out nearer to it. The plain average of the two speeds is always too high.',
      steps: [
        'Going and coming back is twice the one-way distance.',
        'If the distance is not given, choose an easy one that both speeds divide. The answer will not change.',
        'This is the only correct meaning of average speed.',
        'Use this only when the two distances are equal. For three parts, go back to total distance ÷ total time.',
      ],
      words: [
        'The distance is not given, so choose one that both 40 and 60 divide exactly.',
        'Time to go = distance ÷ speed.',
        'Time to come back. It is less, because the speed is higher.',
        'Average speed = total distance ÷ total time. Both ways is 240 km, in 5 hours.',
        'Divide. It is less than 50, because more time was spent at 40.',
      ],
      more: {
        q: 'A bus goes 60 km at 30 km/h and then 60 km at 20 km/h. What is its average speed?',
        paper: [
          ['60 ÷ 30 = 2', 'Hours for the first part.'],
          ['60 ÷ 20 = 3', 'Hours for the second part.'],
          ['{60 + 60/2 + 3} = {120/5}', 'All the distance on top, all the time below.'],
          ['120 ÷ 5 = 24', 'Shortcut to check: 2 × 30 × 20 ÷ 50 = 24.'],
          { ans: '24 km/h' },
        ],
      },
      slip: 'Taking the middle of the two speeds. The answer 50 for “40 and 60” is always among the options, and it is always wrong.',
      try: {
        q: 'You go up a hill at 3 km/h and come down the same way at 6 km/h. What is your average speed?',
        paper: [['take 6 km: 6 ÷ 3 = 2,  6 ÷ 6 = 1', 'Choose a distance that both speeds divide. Find the two times.'], ['{12/3} = 4', '12 km in all, in 2 + 1 = 3 hours.'], { ans: '4 km/h' }],
        a: '4 km/h, not 4.5.',
      },
    },
    'time-gap': {
      why: 'The road is the same length on both days. Only the speed changes, so only the time changes. The question tells you how much the time changed, and that one number is enough to find the distance.',
      steps: [
        'The slower speed takes the longer time, so write the slow one first.',
        'Change minutes to hours, because the speeds are per hour.',
        'Think of the bell at 9:00. One day he comes at 9:03 and the other day at 8:53. The two times are 10 minutes apart.',
      ],
      words: [
        'Time = distance ÷ speed. The slow time minus the fast time is 15 minutes. The speeds are per hour, so write 15 minutes as 1/4 hour.',
        '1/4 − 1/5 = 1/20. So the difference of the two times is d/20.',
        'Multiply both sides by 20.',
      ],
      more: {
        q: 'At 30 km/h I am 10 minutes late. At 40 km/h I am 5 minutes early. How far is the office?',
        paper: [
          ['10 + 5 = 15 min', 'Late one day and early the other day, so the two times differ by both together.'],
          ['{15/60} = {1/4}', 'Change to hours, because the speeds are per hour.'],
          ['{d/30} − {d/40} = {1/4}', 'Slow time minus fast time is the gap.'],
          ['{d/120} = {1/4}', '1/30 − 1/40 = 4/120 − 3/120 = 1/120.'],
          ['d = {120/4} = 30', 'Multiply both sides by 120.'],
          { ans: '30 km' },
        ],
      },
      slip: 'Subtracting late and early. 3 minutes late and 7 minutes early are 10 minutes apart, not 4. Subtract only if he is late both times or early both times.',
      try: {
        q: 'At 6 km/h I take 10 minutes less than at 5 km/h. How far do I walk?',
        paper: [['{d/5} − {d/6} = {1/6}', 'Slow time minus fast time. 10 minutes is 1/6 of an hour.'], ['{d/30} = {1/6}', '1/5 − 1/6 = 1/30.'], ['d = {30/6} = 5', 'Multiply both sides by 30.'], { ans: '5 km' }],
        a: '5 km.',
      },
    },
    laps: {
      why: 'On a circle, two people who walk in opposite ways meet when together they have covered the whole circle once. Then it starts again. If they go the same way, the faster one passes the other only when they are a full lap ahead.',
      steps: [
        'If one does 2 laps an hour and the other 3, together they do 5 laps an hour, so they meet 5 times.',
        'Find how much farther the faster one runs in the whole race. Each lap of extra distance is one pass.',
        '“Before 9:30” leaves out 9:30 itself. Write the times down and count.',
      ],
      words: [
        'They walk in opposite ways, so add. Each time they cover one lap together, they meet once.',
        '6 meetings in 60 minutes, so divide to get the time between two meetings.',
      ],
      more: {
        q: 'A runs 5 laps an hour and B runs 3 laps an hour, the same way. How many times does A pass B in 2 hours?',
        paper: [
          ['5 − 3 = 2', 'Same direction, so look at the extra laps. A gains 2 laps every hour.'],
          ['2 × 2 = 4', 'In 2 hours A gains 4 laps. One pass for each lap gained.'],
          { ans: '4 times' },
        ],
      },
      slip: 'Counting the start as a meeting, or rounding up. 3.33 laps gained means 3 passes. The 4th is not finished.',
      try: {
        q: 'Two people walk opposite ways round a park at 3 and 1 laps an hour. How often do they meet?',
        paper: [['3 + 1 = 4', 'Opposite ways, so add the laps: 4 meetings an hour.'], ['60 ÷ 4 = 15', 'Share the hour among the 4 meetings.'], { ans: 'every 15 minutes' }],
        a: 'Every 15 minutes.',
      },
    },
    races: {
      why: 'When X finishes 1,000 m and Y is at 960 m, both have run for the same time. In the same time, a faster runner covers more ground, exactly in the ratio of the speeds. So the two distances tell you the two speeds.',
      steps: [
        '“A start” means Y begins 40 m ahead. Then they finish together. So Y runs 960 m in the time X runs 1,000 m.',
        '1000 : 960 is the ratio of the distances and also of the speeds.',
        'Put both in the same table with the runner they share. Then scale until the one you want reaches 1,000.',
      ],
      words: [
        'Write what each has run at the moment X finishes. Y is 100 m behind, so Y is at 900 m.',
        'Both ran for the same time, so the distances are in the ratio of the speeds. Cut by 100.',
      ],
      more: {
        q: 'In a 100 m race A beats B by 10 m. In a 100 m race B beats C by 10 m. By how much does A beat C?',
        paper: [
          [`B = 100 → C = 90`, 'The second race: when B runs 100 m, C runs 90 m.'],
          ['B = 90 → C = 90 × {90/100} = 81', 'In the first race B has run only 90 m when A finishes. C runs 9/10 of what B runs.'],
          ['100 − 81 = 19', 'A is at 100 m and C is at 81 m.'],
          { ans: '19 m' },
        ],
      },
      slip: 'Adding or subtracting the starts. 10 m + 10 m = 20 m is wrong, because C’s 10 m is lost over 100 m of B, but B ran only 90 m.',
      try: {
        q: 'P beats Q by 20 m in a 100 m race. What is the ratio of their speeds?',
        paper: [['P = 100, Q = 80', 'What each has run when P finishes.'], ['100 : 80', 'Same time, so this is also the ratio of the speeds. Cut by 20.'], { ans: '5 : 4' }],
        a: '5 : 4.',
      },
    },
    boats: {
      why: 'The river carries the boat along. Going with the river, its speed is added to the boat’s. Going against it, the river pushes back, so its speed is taken away. If you add the two results, the river cancels and you get twice the boat’s speed.',
      steps: [
        '“Speed in still water” means the boat’s own speed.',
        'Down + up = 2 × boat, and down − up = 2 × current. That is why you divide by 2.',
        'For the same distance, half the time means double the speed.',
      ],
      words: [
        'Downstream the river helps, so add the current c to the boat b.',
        'Upstream the river pushes back, so take the current away.',
        'Add the two lines. The + c and − c cancel, and 10 + 6 = 16 is two boats.',
        'Put the boat’s speed into the first line to get the current.',
      ],
      more: {
        q: 'A boat does 12 km/h in still water and the river flows at 3 km/h. How long does it take to go 45 km downstream?',
        paper: [
          ['12 + 3 = 15', 'Downstream the river helps, so add.'],
          ['{45/15} = 3', 'Time = distance ÷ speed.'],
          { ans: '3 hours' },
        ],
      },
      slip: 'Using the still-water speed for the journey. A moving river always changes it, up or down.',
      try: {
        q: 'A boat goes 9 km/h downstream and 5 km/h upstream. What is the speed of the current?',
        paper: [['9 − 5 = 4', 'Subtract. The boat cancels and two currents are left.'], ['4 ÷ 2 = 2', 'Half of it is one current.'], { ans: '2 km/h' }],
        a: '2 km/h. The boat itself does 7.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Speed is the distance covered in one hour.',
      'So share the 45 km among the 3 hours.',
    ],
    '2c': [
      'Draw the trains facing each other.',
      'Both eat up the gap from their own side. In one hour the gap shrinks by 150 km.',
      'The whole gap ÷ how much it shrinks in an hour.',
    ],
    '3c': [
      'No distance is given, so take an easy one that both 20 and 30 divide.',
      'Hours to go up.',
      'Hours to come down.',
      'All the distance ÷ all the time.',
      'It is less than 25, because he spends more time at the slow speed.',
    ],
    '4c': [
      'The lengths are in metres, so change the speed to metres a second.',
      'It has crossed only when its tail leaves the platform.',
      'Distance ÷ speed.',
    ],
  },

  why: {
    'csat-2018-A-006': [
      'The length is in metres and the answer is in seconds. So change the speed from km/h to m/s. Leave it as a fraction, because it will cancel.',
      'A man has no length. The train has passed him when its last coach goes by, so it moves just its own 200 m.',
      'Time = distance ÷ speed. Dividing by 100/9 is the same as multiplying by 9/100. Option (d).',
    ],
    'csat-2014-A-069': [
      'Draw it. The cars come towards each other with 160 km between them.',
      'In one hour the first car covers 50 km and the second 30 km. So the gap shrinks by 80 km every hour.',
      'Time = gap ÷ how fast it shrinks. They meet after 2 hours.',
      'They started at 8:10, so add 2 hours: option (a).',
    ],
    'csat-2013-A-035': [
      'Draw it. Both run the same way, and the thief is 100 m ahead.',
      'The thief keeps running away. Every hour the policeman covers 10 km and the thief 8 km, so the gap shrinks by only 2 km.',
      'The speeds are in km, so change the gap of 100 m to km.',
      'Time = gap ÷ relative speed. This is in hours, so multiply by 60 to get minutes: option (b).',
    ],
    'csat-2015-A-071': [
      'Hours to go from A to B: distance ÷ speed.',
      'Hours to come back. It takes less time, because the car is faster.',
      'Average speed is the total distance over the total time. The car covers 360 km twice, in 9 + 6 = 15 hours.',
      'Divide: option (b). 50, the middle of 40 and 60, is wrong because the car spent more time at 40.',
    ],
    'csat-2017-A-039': [
      'The freight train ran alone for 2 hours. So it is 80 km ahead when the express starts.',
      'Both go the same way, so the express gains only the difference, 20 km every hour.',
      'Gap ÷ gain per hour = the hours that the express needs to catch up.',
      'The question asks how far from Delhi. The express started from Delhi and ran for 4 hours at 60.',
      'The freight train ran for 2 + 4 = 6 hours. It is at the same place, so the answer is right: option (c).',
    ],
    'csat-2014-A-050': [
      'One day he comes 3 minutes after the bell, and the other day 7 minutes before it. So the two walking times differ by 10 minutes.',
      'The speeds are per hour, so change 10 minutes to hours.',
      'Time = distance ÷ speed. The slow time minus the fast time is this gap.',
      '1/5 − 1/6 = 6/30 − 5/30 = 1/30. So the left side is d/30.',
      'Multiply both sides by 30: option (c).',
    ],
    'csat-2016-A-075': [
      'They walk in opposite ways. Each time they cover one round together, they cross once. In an hour they cover 2 + 3 = 5 rounds together.',
      '5 crossings in 60 minutes, so one crossing every 12 minutes.',
      'Write the times, starting 12 minutes after 8:00. The start itself is not counted, because the question says “after 8.00”.',
      '9:36 is after 9:30, so it is left out. Count the rest: option (a). Dividing 90 by 12 gives 7.5, and the half crossing doesn’t count.',
    ],
    'csat-2020-A-074': [
      'The distance is the same both ways. If he needs only half the time, he must be going twice as fast.',
      'Downstream is boat + current and upstream is boat − current. The first is twice the second.',
      'Open the bracket.',
      'Take b to one side and c to the other: 2b − b = b, and c + 2c = 3c. So the boat is 3 times the current: option (d).',
    ],
    'csat-2025-A-039': [
      'The tram passes when it has gained its own full length on the person. It is the same tram, so this length is the same in both cases.',
      'Everyone goes the same way, so the relative speed is v − 3 for X and v − 4 for Y. Length = relative speed × time.',
      'Open both brackets.',
      'Take 8v to the right and 36 to the left. The tram goes at 12 km/h.',
      'For X the relative speed is 12 − 3 = 9 km/h. Change it to m/s, because we want metres and have seconds.',
      'Length = relative speed × 8 seconds: option (c).',
    ],
    'csat-2019-A-036': [
      'Make a table. When X runs 1000 m, Y runs 1000 − 40 = 960 and Z runs 1000 − 64 = 936. Below it, write the race we want: Y runs the full 1000.',
      'In the time Y runs 960, Z runs 936. Y now goes up from 960 to 1000, so Z goes up in the same ratio.',
      'When Y finishes, Z is at 975. So Y can give Z a start of 25 m: option (b).',
    ],
    'csat-2022-A-015': [
      'X is the faster one, so X finishes the full 3 km. Change it to metres, because the lap is in metres.',
      'The speeds are 3 : 2. In the same time, Y covers 2/3 of what X covers.',
      'How much farther X has run than Y.',
      'They start together. To pass Y, X must get one full lap ahead, which is 300 m.',
      'See how many full laps fit into 1000 m. The passes come at 300, 600 and 900 m. The next needs 1200, but the race is over: option (b).',
    ],
  },
}
