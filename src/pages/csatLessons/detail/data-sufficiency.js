// Fuller explanations for the data sufficiency lesson. Format: see ../index.js.

export default {
  tools: {
    boxes: {
      why: 'The question does not want the answer. It wants to know which facts you need to get the answer. If you check the facts in a fixed order, only one option can fit at the end, and you never get lost.',
      steps: [
        'Cover statement II with your finger, so that you don’t use it by mistake.',
        'This is the step where most people slip. They still remember statement I.',
        '“Enough” means you get one single answer. A sure “no” is also an answer.',
        'Come here only if both boxes failed. If one alone was enough, you never have to join them.',
      ],
      words: [
        'Use only statement I. It says that A is two times B. But B is not known, so A can’t be found.',
        'Now forget I. Statement II gives only B. It says nothing about A.',
        'Use both. B is 500 and A is twice that. One single answer, so together they are enough.',
      ],
      more: {
        q: 'How old is Ravi? I: Ravi was 10 years old exactly 14 years ago. II: Ravi’s sister is 20 and he is 4 years older than her.',
        paper: [
          ['I:  10 + 14 = 24 ✓', 'Statement I alone gives one answer, so it is enough.'],
          ['II:  20 + 4 = 24 ✓', 'Forget I. Statement II alone also gives one answer.'],
          { ans: 'either alone' },
        ],
      },
      slip: 'Using statement I while you check statement II. Start again from nothing for the second box.',
      try: {
        q: 'What is x? I: x + y = 10. II: y = 4.',
        paper: [['I:  y not known ✗', 'One line, two unknowns.'], ['II:  nothing about x ✗', 'It gives only y.'], ['I + II:  x = 10 − 4 = 6 ✓', 'Put y into the first line.'], { ans: 'both together' }],
        a: 'Both together.',
      },
    },
    numbers: {
      why: 'A statement is enough only if every number it allows gives the same answer. So try to break it. If you find two allowed cases with different answers, the statement can’t decide, and you are finished with it.',
      steps: [
        'This gives you the answer that the question wants you to believe.',
        'These are the cases that people forget. Squares hide the minus sign.',
        'Two cases are enough to prove “not enough”. But two cases can never prove “enough”.',
      ],
      words: [
        'A normal pair. The condition is true, and a is bigger than b.',
        'Now take a negative a. Its square is still 9, so the condition is still true. But now a is smaller than b. Two different answers.',
      ],
      more: {
        q: 'Is x bigger than x²? You are told that x is positive.',
        paper: [
          ['x = 2 → 2 < 4 → no', 'A normal case.'],
          ['x = {1/2} → {1/2} > {1/4} → yes', 'A fraction is also positive, and its square is smaller.'],
          { ans: 'not enough' },
        ],
      },
      slip: 'Testing only 2, 3 and 5. Always add a negative number, a fraction and zero, if the statement allows them.',
      try: {
        q: 'Is n even? You are told that n × 3 is even.',
        paper: [['n × 3 even → n even ✓', '3 is odd. Odd × odd is odd, so n can’t be odd (n is a whole number).'], { ans: 'enough: yes' }],
        a: 'Enough. n must be even.',
      },
    },
    equations: {
      why: 'Think of each unknown as a locked box and each fact as a key. Two boxes need two keys. If the second fact only repeats the first one in other words, it is the same key again and opens nothing new.',
      steps: [
        'Give each one a letter.',
        '“Independent” means it says something new. 2x + 2y = 20 says nothing more than x + y = 10.',
        'If the question asks who got the least, you need only the shares and not the rupees.',
      ],
      words: [
        'Write the shares as parts of the whole.',
        'All three shares make 1. So Z’s share is fixed, even though nobody told us.',
        'Write all of them over 6 and compare: 3, 2 and 1. The amount of money was never needed.',
      ],
      more: {
        q: '3 pens and 2 books cost ₹130. Can you find the price of a pen if you are also told that 6 pens and 4 books cost ₹260?',
        paper: [
          ['3p + 2b = 130', 'Two unknowns, so we need two different facts.'],
          ['6p + 4b = 260', 'This is just the first line doubled. It says nothing new.'],
          { ans: 'not enough' },
        ],
      },
      slip: 'Counting facts without checking that they are different. Two lines that say the same thing are one fact.',
      try: {
        q: 'A, B and C share some money. A gets half and B gets a quarter. Who gets more, B or C?',
        paper: [['C = 1 − {1/2} − {1/4} = {1/4}', 'The rest goes to C.'], { ans: 'equal, so it is enough' }],
        a: 'It is enough: B and C get the same.',
      },
    },
    draw: {
      why: 'A sentence like “R’s father is Q’s brother” feels complete. When you draw it, the hole shows up: is Q a man or a woman? A picture makes you fill every place, so you notice what nobody told you.',
      steps: [
        'Draw nothing that is not said.',
        'Put a question mark where something is unknown.',
        'Try both ways of filling the gap. Two different answers mean not enough.',
      ],
      words: [
        'Draw the family. M is a woman, because she is P’s mother. Q and M share parents, so Q is on the same line. Nobody told us whether Q is a man or a woman.',
        'Fill the gap one way: Q is a man, so he is P’s uncle.',
        'Fill it the other way: Q is a woman, so she is P’s aunt. Two answers.',
      ],
      more: {
        q: 'In a row, A sits next to B, and B sits next to C. Who sits in the middle of the three?',
        paper: [
          ['A B C  or  C B A', 'Draw both ways. B has A on one side and C on the other.'],
          ['B is in the middle in both ✓', 'There is a gap (left or right), but it does not change the answer.'],
          { ans: 'enough: B' },
        ],
      },
      slip: 'Guessing the gender from the name. In these questions, a name tells you nothing.',
      try: {
        q: 'Town X is 5 km from Y, and Y is 3 km from Z. How far is X from Z?',
        paper: [['in a line: 5 + 3 = 8', 'Z may be on the far side of Y.'], ['turned back: 5 − 3 = 2', 'Or on the near side. No direction is given.'], { ans: 'not enough' }],
        a: 'Not enough, because the direction is not given.',
      },
    },
    simplify: {
      why: 'The question may look hard only because of how it is written. (p + q)² − 4pq looks frightening, but it is just (p − q)². Once it is short, you can see what is really being asked.',
      steps: [
        'Open brackets, cancel what is on both sides, cut fractions.',
        'Here a square is positive unless it is zero. So only p = q could be a problem.',
        'Now the statements are easy to judge.',
      ],
      words: [
        'Open the square: (p + q)² = p² + 2pq + q².',
        'Join the pq parts: 2pq − 4pq = −2pq. What is left is another square.',
        'A square is never negative. It is zero only if p and q are equal, and we are told that they are different.',
      ],
      more: {
        q: 'Is 2x + 3 greater than 2y + 3? You are told that x is greater than y.',
        paper: [
          ['2x + ~~3~~ > 2y + ~~3~~', 'The same 3 is on both sides, so cut it.'],
          ['x > y ?', 'Halve both sides. The question is really this.'],
          ['given ✓', 'And that is exactly what we are told.'],
          { ans: 'enough: yes' },
        ],
      },
      slip: 'Going to the statements first. If the question has an expression in it, spend ten seconds on making it short.',
      try: {
        q: 'What is (x² − 4) ÷ (x − 2), if x is not 2? You are told that x + 2 = 9.',
        paper: [['x² − 4 = (x − 2)(x + 2)', 'Split the top.'], ['= x + 2 = 9 ✓', 'x − 2 cancels, and what is left is given.'], { ans: 'enough: 9' }],
        a: 'Enough: 9.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Two numbers have the square 9.',
      'One is positive and the other is not. So we can’t be sure.',
    ],
    '1c': [
      'Write a few multiples of 4 and look.',
      'Every one of them is even, so the answer never changes. That is what “enough” means.',
    ],
    '2c': [
      'Make the two boxes and tick them. If only one box has a tick, it is “one alone”. If both have a tick, either one will do.',
    ],
  },

  why: {
    'csat-2024-A-060': [
      'First write what is needed. Time = size of the file ÷ how fast it comes in. So two things are needed.',
      'Statement I gives only the size. Not enough.',
      'Forget I. Statement II gives only the speed. Not enough.',
      'Together we have both numbers, so there is exactly one time. We don’t have to work it out: option (c).',
    ],
    'csat-2025-A-074': [
      'Make the question short first. (p + q)² − 4pq = p² − 2pq + q², which is (p − q)².',
      'A square is always positive, except when it is zero. So the question is really: are p and q different?',
      'If p is less than q, they are different. So the answer is a sure “yes”. Statement I alone is enough.',
      'Forget I. If p is greater than q, they are different again: a sure “yes”. Statement II alone is enough too. So option (b).',
    ],
    'csat-2024-A-066': [
      'To show that something is not enough, make two different classes that both fit all the facts.',
      'A class of 3. Highest 70, lowest 50, average 60 ✓. Without 50 and 70, only 60 is left, so the average is still 60 ✓.',
      'A class of 5. Highest 70, lowest 50, average 60 ✓. Without 50 and 70, the average is still 60 ✓.',
      'Both statements are true for both classes.',
      'So the class can have 3 students, or 5, or more. There is no single answer: option (d).',
    ],
    'csat-2024-A-064': [
      'Statement I alone: there is no end to the pairs whose division gives an odd number. Not enough.',
      'Statement II alone: the pairs must multiply to 12.',
      'Write all of them. There are six, so statement II alone is not enough. In the last row, divide x by y for each pair, to test statement I.',
      'Now use both. 12 ÷ 1 = 12 is even, and the others are not whole numbers. Only 6 ÷ 2 = 3 is odd. One single pair: option (c).',
    ],
    'csat-2024-A-067': [
      'Can 2 be one of the numbers? 2 + odd + odd is even, and an even number bigger than 2 is not a prime. So 2 is out, and all three are odd.',
      'Try the smallest three. 15 is not a prime.',
      '19 is a prime, so this set is possible.',
      '21 is not a prime.',
      '23 is a prime, so this set is possible too.',
      'Statement I: the sum is less than 23. Among the sums below 23, only 19 works, so there is one answer. Enough.',
      'Statement II: one of the numbers is 5. Both 3, 5, 11 and 5, 7, 11 have a 5. Two answers, so not enough. Option (a).',
    ],
    'csat-2023-A-056': [
      'Statement 1 says pq is positive. This happens when both are positive, and also when both are negative. So try both kinds.',
      'In the first row p is greater than q. In the second row, −3 is less than −1, so p is not greater. Yet both statements are true in both rows.',
      'So even both statements together don’t give one answer: option (d).',
    ],
    'csat-2023-A-057': [
      'Write the question as it is.',
      'p is on both sides, so cut it.',
      'Take the r’s to one side and the q’s to the other, and halve. So the question is only: is q greater than r?',
      'Statement 1: p − q is positive, so p is greater than q. It says nothing about r. Not enough.',
      'Statement 2: p − r is negative, so r is greater than p. It says nothing about q. Not enough.',
      'Join them: r is above p, and p is above q. So q is less than r. The answer is a sure “no”, and a sure “no” is an answer. Option (c).',
    ],
    'csat-2024-A-065': [
      'If Y and Z together have 5 parts, X has 4 parts. That makes 9 parts in all, so X has 4 of the 9. But we don’t know how Y and Z share the rest.',
      'In the same way, X and Z have 7 parts and Y has 2, which is 9 in all. So Y has 2 of the 9. X and Z are not known.',
      'Together: take X’s 4 and Y’s 2 from the 9 parts, and Z has 3.',
      'Now compare the three shares.',
      'Y has the smallest share. Neither statement could show it alone, so option (c).',
    ],
    'csat-2024-A-068': [
      'Try an easy pair, 1 and 1. All three are whole numbers. Then try fractions, because nobody said that x and y are whole numbers. With 1/3 and 1/3, both statements are true (1/3 + 2/3 = 1), but x + y is 2/3.',
      'So both statements can be true while the answer is once “yes” and once “no”: option (d).',
    ],
    'csat-2025-A-070': [
      'Draw both statements in one family tree. P, R and S are on one line, because they are brothers and sisters. Their father F and Q are on the line above.',
      'Statement II joins the two: F is R’s father, so he is also P’s father. And he is Q’s brother.',
      'Nobody says whether Q is a man or a woman. If Q is a man, Q is P’s uncle.',
      'If Q is a woman, she is P’s aunt. There is no single answer, even with both statements: option (d).',
    ],
  },
}
