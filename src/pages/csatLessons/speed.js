// Lesson: speed, time and distance. Format: see ./index.js.

export default {
  title: 'Speed, time and distance',
  intro: 'Everything here comes from one line: distance = speed × time. The rest is knowing which speed to use when two things move: add the speeds if they move towards each other, subtract if one chases the other. Trains, boats, races and circular tracks are all this one idea.',

  basics: [
    {
      h: 'Distance = speed × time',
      text: [
        'A car at 60 km/h for 2 hours goes 60 × 2 = 120 km.',
        'Turn it around as needed: time = distance ÷ speed, speed = distance ÷ time.',
        'Example: 150 km at 50 km/h takes 150 ÷ 50 = 3 hours.',
      ],
      check: { q: 'A cyclist covers 45 km in 3 hours. What is the speed?', a: '45 ÷ 3 = 15 km/h.' },
    },
    {
      h: 'Changing units: km/h and m/s',
      text: [
        '1 km/h = 1,000 m in 3,600 s = 5/18 m/s.',
        'So km/h → m/s: multiply by 5/18. 36 km/h = 36 × 5/18 = 10 m/s. 72 km/h = 20 m/s.',
        'm/s → km/h: multiply by 18/5. 15 m/s = 54 km/h.',
        'Check the units in the options. Train questions usually give metres and seconds but speed in km/h.',
      ],
      check: { q: 'Convert 54 km/h to m/s.', a: '54 × 5/18 = 15 m/s.' },
    },
    {
      h: 'Two movers: relative speed',
      text: [
        'Moving towards each other (or in opposite directions): the gap closes at the sum of the speeds. Two cars 100 km apart at 30 and 20 km/h meet after 100 ÷ 50 = 2 hours.',
        'Moving in the same direction (one chasing): the gap closes at the difference. A police car at 60 km/h chasing a car at 50 km/h 10 km ahead catches it after 10 ÷ 10 = 1 hour.',
      ],
      check: { q: 'Two trains on the same track, 300 km apart, run at 70 and 80 km/h towards each other. When do they meet?', a: '300 ÷ (70 + 80) = 2 hours.' },
    },
    {
      h: 'Average speed is not the average of the speeds',
      text: [
        'Going 60 km at 30 km/h takes 2 hours. Coming back 60 km at 60 km/h takes 1 hour. Total 120 km in 3 hours: average 40 km/h, not 45.',
        'You spend longer at the slower speed, so the average leans towards it.',
        'For the same distance at two speeds a and b: average = 2ab ÷ (a + b). Here 2 × 30 × 60 ÷ 90 = 40. ✓',
      ],
      check: { q: 'Up a hill at 20 km/h and down at 30 km/h, same road. Average speed?', a: '2 × 20 × 30 ÷ 50 = 24 km/h.' },
    },
    {
      h: 'Trains, boats and lengths',
      text: [
        'A train crossing a pole or a person must cover its own length. A 200 m train at 20 m/s passes a pole in 10 s.',
        'Crossing a platform: train length + platform length.',
        'Boats: downstream speed = boat + current; upstream = boat − current.',
      ],
      check: { q: 'A 150 m train at 54 km/h crosses a 300 m platform. How long?', a: '54 km/h = 15 m/s. Distance 450 m. Time 30 s.' },
    },
  ],

  spot: {
    routine: [
      'Write the three letters: distance, speed, time. Which two do you know?',
      'Check the units. Convert km/h to m/s if lengths are in metres.',
      'Two movers? Decide: towards each other (add) or same direction (subtract).',
      'Circular track? Count how many times the faster one gains a full lap (or how often they meet).',
    ],
    cues: [
      ['A train crosses a pole/person/platform, metres and km/h', 'Convert units, use the train’s length', 'units'],
      ['“towards each other”, “chases”, “overtakes”', 'Relative speed', 'relative'],
      ['“goes at 40 and returns at 60, average speed”', 'Average speed = total distance ÷ total time', 'average'],
      ['“late at 5 km/h, early at 6 km/h”', 'Time difference', 'time-gap'],
      ['“circular track”, “how many times do they meet/cross”', 'Laps gained', 'laps'],
      ['“X gives Y a start of 40 m”', 'Race ratios', 'races'],
      ['“downstream”, “upstream”', 'Boat ± current', 'boats'],
    ],
  },

  tools: [
    {
      id: 'units', name: 'Convert units first',
      when: 'Metres and seconds mixed with km/h.',
      steps: ['Change km/h to m/s with × 5/18.', 'Distance for a train = its own length (+ platform or other train).', 'Time = distance ÷ speed.'],
      eg: 'A 120 m train at 36 km/h (10 m/s) passes a man in 12 s.',
    },
    {
      id: 'relative', name: 'Relative speed',
      when: 'Two things moving at once.',
      steps: ['Opposite directions or towards each other: add the speeds.', 'Same direction: subtract the speeds.', 'Time to meet (or catch up) = starting gap ÷ relative speed.'],
      eg: 'A man walks at 4 km/h; a bus at 40 km/h leaves 2 hours later on the same road. Gap 8 km, closing at 36 km/h: caught in 8/36 h ≈ 13 minutes.',
    },
    {
      id: 'average', name: 'Average speed',
      when: 'A journey in parts at different speeds.',
      steps: ['Find the total distance.', 'Find the time for each part (distance ÷ speed) and add.', 'Average = total distance ÷ total time.', 'Shortcut for two equal distances: 2ab ÷ (a + b).'],
      eg: 'To and from at 40 and 60 km/h: 2 × 40 × 60 ÷ 100 = 48 km/h.',
    },
    {
      id: 'time-gap', name: 'Time difference',
      when: 'Same distance at two speeds, and the difference in time is given.',
      steps: ['Time at speed a minus time at speed b = the given gap (in hours).', 'd/a − d/b = gap. Solve for d.', 'Late and early add up: 3 minutes late and 7 minutes early is a 10-minute gap.'],
      eg: 'At 4 km/h I take 15 minutes longer than at 5 km/h: d/4 − d/5 = 1/4, so d/20 = 1/4 and d = 5 km.',
    },
    {
      id: 'laps', name: 'Laps gained on a circular track',
      when: 'Runners on a circle: how many times they meet or pass.',
      steps: ['Opposite directions: they meet once every time their combined distance is one lap. Meetings per hour = sum of their laps per hour.', 'Same direction: the faster passes the slower once for every lap it gains. Passes = (difference in distance) ÷ lap length.', 'Count only the meetings inside the time window; check the ends.'],
      eg: 'Opposite directions at 4 and 2 laps an hour: 6 meetings an hour, one every 10 minutes.',
    },
    {
      id: 'races', name: 'Race ratios',
      when: '“A gives B a start of 40 m” or “wins by 35 m”.',
      steps: ['“X gives Y 40 m in a 1,000 m race” means: while X runs 1,000, Y runs 960.', 'Speeds are in the ratio of distances run in the same time.', 'Chain ratios to compare two runners who never raced each other.'],
      eg: 'X beats Y by 100 m in 1,000 m: X : Y = 1,000 : 900 = 10 : 9.',
    },
    {
      id: 'boats', name: 'Boat and current',
      when: 'Upstream and downstream.',
      steps: ['Downstream = boat + current. Upstream = boat − current.', 'Boat speed = (down + up) ÷ 2. Current = (down − up) ÷ 2.', 'Same distance: time is opposite to speed. Half the time means twice the speed.'],
      eg: 'Down 10 km/h, up 6 km/h: boat 8, current 2.',
    },
  ],

  ladder: [
    {
      id: 'csat-2018-A-006', answer: 'd', level: 'Easy', tool: 'units',
      notice: 'A train crosses a standing man: it covers its own length. Metres and km/h are mixed, so convert.',
      steps: ['40 km/h = 40 × 5/18 = 100/9 m/s (about 11.1 m/s).', 'Distance = train length = 200 m.', 'Time = 200 ÷ (100/9) = 18 s.'],
      check: 'Rough check: about 11 m/s, so 200 m takes about 18 s ✓.',
    },
    {
      id: 'csat-2014-A-069', answer: 'a', level: 'Easy', tool: 'relative',
      notice: 'Cars driving towards each other: add the speeds.',
      steps: ['Closing speed: 50 + 30 = 80 km/h.', 'Time: 160 ÷ 80 = 2 hours.', '8:10 AM + 2 hours = 10:10 AM.'],
      check: 'In 2 hours: 100 km + 60 km = 160 km ✓.',
    },
    {
      id: 'csat-2013-A-035', answer: 'b', level: 'Easy', tool: 'relative',
      notice: 'A chase in the same direction: subtract the speeds.',
      steps: ['Closing speed: 10 − 8 = 2 km/h.', 'Gap: 100 m = 0.1 km.', 'Time: 0.1 ÷ 2 = 0.05 hours = 3 minutes.'],
      check: 'Convert at the end: 0.05 × 60 = 3 minutes.',
    },
    {
      id: 'csat-2015-A-071', answer: 'b', level: 'Medium', tool: 'average',
      notice: 'Same distance there and back at two speeds: average speed is not 50.',
      steps: ['Going: 360 ÷ 40 = 9 hours. Returning: 360 ÷ 60 = 6 hours.', 'Total: 720 km in 15 hours.', 'Average: 720 ÷ 15 = 48 km/h.'],
      check: 'Shortcut: 2 × 40 × 60 ÷ 100 = 48 ✓. The 360 km doesn’t matter.',
    },
    {
      id: 'csat-2017-A-039', answer: 'c', level: 'Medium', tool: 'relative',
      notice: 'The express chases the freight train, which has a 2-hour head start.',
      steps: ['Head start: 2 × 40 = 80 km.', 'Closing speed: 60 − 40 = 20 km/h.', 'Time to catch: 80 ÷ 20 = 4 hours.', 'The express goes 60 × 4 = 240 km from Delhi.'],
      check: 'Freight: 6 hours × 40 = 240 km too ✓.',
    },
    {
      id: 'csat-2014-A-050', answer: 'c', level: 'Medium', tool: 'time-gap',
      notice: 'Late at one speed, early at the other: the time gap is 3 + 7 = 10 minutes.',
      steps: ['Gap = 10 minutes = 1/6 hour.', 'd/5 − d/6 = 1/6.', 'd/30 = 1/6, so d = 5 km.'],
      check: 'At 5 km/h: 60 min. At 6 km/h: 50 min. Gap 10 min ✓.',
    },
    {
      id: 'csat-2016-A-075', answer: 'a', level: 'Medium', tool: 'laps',
      notice: 'Circular park, opposite directions: they meet once every time they cover one lap together.',
      steps: ['Together they cover 2 + 3 = 5 laps an hour: 5 meetings an hour, one every 12 minutes.', 'From 8:00 to 9:30 is 90 minutes. 90 ÷ 12 = 7.5.', 'Meetings at 8:12, 8:24, …, 9:24: seven times.'],
      check: 'The half meeting doesn’t count: the 8th would be at 9:36, after 9:30.',
    },
    {
      id: 'csat-2020-A-074', answer: 'd', level: 'Medium', tool: 'boats',
      notice: 'Half the time for the same distance means twice the speed downstream.',
      steps: ['Downstream speed = 2 × upstream speed.', 'b + c = 2(b − c), so b + c = 2b − 2c, and b = 3c.', 'Boat : current = 3 : 1.'],
      check: 'Boat 3, current 1: down 4, up 2. Twice ✓.',
    },
    {
      id: 'csat-2025-A-039', answer: 'c', level: 'Hard', tool: 'relative',
      notice: 'The tram overtakes two walkers. Each time it covers its own length at (tram − walker) speed.',
      steps: ['Let tram speed be v km/h. Length = (v − 3) × 8 s = (v − 4) × 9 s.', '8v − 24 = 9v − 36, so v = 12 km/h.', 'Length = (12 − 3) km/h × 8 s = 9 × 5/18 m/s × 8 s = 2.5 × 8 = 20 m.'],
      check: 'With Y: (12 − 4) × 5/18 × 9 = 8 × 2.5 = 20 m ✓. You can leave speeds in km/h until the last step.',
    },
    {
      id: 'csat-2019-A-036', answer: 'b', level: 'Hard', tool: 'races',
      notice: '“Gives a start” means: when X runs 1,000, Y runs 960 and Z runs 936. Compare Y and Z.',
      steps: ['In the same time, Y runs 960 and Z runs 936.', 'So when Y runs 1,000, Z runs 1,000 × 936 ÷ 960 = 975.', 'Y can give Z a start of 1,000 − 975 = 25 m.'],
      check: 'Subtracting 64 − 40 = 24 is the trap. The ratio, not the difference, carries over.',
    },
    {
      id: 'csat-2022-A-015', answer: 'b', level: 'Hard', tool: 'laps',
      notice: 'Same direction on a circle: X passes Y once each time X gains a full lap (300 m).',
      steps: ['X finishes 3 km = 3,000 m. Speeds 3 : 2, so Y has run 2,000 m by then.', 'X has gained 1,000 m.', 'A pass happens at each 300 m gained: at 300, 600 and 900 m.', 'So X passes Y three times.'],
      check: 'A fourth pass would need 1,200 m gained, but the race ends at 1,000.',
    },
  ],

  traps: [
    ['Mixing km/h and m/s', 'Convert with 5/18 before dividing metres by speed.'],
    ['Averaging two speeds', 'Average speed = total distance ÷ total time, not (a + b) ÷ 2.'],
    ['Adding when you should subtract', 'Same direction: subtract. Opposite or towards: add.'],
    ['Forgetting the train’s length', 'To pass a pole or person, a train covers its own length.'],
    ['Counting a meeting at the boundary', 'Check whether the first and last meetings fall inside the time window.'],
  ],
  speed: 'Most of these take 60 seconds. Write d = s × t, pick the right relative speed, and convert units once.',
}
