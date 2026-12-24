// Lesson: charts and tables (data interpretation). Format: see ./index.js.

export default {
  title: 'Charts and tables',
  intro: 'Data questions give you a table, pie chart or graph and ask you to read it correctly. The maths is easy: percentages, differences and ratios. What goes wrong is reading the wrong row, mixing up units, or accepting a claim the data doesn’t support. This lesson teaches a careful way to read data. Many older chart questions use figures; the ones solved here are the table and pie questions you can read on screen.',

  basics: [
    {
      h: 'Read the frame before the numbers',
      text: [
        'Before any calculation, read the title, the row and column headings, and the units (lakhs or crores? per cent or absolute?).',
        'Example: “Income in crores” and “Population in lakhs”. Income per person = income ÷ population, but you must fix the units: ₹1,010 crore ÷ 20 lakh people = 1,010 × 10⁷ ÷ (20 × 10⁵) = ₹5,050 per person.',
      ],
      check: { q: '1 crore = how many lakhs?', a: '100 lakhs. (1 lakh = 10⁵, 1 crore = 10⁷.)',
        paper: [
          '1 lakh = 10⁵, 1 crore = 10⁷',
          '10⁷ ÷ 10⁵ = 100',
          { ans: '100 lakhs' },
        ],
      },
    },
    {
      h: 'Pie charts: degrees and percentages',
      text: [
        'A full circle is 360° and stands for 100%. So 1% = 3.6°, and 90° = 25%.',
        'Degrees to percent: × 100 ÷ 360. Percent to degrees: × 3.6.',
        'Example: a slice of 72° is 72 ÷ 3.6 = 20%.',
      ],
      check: { q: 'A slice is 30% of the pie. How many degrees?', a: '30 × 3.6 = 108°.',
        paper: [
          ['1% = 3.6°', '360 ÷ 100'],
          '30 × 3.6 = 108',
          { ans: '108°' },
        ],
      },
    },
    {
      h: 'Rates: total over total',
      text: [
        'A rate is one total divided by another: runs per ball, income per person, km per litre.',
        'For a batsman over two innings, his scoring rate = total runs ÷ total balls, not the average of the two innings’ rates.',
        'Example: 60 runs off 100 balls, then 20 off 20 balls. Rate = 80 ÷ 120 = 0.67 runs a ball (not the average of 0.6 and 1.0).',
      ],
      check: { q: 'A shop sold 30 items on Monday for ₹600 and 10 items on Tuesday for ₹400. Average price per item?', a: 'Total ₹1,000 ÷ 40 items = ₹25.',
        paper: [
          { grid: [['', 'items', '₹'], ['Mon', '30', '600'], ['Tue', '10', '400'], ['Total', '40', '1000']] },
          '1000 ÷ 40 = 25',
          { ans: '₹25' },
        ],
      },
    },
    {
      h: 'Growth and change',
      text: [
        'Change = new − old. Percentage change = change ÷ old × 100.',
        'From 20 to 21 is a 5% rise (1 ÷ 20). From 21 to 22 is less than 5% (1 ÷ 21 ≈ 4.8%), even though the rise is the same 1.',
        'Natural growth of a population = birth rate − death rate.',
      ],
      check: { q: 'Sales went from 80 to 100. Percentage rise?', a: '20 ÷ 80 = 25%.',
        paper: [
          '100 − 80 = 20',
          ['{20/80} = {1/4}', 'divide by the old value'],
          { ans: '25%' },
        ],
      },
    },
    {
      h: '“Always”, “generally”, “necessarily”',
      text: [
        'Some questions ask which inference the table supports.',
        '“Always” is broken by a single row that goes the other way.',
        '“Generally” or “associated with” means the overall pattern, even if a few rows break it.',
        '“Not necessarily” is true if you can find even one row where it fails.',
      ],
      check: { q: 'A table shows that most richer states have more phones, but one rich state has few. Is “richer states always have more phones” right?', a: 'No. One exception breaks “always”. But “generally” would be fine.',
        paper: [
          'rich states: phones ✓ ✓ ✓ ✗',
          ['one ✗ breaks “always”', '“generally” can still be true'],
          { ans: 'not right' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Read the question first, so you know which row or column you need.',
      'Then read headings and units.',
      'Work only with the numbers you need. Rounding is fine when the options are far apart.',
      'For statements about the data, test each one against the table, looking for a single counter-example.',
    ],
    cues: [
      ['Pie chart in degrees or percent', '360° = 100%', 'pie'],
      ['“fastest scorer”, “per capita”, “per litre”', 'Total over total', 'rate'],
      ['“growth rate”, “increased by 5% or more every year”', 'Change ÷ old', 'change'],
      ['Price and consumption that move opposite ways', 'Look for a constant product', 'pattern'],
      ['Weightages and scores for candidates', 'Weighted score', 'weighted'],
      ['“which inference is most logical”', 'Test each claim against the rows', 'claims'],
    ],
  },

  tools: [
    {
      id: 'pie', name: '360° = 100%',
      when: 'Pie charts.',
      steps: ['Missing slice = 360° − the others (or 100% − the others).', 'Degrees → percent: ÷ 3.6. Percent → degrees: × 3.6.', 'A slice’s amount = its share × the total.'],
      eg: 'Three slices of a pie are 120°, 90° and 60°. What percent is the fourth?',
      paper: [
        '120 + 90 + 60 = 270',
        '360 − 270 = 90',
        '{90/360} = {1/4}',
        { ans: '25%' },
      ],
    },
    {
      id: 'rate', name: 'Total over total',
      when: 'Rates over several parts (innings, years, cars).',
      steps: ['Add the totals of the top quantity (runs, income).', 'Add the totals of the bottom quantity (balls, people).', 'Divide. Never average the separate rates.'],
      eg: 'A batsman makes 61 off 99 balls, then 14 off 76. How many runs is that per ball?',
      paper: [
        'runs: 61 + 14 = 75',
        'balls: 99 + 76 = 175',
        '{75/175} ≈ 0.43',
        { ans: 'about 0.43' },
      ],
    },
    {
      id: 'change', name: 'Change ÷ old',
      when: 'Growth, rise, fall, comparing years.',
      steps: ['Change = new − old.', 'Percentage change = change ÷ old.', 'To test “5% or more every year”, check each year; one failure breaks it.'],
      eg: 'Population goes from 21 lakh to 22 lakh. Is that a rise of 5% or more?',
      paper: [
        '5% of 21 = 1.05',
        ['real rise: 22 − 21 = 1', 'less than 1.05'],
        { ans: 'no' },
      ],
    },
    {
      id: 'pattern', name: 'Look for a pattern',
      when: 'A table that changes in a regular way and asks for the next value.',
      steps: ['Check differences between neighbours.', 'Check products and ratios (price × quantity often stays fixed).', 'Use the pattern to fill the next value.'],
      eg: 'At prices 10, 20 and 40 the quantity bought is 8, 4 and 2. What is it at price 16?',
      paper: [
        '10 × 8 = 80',
        '20 × 4 = 80',
        ['40 × 2 = 80', 'always 80'],
        '80 ÷ 16 = 5',
        { ans: '5' },
      ],
    },
    {
      id: 'weighted', name: 'Weighted score',
      when: 'Different parts count for different amounts.',
      steps: ['Multiply each score by its weight.', 'Add them for each person.', 'Sort and read off the rank or cut-off.'],
      eg: 'Two parts have weights 0.4 and 0.6, and the scores are 5 and 10. What is the final score?',
      paper: [
        '0.4 × 5 = 2',
        '0.6 × 10 = 6',
        '2 + 6 = 8',
        { ans: '8' },
      ],
    },
    {
      id: 'claims', name: 'Test each claim',
      when: 'Statements or inferences about a table.',
      steps: ['Note the strength word: always, generally, necessarily, never.', 'For “always”, hunt for one row that breaks it.', 'For “generally”, look at the overall pattern.', 'Reject claims about things the table doesn’t show.'],
      eg: '“Higher growth always means higher income.” Is this right?',
      paper: [
        { grid: [['State', 'growth', 'income'], ['A', '10', '900'], ['B', '11', '((250))']] },
        ['B: more growth, less income ✗', 'one is enough'],
        { ans: 'not right' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2022-A-070', answer: 'd', level: 'Easy', tool: 'pie',
      notice: 'A pie chart in degrees, and A is the missing slice. Find its degrees, then turn them into a percentage.',
      paper: [
        '90 + 50 + 45 + 75 = 260',
        ['360 − 260 = 100', 'A'],
        '{100/360} × 100 = {250/9}',
        { ans: '(d) {250/9}' },
      ],
      steps: ['B + C + D + E = 90 + 50 + 45 + 75 = 260°.', 'A = 360 − 260 = 100°.', 'Percent: 100 ÷ 360 × 100 = 10,000 ÷ 360 = 250/9 %.'],
      check: '250/9 ≈ 27.8%. A bit more than a quarter (90° = 25%) ✓.',
    },
    {
      id: 'csat-2021-A-074', answer: 'c', level: 'Easy', tool: 'pie',
      notice: 'Percentages to degrees. First find “other dry elements”.',
      paper: [
        'other: 100 − 16 − 70 = 14',
        'p: 16 + 14 = 30',
        ['30 × 3.6 = 108', '1% = 3.6°'],
        { ans: '(c) 108°' },
      ],
      steps: ['Other dry elements = 100 − 16 − 70 = 14%.', 'p = proteins + other = 16 + 14 = 30%.', 'Degrees: 30 × 3.6 = 108°.'],
      check: 'p is everything except water: 100 − 70 = 30 ✓.',
    },
    {
      id: 'csat-2021-A-045', answer: 'b', level: 'Easy', tool: 'rate',
      notice: '“Fastest run scorer in the Test Match”: total runs ÷ total balls over both innings.',
      paper: [
        { grid: [['', 'runs', 'balls', 'per ball'], ['A', '75', '175', '0.43'], ['B', '55', '97', '((0.57))'], ['C', '35', '125', '0.28'], ['D', '25', '105', '0.24']] },
        'only B is above half',
        { ans: '(b) B' },
      ],
      steps: ['A: 75 runs off 175 balls ≈ 0.43.', 'B: 55 off 97 ≈ 0.57.', 'C: 35 off 125 = 0.28.', 'D: 25 off 105 ≈ 0.24.', 'B is fastest.'],
      check: 'A has the most runs, but speed is runs per ball.',
    },
    {
      id: 'csat-2020-A-052', answer: 'd', level: 'Medium', tool: 'change',
      notice: 'Natural growth = birth rate − death rate. Work it out only for the four periods in the options.',
      paper: [
        'growth = birth − death',
        '1911–21: 48.1 − 35.5 = 12.6',
        '1941–51: 39.9 − 27.4 = 12.5',
        '1961–71: 41.1 − 18.9 = 22.2',
        ['1971–81: 37.1 − 14.8 = 22.3', 'just bigger'],
        { ans: '(d) 1971–1981' },
      ],
      steps: ['1911–21: 48.1 − 35.5 = 12.6.', '1941–51: 39.9 − 27.4 = 12.5.', '1961–71: 41.1 − 18.9 = 22.2.', '1971–81: 37.1 − 14.8 = 22.3.', 'The largest is 1971–81.'],
      check: '22.2 and 22.3 are very close. Do the subtraction exactly.',
    },
    {
      id: 'csat-2014-A-041', answer: 'c', level: 'Medium', tool: 'change',
      notice: 'Four claims about growth and per-person income. Test each, watching the units (crores and lakhs).',
      paper: [
        '(a) 5% of 21 = 1.05',
        '21 → 22 is only 1 ✗',
        '(b) 10% of 1225 = 122.5',
        '1345 − 1225 = 120 ✗',
        '(c) at ₹5,000 each: 1 lakh people → ₹50 crore',
        { grid: [['year', 'people × 50', 'income'], ['1992', '1000', '1010 ✓'], ['1993', '1050', '1111 ✓'], ['1994', '1100', '1225 ✓'], ['1995', '1150', '1345 ✓']] },
        '(d) {1225/22} ≈ 55.7',
        ['{1345/23} ≈ 58.5 ✗', '1995 is higher'],
        { ans: '(c) always above ₹5,000' },
      ],
      steps: ['(a) Population 21 → 22 is 1/21 ≈ 4.8%. Not 5% every year. False.', '(b) Income 1,111 → 1,225 is about 10.3%, but 1,225 → 1,345 is about 9.8%. False.', '(c) Per person: 1,010 crore ÷ 20 lakh = ₹5,050; then about ₹5,290, ₹5,570, ₹5,850. Always above ₹5,000. True.', '(d) Highest is 1995, not 1994. False.'],
      check: 'Crore ÷ lakh: multiply by 100. So 1,010 ÷ 20 × 100 = 5,050.',
    },
    {
      id: 'csat-2014-A-038', answer: 'd', level: 'Medium', tool: 'rate',
      notice: '“Mean aggregate percentage”: total marks ÷ total maximum marks for each student.',
      paper: [
        { row: [
          [
            '__A__',
            '60 + 70 + 50 + 30 = 210',
            '100 + 100 + 100 + 50 = 350',
            '{210/350} = 0.6',
          ],
          [
            '__B__',
            '80 + 70 + 60 + 15 = 225',
            '150 + 100 + 100 + 25 = 375',
            '{225/375} = 0.6',
          ],
        ] },
        '60% − 60% = 0',
        { ans: '(d) zero' },
      ],
      steps: ['A: 60 + 70 + 50 + 30 = 210 out of 100 + 100 + 100 + 50 = 350. 210 ÷ 350 = 60%.', 'B: 80 + 70 + 60 + 15 = 225 out of 150 + 100 + 100 + 25 = 375. 225 ÷ 375 = 60%.', 'Difference: zero.'],
      check: 'Different maximum marks per subject is the catch. Use totals, not averages of subject percentages.',
    },
    {
      id: 'csat-2015-A-010', answer: 'a', level: 'Medium', tool: 'pattern',
      notice: 'Price up, consumption down. Check if price × consumption stays the same.',
      paper: [
        '40 × 60 = 2400',
        '50 × 48 = 2400',
        '60 × 40 = 2400',
        ['75 × 32 = 2400', 'he always spends the same'],
        '{2400/80} = 30',
        { ans: '(a) 30' },
      ],
      steps: ['40 × 60 = 2,400. 50 × 48 = 2,400. 60 × 40 = 2,400. 75 × 32 = 2,400.', 'He always spends ₹2,400 a month.', 'At ₹80: 2,400 ÷ 80 = 30 litres.'],
      check: 'Differences (12, 8, 8) don’t show a pattern; the product does.',
    },
    {
      id: 'csat-2013-A-049', answer: 'a', level: 'Hard', tool: 'rate',
      notice: 'Payment depends on km. Work back from the payment to the km, then km ÷ hours.',
      paper: [
        '₹ per km = 6 + {40/mileage}',
        { grid: [['', '₹ per km', 'km', 'hours', 'km/h'], ['A', '11', '193', '20', '((9.6))'], ['B', '10', '195', '25', '7.8'], ['C', '10.4', '198', '24', '8.2'], ['D', '9.6', '188', '22', '8.5']] },
        'km = payment ÷ ₹ per km',
        ['{2120/11} ≈ 193', 'like this for each'],
        { ans: '(a) Car A' },
      ],
      steps: ['Cost per km = ₹6 + diesel. Diesel per km = 40 ÷ mileage.', 'A: 6 + 40/8 = ₹11 a km. 2,120 ÷ 11 ≈ 193 km in 20 h ≈ 9.6 km/h.', 'B: 6 + 4 = ₹10 a km. 195 km in 25 h = 7.8 km/h.', 'C: 6 + 4.44 ≈ ₹10.44. ≈ 198 km in 24 h ≈ 8.2 km/h.', 'D: 6 + 3.64 ≈ ₹9.64. ≈ 188 km in 22 h ≈ 8.5 km/h.', 'Car A is fastest.'],
      check: 'Rounding is fine here; the speeds are well apart.',
    },
    {
      id: 'csat-2026-A-070', answer: 'a', level: 'Hard', tool: 'weighted',
      notice: 'Weighted scores, then pick a cut-off that lets exactly three through.',
      paper: [
        'weights 0.2, 0.3, 0.5',
        '1:  1 + 1.2 + 3 = 5.2 ✓',
        '2:  0.8 + 1.8 + 2.5 = 5.1 ✓',
        '3:  0.6 + 0.6 + 4 = 5.2 ✓',
        '4:  1.8 + 1.2 + 1.5 = 4.5',
        '5:  1.6 + 2.4 + 1 = 5',
        ['top three: 5.2, 5.2, 5.1', 'the third one sets the cut-off'],
        { ans: '(a) 5.1' },
      ],
      steps: ['Candidate 1: 5 × 0.2 + 4 × 0.3 + 6 × 0.5 = 1 + 1.2 + 3 = 5.2.', 'Candidate 2: 0.8 + 1.8 + 2.5 = 5.1.', 'Candidate 3: 0.6 + 0.6 + 4 = 5.2.', 'Candidate 4: 1.8 + 1.2 + 1.5 = 4.5. Candidate 5: 1.6 + 2.4 + 1 = 5.0.', 'Sorted: 5.2, 5.2, 5.1, 5.0, 4.5. A cut-off of 5.1 selects exactly three.'],
      check: 'At 5.2 only two pass; at 5.0 four pass. So 5.1.',
    },
    {
      id: 'csat-2018-A-074', answer: 'c', level: 'Hard', tool: 'claims',
      notice: 'Three inferences with different strength words: “generally”, “always”, “not necessarily”. Test each against the rows.',
      paper: [
        '1. “generally”',
        { grid: [['State', 'income', 'phones'], ['6', '1077', '77.5'], ['10', '893', '96.7'], ['8', '395', '6'], ['2', '419', '35.9']] },
        'rich → more phones, mostly ✓',
        '2. “always”: State 3 growth 10.83, income 254 ✗',
        '3. “not necessarily”: State 4 growth 9.78, phones 5.94 ✓',
        { ans: '(c) 1 and 3' },
      ],
      steps: ['1 (“generally associated”): richer states (6, 7, 10, 14) have high tele-density; poorer ones (3, 8, 17) lower. The pattern holds overall. True.', '2 (“always ensures”): State 3 has high growth (10.83%) but the lowest income ($254). Broken. False.', '3 (“not necessarily”): State 4 has high growth (9.78%) but very low tele-density (5.94). True.', 'Answer: 1 and 3.'],
      check: 'One counter-example kills “always” and proves “not necessarily”.',
    },
  ],

  traps: [
    ['Averaging rates', 'Total runs ÷ total balls, not the average of each innings’ rate.'],
    ['Ignoring units', 'Crores, lakhs, thousands: fix them before dividing.'],
    ['Wrong base for growth', 'Percentage change is on the old value.'],
    ['“Always” vs “generally”', 'One exception breaks “always” but not “generally”.'],
    ['Reading every number', 'Read the question first and pick only the rows you need.'],
  ],
  speed: 'Data questions in recent papers are few (about one a paper). Give each up to 90 seconds; skip one that needs reading a dense graph if time is short.',
}
