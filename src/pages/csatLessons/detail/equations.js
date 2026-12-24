// Fuller explanations for the equations lesson. Format: see ../index.js.

export default {
  tools: {
    assume: {
      why: 'If all 20 coins were ₹2 coins, you would have ₹40. You really have ₹64. The extra ₹24 can only come from the ₹5 coins, and each of them brings ₹3 more than a ₹2 coin. So the number of ₹5 coins is 24 ÷ 3. No equations needed.',
      steps: [
        'Choose the kind that makes the sum easy. For marks, assume every answer is right.',
        'The gap tells you how wrong your assumption was.',
        'Work out how much one swap changes the total. For +5 and −2 marks, one wrong answer costs 5 + 2 = 7, because you lose the 5 as well.',
      ],
      words: [
        'Pretend that every coin is ₹2. It is not true, but it gives us a total to compare with ₹64.',
        'The real amount is ₹24 more. This extra can only come from the ₹5 coins.',
        'Changing one ₹2 coin into a ₹5 coin adds ₹3.',
        [
          'So 8 coins must be changed. The other 12 stay ₹2.',
          ['8 × 5 + 12 × 2 = 64', 'Check ✓.'],
        ],
      ],
      more: {
        q: 'A farm has 30 hens and goats with 84 legs in all. How many goats are there?',
        paper: [
          [
            'all hens → 30 × 2 = 60',
            'Pretend that all are hens, with 2 legs each. Then compare with the real 84 legs.',
          ],
          ['84 − 60 = 24', '24 legs are missing. They must belong to goats.'],
          [
            'each goat adds 4 − 2 = 2',
            'A goat has 4 legs and a hen 2. So changing one hen into a goat adds 2 legs.',
          ],
          ['24 ÷ 2 = 12', 'Each goat brings 2 of the missing legs. So 24 legs mean 12 goats.'],
          {
            ans: '12 goats',
          },
        ],
      },
      slip: 'Dividing the gap by the value of one item (5) instead of the difference between the two (3).',
      try: {
        q: '15 notes of ₹10 and ₹20 make ₹220. How many ₹20 notes are there?',
        paper: [
          ['15 × 10 = 150', 'Pretend that all 15 notes are ₹10.'],
          ['220 − 150 = 70', 'The real amount is ₹70 more. It must come from the ₹20 notes.'],
          ['70 ÷ 10 = 7', 'Each ₹20 note adds ₹10 more than a ₹10 note.'],
          {
            ans: '7',
          },
        ],
        a: '7 notes of ₹20 and 8 of ₹10.',
      },
    },
    subtract: {
      why: 'Think of two shopping bags. If both have the same can in them, the difference in weight can’t be due to the can. It must come from the rest. Subtracting two equations removes whatever they share.',
      steps: [
        'Keep the same letters under each other, as in a school subtraction.',
        'If the amounts of one letter are not equal, multiply one equation first so that they match.',
        'Always put the answer back into an equation to check it.',
      ],
      words: [
        'The first weighing, in short.',
        'The second weighing. The can is the same in both, and that is why subtracting will help.',
        'Take the second line from the first. The can is in both, so it goes. 12 kg is half of the water, so all of it is 24 kg.',
        'The full can weighs 30. Take the water away, and what is left is the can.',
      ],
      more: {
        q: '3 pens and 2 books cost ₹130. 1 pen and 2 books cost ₹90. What does a book cost?',
        paper: [
          ['3p + 2b = 130', 'Write the first sentence in short: p for a pen, b for a book.'],
          ['p + 2b = 90', 'Write the second sentence under it, with the same letters in line.'],
          [
            'subtract: 2p = 40 → p = 20',
            'Both lines have 2 books, so they cancel. 130 − 90 = 40 is the price of 2 pens.',
          ],
          ['2b = 90 − 20 = 70', 'Put the pen back at ₹20. Two books cost ₹70, so one costs ₹35.'],
          {
            ans: '₹35',
          },
        ],
      },
      slip: 'Subtracting only part of the line. Subtract every item and the total too.',
      try: {
        q: 'x + y = 25 and x − y = 7. What is x?',
        paper: [
          [
            'add: 2x = 32',
            'One line has + y and the other has − y. Adding them makes y vanish: 25 + 7 = 32.',
          ],
          ['32 ÷ 2 = 16', '2x is 32, so x is half of it.'],
          {
            ans: 'x = 16',
          },
        ],
        a: 'Adding cancels y: 2x = 32.',
      },
    },
    backwards: {
      why: 'If you know where someone ended and every turn they took, you can walk the road back to the start. Each step is undone by its opposite, and the last step is undone first.',
      steps: [
        'Draw the chain with arrows, so you can see the order.',
        'Take care with “half and 2 more”: the person gave half plus 2. To undo it, take away the 2 first and then double.',
        'Then go forward from your answer once, to check.',
      ],
      words: [
        'Draw what was done to the number, in order. We only know the end, so we have to walk back.',
        'The last thing done was adding 3, so undo that first.',
        [
          'Then undo the doubling.',
          ['7 × 2 + 3 = 17', 'Go forward to check ✓.'],
        ],
      ],
      more: {
        q: 'Ravi spent half his money, then ₹50, and had ₹150 left. How much did he start with?',
        paper: [
          ['150 + 50 = 200', 'Undo the last spending first.'],
          ['200 × 2 = 400', '₹200 was the half that was left, so the whole was ₹400.'],
          {
            ans: '₹400',
          },
        ],
      },
      slip: 'Undoing the steps in the wrong order. Doubling first and then taking away the 2 gives a wrong answer.',
      try: {
        q: 'A number is halved and then 6 is taken away, leaving 9. What was the number?',
        paper: [
          ['9 + 6 = 15', 'The last thing done was taking 6 away, so add it back first.'],
          ['15 × 2 = 30', 'Then undo the halving by doubling.'],
          {
            ans: '30',
          },
        ],
        a: '(9 + 6) × 2 = 30.',
      },
    },
    bodmas: {
      why: '2 + 3 × 4 means 2 and three 4s, which is 14. If you go from left to right you get 20, which is a different sum. Everyone agrees to do × and ÷ first, so that the sum means one thing only.',
      steps: [
        'Write the whole line again with real signs. Don’t try to do it in your head.',
        '× and ÷ are equal in rank: go from left to right. The same is true for + and −.',
        'To reach a small or zero value, start with two minus signs and see what is missing.',
      ],
      words: [
        'First mark the × and ÷ parts. They are done before + and −.',
        '12 ÷ 4 = 3 and 2 × 3 = 6. Only now add them.',
      ],
      more: {
        q: 'If + means ×, − means ÷ and × means −, what is 20 − 5 + 3 × 2?',
        paper: [
          ['20 ÷ 5 × 3 − 2', 'Replace each sign once, and only once.'],
          ['4 × 3 = 12', '× and ÷ have the same rank, so go left to right: 20 ÷ 5 = 4, and then 4 × 3.'],
          ['12 − 2 = 10', 'The minus is done last.'],
          {
            ans: '10',
          },
        ],
      },
      slip: 'Working from left to right without looking for × and ÷ first.',
      try: {
        q: 'What is 18 − 6 ÷ 3 + 1?',
        paper: [
          ['6 ÷ 3 = 2', 'Division comes before + and −.'],
          ['18 − 2 + 1 = 17', 'Now go from left to right with − and +.'],
          {
            ans: '17',
          },
        ],
        a: 'Divide first: 18 − 2 + 1 = 17.',
      },
    },
    venn: {
      why: 'The 8 who play both games are inside the 30 and also inside the 20. If you add 30 and 20, you count them twice. Drawing the overlap keeps them in one place.',
      steps: [
        'Write the full number of each group outside its circle.',
        'The middle is the only number that is really on its own, so it goes in first.',
        '“30 play cricket” includes those who play both. “Only cricket” does not.',
        'The four parts (only A, both, only B, neither) add up to everyone.',
      ],
      words: [
        'Draw two circles. Fill the middle first, because the 8 who play both are inside the 30 and also inside the 20. Then 30 − 8 = 22 play only cricket and 20 − 8 = 12 play only football.',
        'At least one game. The short way is 30 + 20 − 8.',
      ],
      more: {
        q: 'Of 60 students, 35 take Hindi, 30 take Tamil and 5 take neither. How many take both?',
        paper: [
          [
            'at least one: 60 − 5 = 55',
            '5 students are outside both circles. So the other 55 take at least one.',
          ],
          [
            '35 + 30 = 65',
            'Add the two groups. It is more than 55, because those who take both are counted twice.',
          ],
          [
            '65 − 55 = 10',
            'The two groups add to 65, but there are only 55 students. The extra 10 were counted twice.',
          ],
          {
            ans: '10',
          },
        ],
      },
      slip: 'Writing the full group number inside the “only” part of the circle.',
      try: {
        q: 'In a group of 40, 25 read English, 20 read Hindi and 10 read both. How many read neither?',
        paper: [
          [
            '25 + 20 − 10 = 35',
            'Those who read at least one. Take “both” away once, because it was counted twice.',
          ],
          ['40 − 35 = 5', 'The rest of the group read neither.'],
          {
            ans: '5',
          },
        ],
        a: '40 − 35 = 5.',
      },
    },
    'last-step': {
      why: 'The snail slides back every night, but not after it is already out. So the last climb is different from all the others: it counts in full. Handle it separately.',
      steps: [
        'This is the gain for a full day and night.',
        'Take one full climb away from the height. That is how far it must reach the slow way.',
        'Divide that distance by the net gain, rounding up if needed. Then add 1 for the last climb.',
      ],
      words: [
        'Up 3 and down 2: a gain of 1 m each full day.',
        'The last climb is special: once it is out, it doesn’t slip. So first find when it is 3 m from the top.',
        'It gains 1 m a day, so 7 m takes 7 days.',
        'The next day it climbs 3 m, reaches the top, and never slips.',
      ],
      more: {
        q: 'A monkey climbs a 13 m pole. It goes up 4 m in one minute and slips 1 m in the next. When does it reach the top?',
        paper: [
          ['4 − 1 = 3 m in 2 minutes', 'One round is an up minute and a down minute.'],
          ['13 − 4 = 9', 'Keep the last climb of 4 m aside. The monkey must reach 9 m the slow way.'],
          [
            '9 ÷ 3 = 3 rounds → 6 minutes',
            'It gains 3 m in each round, so 9 m needs 3 rounds of 2 minutes. After 6 minutes it is at 9 m.',
          ],
          ['6 + 1 = 7', 'In the 7th minute it climbs the last 4 m.'],
          {
            ans: '7 minutes',
          },
        ],
      },
      slip: 'Dividing the full height by the net gain. That adds slips that never happen.',
      try: {
        q: 'A frog in a 7 m well climbs 3 m a day and slips 1 m at night. On which day does it get out?',
        paper: [
          ['7 − 3 = 4', 'Keep the last climb of 3 m aside. The frog must first reach 4 m.'],
          ['4 ÷ 2 = 2', 'It gains 3 − 1 = 2 m a day, so this takes 2 days.'],
          ['2 + 1 = 3', 'On the next day it climbs 3 m and is out, with no slip.'],
          {
            ans: 'day 3',
          },
        ],
        a: 'After 2 days it is at 4 m. On day 3 it climbs 3 m and is out.',
      },
    },
    options: {
      why: 'The story gives conditions and the options give numbers. Testing numbers takes little thought. If one condition fails, that option is finished, so you rarely check everything.',
      steps: [
        'Start with an option that fits the easiest condition. “One bee is left over” means bees = flowers + 1.',
        'Go through the story one sentence at a time.',
        'As soon as one option passes every sentence, stop.',
      ],
      words: [
        'One bee on each of 3 flowers, and one bee has no flower ✓.',
        'Two bees on a flower fill 2 flowers.',
        'One flower stays empty ✓.',
      ],
      more: {
        q: 'If students sit 3 to a bench, 1 student stands. If they sit 4 to a bench, 1 bench is empty. Are there 5 benches and 16 students?',
        paper: [
          ['5 × 3 + 1 = 16 ✓', '15 students sit and 1 stands.'],
          ['16 ÷ 4 = 4', 'Four benches are full, so one of the five is empty.'],
          ['5 − 4 = 1 ✓', 'One bench is empty, as the question says ✓. Both sentences are true.'],
          {
            ans: 'yes',
          },
        ],
      },
      slip: 'Stopping after the first condition. A wrong option often passes the first sentence and fails the second.',
      try: {
        q: 'Two numbers add to 15 and multiply to 54. Are they 7 and 8, or 6 and 9?',
        paper: [
          ['7 × 8 = 56 ✗', '7 + 8 = 15 is right, but the product is not 54.'],
          ['6 × 9 = 54 ✓', '6 + 9 = 15 and the product is 54. Both conditions are true.'],
          {
            ans: '6 and 9',
          },
        ],
        a: 'Both pairs add to 15, but only 6 × 9 = 54.',
      },
    },
  },
  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      '“Twice a number” is 2x, and “5 less than” it is 2x − 5. “Is” means =.',
      'Add 5 on both sides, so that 2x stands alone. Then halve.',
    ],
    '1c': [
      'One line has + y and the other has − y. So if you add them, y goes away and only x is left. Then put x into the first line to get y.',
    ],
    '2c': [
      '× and ÷ come before +, so don’t touch the 8 yet.',
      '× and ÷ are of equal rank, so go from left to right: first 6 ÷ 3.',
      'Now add.',
    ],
    '3c': [
      'Put 20 in the middle first. Those who read only Hindi are 60 − 20 = 40, and only English 50 − 20 = 30.',
      'Add the three parts to get all who read something.',
      'The rest read neither.',
    ],
  },

  why: {
    'csat-2020-A-079': [
      'Draw the vessel twice. V is the empty vessel and W is all the water. The vessel is the same in both pictures.',
      'V is the empty vessel and W is all the water. Full, they weigh 40 kg together.',
      'Now only a third of the water is inside. The vessel weighs the same as before.',
      'Take the second line from the first. V cancels. What is gone is 2/3 of the water, and it weighs 40 − 20 = 20 kg.',
      'If 2/3 is 20, then 1/3 is 10 and all of the water is 30 kg.',
      'The full vessel weighs 40 kg. Take away the 30 kg of water, and the vessel is 10 kg: option (a).',
    ],
    'csat-2011-A-039': [
      'Pretend that all 50 coins are ₹1. Then see how far we are from the real ₹75.',
      'We are ₹25 short. This extra money must come from the ₹2 coins.',
      'A ₹2 coin is worth ₹1 more than a ₹1 coin. To make up ₹25, 25 of the coins must be ₹2.',
      'The rest are ₹1 coins. Option (d).',
      'Check the total: it comes to ₹75.',
    ],
    'csat-2021-A-053': [
      'They spent the same amount, so the two baskets are equal.',
      'Both sides have at least 2 pens and 5 pencils. Taking the same things from both sides keeps them equal.',
      'This is all that is left: 3 − 2 pens on one side and 7 − 5 pencils on the other. So a pen costs two times a pencil, option (c).',
    ],
    'csat-2019-A-074': [
      'Put the real signs in place of #, @ and $.',
      '× and ÷ come before −. Go left to right: 5 × 1 = 5, and 5 ÷ 5 = 1.',
      'Now subtract: option (d).',
    ],
    'csat-2021-A-058': [
      'Pretend that all 90 answers are right, with 5 marks each. Then compare with the real 387.',
      'He really got 63 marks less. These were lost because of wrong answers.',
      'One wrong answer loses the 5 he would have got, and 2 more as a penalty.',
      'So 9 answers were wrong. Option (a). Dividing 63 by 5 or by 2 is the usual slip.',
    ],
    'csat-2015-A-038': [
      'We don’t know how many of each there are, so give them letters.',
      'A car has 4 wheels and a bike has 2, so the wheels are 4c + 2b. The number of vehicles is c + b. The question says the wheels are 100 more than twice the vehicles.',
      'Open the bracket. 2b is on both sides, so cut it. The number of bikes doesn’t matter.',
      'There are 2b on both sides, so they cancel. 4c − 2c leaves 2c = 100. So c = 50, option (c).',
    ],
    'csat-2016-A-014': [
      'One bee on each flower leaves one bee over, so bees = flowers + 1. Only option (c), 3 and 4, fits. Test it.',
      [
        '3 flowers, 4 bees: one bee is left.',
        ['4 ÷ 2 = 2', 'Two on each flower: 4 bees need only 2 flowers.'],
      ],
      'Two bees on each flower: 4 bees need 2 flowers. So 1 flower of the 3 is left, as the question says. Option (c).',
    ],
    'csat-2020-A-080': [
      'The well is in metres and the jumps are in cm. Change it: 4.5 × 100 = 450.',
      'Draw it. Each time the frog goes up 30 and slides down 15.',
      'Each full jump gains 15 cm.',
      'The last jump takes the frog out, so it doesn’t slide back. Before that jump it must be at 420 cm.',
      'It gains 15 cm in each jump, so divide the distance by 15 to get the number of jumps.',
      'Now add the last jump, the one that takes it out: option (b).',
    ],
    'csat-2022-A-028': [
      'Draw the chain in order. We know only the end: D has 10, the smallest two-digit number.',
      'Each person gave half and 2 more. To undo it, take the 2 off first, which leaves exactly half. Then double it.',
      'Start with D’s 10. Take off the 2 and double it. This is what C had before giving.',
      'The same again with C’s 16. This is what B had.',
      'Once more with B’s 28. This is what A had at the start: option (d).',
    ],
    'csat-2015-A-036': [
      'Draw two circles and fill the middle first: 24 failed in both. Then 62 − 24 = 38 failed only in English and 52 − 24 = 28 only in Mathematics.',
      '62 failed in English, but 24 of them also failed in Mathematics. The rest failed in English only.',
      'In the same way, those who failed in Mathematics only.',
      'Add the three parts inside the circles: everyone who failed in at least one subject.',
      '“Passed finally” means failed in nothing, which is everyone outside both circles. Option (a).',
    ],
    'csat-2021-A-055': [
      'Use the second sentence first, because “all equal” is the stronger clue.',
      'Z gives ₹40 to X, and Y doesn’t change. So X is 40 less than Y, and Z is 40 more than Y.',
      'X gets 40 to become equal, so X is 40 less than Y. Z gives away 40, so Z is 40 more than Y.',
      'Now the first sentence. Y gives away ₹40 and is left with half of what Z has.',
      'Put Z = Y + 40 in place of Z, and double both sides to remove the half.',
      'Take Y and 80 across: Y = 80 + 40. So X = 80 and Z = 160.',
      'Option (b). A shortcut: X + Y + Z = (Y − 40) + Y + (Y + 40) = 3Y, so the total is 3 × 120.',
    ],
    'csat-2024-A-006': [
      '“Non-negative” means 0 or more. So the best possible answer is 0. Try to make it.',
      [
        'Use the two minus signs early to bring the value down.',
        ['2 × 1 = 2', 'Now you need +2. The numbers left are 2 and 1, and 2 × 1 gives exactly 2.'],
      ],
      '− is used twice, + once and × once. All are within the limit. Option (d).',
      '',
    ],
  },
}
