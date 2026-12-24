// Fuller explanations for the coding lesson. Format: see ../index.js.

export default {
  tools: {
    shift: {
      why: 'The alphabet is a line of 26 places. A shift code moves each letter a few places along this line. If you know how far each letter moved in the example, you can move the letters of the new word in the same way.',
      steps: [
        'Write the code right under the word, so that the letters stand in pairs.',
        'Look at the row of changes, not at the letters. −1, −2, −3 is a pattern. So is +1, −1, +1.',
        'X + 3: Y, Z, A. After Z the line starts again.',
      ],
      words: [
        'On the left, find how far each letter moved: B to C is +1, O to Q is +2, O to R is +3, K to O is +4. On the right, move the letters of DESK in the same way.',
      ],
      more: {
        q: 'GATE is written as HZUD. How is EXAM written?',
        paper: [
          { grid: [['G', 'A', 'T', 'E'], ['H', 'Z', 'U', 'D'], ['+1', '−1', '+1', '−1']], why: 'Find the changes. They go +1, −1, +1, −1. One before A is Z.' },
          { grid: [['E', 'X', 'A', 'M'], ['+1', '−1', '+1', '−1'], ['F', 'W', 'B', 'L']], why: 'Use the same changes on the new word.' },
          { ans: 'FWBL' },
        ],
      },
      slip: 'Finding the change for the first letter only and using it for all. Check at least three letters.',
      try: {
        q: 'CAB is written as DBC. How is BED written?',
        paper: [{ grid: [['B', 'E', 'D'], ['+1', '+1', '+1'], ['C', 'F', 'E']], why: 'C to D, A to B and B to C are all +1. Do the same here.' }, { ans: 'CFE' }],
        a: 'CFE.',
      },
    },
    table: {
      why: 'Here the letters don’t follow the alphabet. The examples just give each letter a digit, like names on lockers. There is nothing to work out. You only have to copy the names and read them again.',
      steps: [
        'If a letter comes in two examples, its digit is the same in both. Use it to check.',
        'Decode only the letters you need.',
      ],
      words: [
        'Put each letter over its digit. T is 3 in both examples, which is a good check.',
        'Now read off the letters of PACT one by one.',
      ],
      more: {
        q: 'ROSE is 6821 and CHAIR is 73456. How is SEARCH written?',
        paper: [
          { grid: [['R', 'O', 'S', 'E', 'C', 'H', 'A', 'I'], ['6', '8', '2', '1', '7', '3', '4', '5']], why: 'One table from both examples. R is 6 in both ✓.' },
          ['S2  E1  A4  R6  C7  H3', 'Read off the letters of SEARCH.'],
          { ans: '214673' },
        ],
      },
      slip: 'Looking for a clever rule. If the digits don’t match the places in the alphabet, it is only a table.',
      try: {
        q: 'SUN is 482 and MAN is 192. How is SUM written?',
        paper: [['S4  U8  M1', 'Read S and U from the first word and M from the second.'], { ans: '481' }],
        a: '481.',
      },
    },
    common: {
      why: 'If two sentences share the word “chalk”, their codes must share the digit for “chalk”. The order of the digits may be mixed, so you can’t match by place. But what is common must match what is common.',
      steps: [
        'Pick the sentence with the word you need, and another one that is almost the same.',
        'You may not know which digit is which word. That is all right.',
        'When only one word and one digit are left, they belong together.',
      ],
      words: [
        'Cross out what this sentence shares with the other: 2 and 5, colour and chalk. So 6 is red.',
        'Cross out the same things here. What is left is 4 and “white”, so they belong together.',
      ],
      more: {
        q: '“317” means “bring hot tea”, “738” means “hot tea please” and “392” means “bring cold tea”. Which digit is “tea”?',
        paper: [
          ['317, 738, 392 → only 3 is in all', '“Tea” is the only word in all three sentences.'],
          { ans: 'tea = 3' },
        ],
      },
      slip: 'Matching by place: first digit with first word. In these codes the order can be mixed.',
      try: {
        q: '“74” means “good boy” and “49” means “good girl”. Which digit is “boy”?',
        paper: [['~~4~~ 7 = ~~good~~ boy', '4 and “good” are in both sentences, so cross them out.'], { ans: 'boy = 7' }],
        a: '7.',
      },
    },
    positions: {
      why: 'Every letter has a number, its place in the alphabet. When a whole word becomes one number, those places have been joined, usually by adding or by multiplying. A big number like 1680 from four letters can come only from multiplying.',
      steps: [
        'A = 1, E = 5, J = 10, O = 15, T = 20, Y = 25. Count from the nearest of these.',
        'Small result: probably a sum. Big result: a product.',
        'Some examples fit both rules. The second one decides.',
      ],
      words: [
        'Write the place of each letter.',
        'Try adding. It fits ABC.',
        'Try multiplying. It fits too! So ABC can’t decide.',
        'Test adding on BCD. The code is 24, so adding is wrong.',
        'Test multiplying. It fits, so this is the rule.',
        'Use it on C, D and E.',
      ],
      more: {
        q: 'BAD is 7 and CAB is 6. How is FEED written?',
        paper: [
          ['2 + 1 + 4 = 7 ✓', 'Try adding for BAD.'],
          ['2 × 1 × 4 = 8 ✗', 'Multiplying fails, so the rule is adding.'],
          ['3 + 1 + 2 = 6 ✓', 'Check with CAB.'],
          ['6 + 5 + 5 + 4 = 20', 'Now FEED.'],
          { ans: '20' },
        ],
      },
      slip: 'Counting a place wrongly by one. J is 10 and T is 20. Count from them.',
      try: {
        q: 'If AC is 3 and BD is 8, what is CE?',
        paper: [['1 × 3 = 3,  2 × 4 = 8 ✓', 'Multiplying fits both.'], ['3 × 5 = 15', 'C is 3 and E is 5.'], { ans: '15' }],
        a: '15.',
      },
    },
    rearrange: {
      why: 'When the code has the same letters as the word, no letter has been changed. They have only moved, or one more has been added. So don’t look at the alphabet. Look at where each letter went.',
      steps: [
        'Read the code from right to left first. This is the most common trick.',
        'If the code is longer than the word, something has been added. Take it away and look again.',
      ],
      words: [
        'ATOP has the letters of POT and one more. Read POT backwards and you get TOP.',
        'Then an A was put in front. So the rule has two steps.',
      ],
      more: {
        q: 'LAMP is written as MPLA. How is DESK written?',
        paper: [
          ['LA | MP → MP | LA', 'The two halves have changed places.'],
          ['DE | SK → SK | DE', 'Do the same with DESK.'],
          { ans: 'SKDE' },
        ],
      },
      slip: 'Reversing in your head. Write the letters one by one, because the wrong options differ by just one swap.',
      try: {
        q: 'STAR is written as RATS. How is LIVE written?',
        paper: [['STAR → RATS', 'Read backwards.'], ['LIVE → EVIL', 'The same with LIVE.'], { ans: 'EVIL' }],
        a: 'EVIL.',
      },
    },
    signs: {
      why: 'The signs are only wearing each other’s names. Once every sign has its real name, it is an ordinary sum. If you change them one by one while calculating, you may change the same sign twice.',
      steps: [
        'Copy the numbers with gaps, and then fill the gaps with the real signs.',
        'The real signs decide the order, not the old ones.',
      ],
      words: [
        'Mark the signs that have to change.',
        'Write the whole line again with both signs changed, before you calculate anything.',
        'Now it is a normal sum. × comes first: 6 + 4.',
      ],
      more: {
        q: 'If − means +, + means ÷ and ÷ means ×, what is 12 + 4 − 5 ÷ 2?',
        paper: [
          ['12 ÷ 4 + 5 × 2', 'Change all three signs at once.'],
          ['3 + 10 = 13', '÷ and × first, and then +.'],
          { ans: '13' },
        ],
      },
      slip: 'Changing a sign twice: + to ×, and then that × to +. Write the new line only once.',
      try: {
        q: 'If + means − and − means +, what is 9 + 4 − 3?',
        paper: [['9 − 4 + 3 = 8', 'Change both signs, then go from left to right.'], { ans: '8' }],
        a: '8.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'Count back from T, which is easy to remember as 20.',
      'A letter and its reverse always add up to 27. The 9th letter is I.',
    ],
    '1c': [
      'Write the code under the word. Every letter has moved one step forward.',
      'So move each letter of CAT one step forward.',
    ],
    '2c': [
      'Mark what this sentence shares with the other: the digit 3 and the word “boy”.',
      'The same two are shared here. So they belong together.',
    ],
  },

  why: {
    'csat-2018-A-022': [
      'The word RAMON has 5 letters and the code has 5 digits. So it is a table: each letter has its own digit.',
      'H is not in RAMON, so take it from DINESH. It is the last letter, and the last digit is 9.',
      'Now read off H, A, M, A, M: option (b). There is no need for D, I, E or S.',
    ],
    'csat-2017-A-060': [
      'We want “white”. Its sentence shares “colour” and “chalk” with the first sentence, and the codes share 2 and 5. Cross them out here.',
      'Cross out the same words and digits in the sentence with “white”.',
      'One word and one digit are left, so they belong together: option (b).',
    ],
    'csat-2018-A-021': [
      'Write the code under MUMBAI and find each change: M to L is −1, U to S is −2, and so on. Each letter goes back one place more than the one before. Do the same with DELHI: D − 1 = C, E − 2 = C, L − 3 = I, H − 4 = D, I − 5 = D. Option (a).',
    ],
    'csat-2023-A-037': [
      'Find the change for each letter. All of them are +3.',
      'Z looks odd, but after Z the alphabet starts again. So Z + 3 is C.',
      'Move each letter of PLAYER by 3. Y goes round: Z, A, B. The options differ at the end, so take care there: E + 3 = H and R + 3 = U. Option (d).',
    ],
    'csat-2021-A-056': [
      'Write the code under the word. The changes go −1, +1, −1, +1, one after the other.',
      'Use the same pattern on CHEMISTRY, letter by letter: C − 1 = B, H + 1 = I, E − 1 = D, M + 1 = N, and so on. Option (b).',
    ],
    'csat-2022-A-016': [
      'If the alphabet is turned around, A (1) changes with Z (26), and B (2) with Y (25). The two places always add up to 27.',
      'Write the place of each letter, take it from 27, and turn the new number into a letter. L is 12, so 27 − 12 = 15, which is O. Option (d).',
    ],
    'csat-2024-A-077': [
      'The word becomes one number, so think of the places of the letters.',
      'Adding gives only 10, so try multiplying. It gives 24, as in the code.',
      'Check with the second example. It fits, so the rule is right.',
      'The places of I, J, K and L.',
      'Multiply them. 9 × 10 = 90, 11 × 12 = 132 and 90 × 132 = 11880. Option (a).',
    ],
    'csat-2025-A-056': [
      'The numbers are big, so think of multiplying places. T is 20, so S, just before it, is 19.',
      'Test with NO. It fits.',
      'Adding T multiplies the code by 20. It fits.',
      'Adding E multiplies it by 5. It fits.',
      'So adding S multiplies it by 19. 21000 × 20 = 420000, less one 21000. Option (a).',
    ],
    'csat-2024-A-075': [
      'Make a small list of what each sign becomes: + is −, − is ×, × is ÷, ÷ is +.',
      'Copy the question once, so that you miss nothing.',
      'Write it again with all four signs changed at once. The question says “simultaneously”. Now × and ÷ come first: 30 × 100 ÷ 50 = 60.',
      'Go from left to right: 10 − 60 = −50, and −50 + 25 = −25. Option (d).',
    ],
    'csat-2024-A-078': [
      'The code has the same letters and an extra A. POT backwards is TOP, and an A is put in front.',
      'Check with the second example. TRAP backwards is PART, with an A in front ✓.',
      'Do the same with ARENA, one letter at a time from the end: A, N, E, R, A. Then put an A in front: option (d).',
    ],
  },
}
