// Fuller explanations for the cubes and figures lesson. Format: see ../index.js.

export default {
  tools: {
    painted: {
      why: 'Paint touches only the outside. A small cube at a corner has 3 painted sides, one on an edge has 2, one in the middle of a face has 1, and one deep inside has none. So “how many have 2 painted faces” only asks how many sit on the edges.',
      steps: [
        '27 small cubes: 3 along each side. 64: 4. 125: 5.',
        'Take 2 off a side, because the two ends belong to the corners or to the outer layer. Corners are always 8.',
      ],
      words: [
        'An edge has 6 small cubes. The two at the ends are corners, so 4 are left.',
        'Two painted faces: those on the edges but not at the corners. A cube has 12 edges with 4 each.',
        'One painted face: the middle of each face, 4 by 4. A cube has 6 faces.',
        'No paint: take off the outer layer on all sides, and a 4 × 4 × 4 block is left. Check: 8 + 48 + 96 + 64 = 216 = 6³ ✓.',
      ],
      more: {
        q: 'A painted cube is cut into 27 small cubes. How many have just one painted face?',
        paper: [
          ['27 = 3 × 3 × 3', 'So there are 3 along each side.'],
          ['3 − 2 = 1', 'Take off the two ends.'],
          ['6 × 1 × 1 = 6', 'One in the middle of each face.'],
          { ans: '6' },
        ],
      },
      slip: 'Counting the corners with the edges. A corner has 3 painted faces, not 2.',
      try: {
        q: 'A painted cube is cut into 5 × 5 × 5. How many small cubes have no paint?',
        paper: [['5 − 2 = 3', 'Take the outer layer off.'], ['3 × 3 × 3 = 27', 'The block inside.'], { ans: '27' }],
        a: '27.',
      },
    },
    cuts: {
      why: 'One cut turns 1 piece into 2, and two cuts the same way make 3. So the parts are always one more than the cuts. If you cut in three directions, the pieces multiply but the cuts only add. That is why three equal directions are the best.',
      steps: [
        'For 24, 2 × 3 × 4 is better than 1 × 4 × 6.',
        'One less than the parts in each of the three directions.',
      ],
      words: [
        'Draw a block and imagine cutting it in three directions.',
        'Write 24 as three factors that are close to each other. These are the parts in each direction.',
        'To get 2 parts you need 1 cut, for 3 parts 2 cuts, and for 4 parts 3 cuts.',
        'Add the cuts of the three directions.',
      ],
      more: {
        q: 'What is the largest number of pieces that you can get from a cube with 7 cuts?',
        paper: [
          ['7 = 2 + 2 + 3', 'Share the cuts among the three directions, as equally as you can.'],
          ['3 × 3 × 4 = 36', 'Parts are one more than the cuts, so 3, 3 and 4. Multiply.'],
          { ans: '36' },
        ],
      },
      slip: 'Thinking that 24 pieces need 23 cuts. One cut through the whole block cuts many pieces at once.',
      try: {
        q: 'How many cuts are needed at least for 27 equal cubes?',
        paper: [['27 = 3 × 3 × 3', 'Three parts each way.'], ['2 + 2 + 2 = 6', '3 parts need 2 cuts.'], { ans: '6' }],
        a: '6.',
      },
    },
    opposite: {
      why: 'Every face of a cube touches four others, all except one: the one on the far side. So if you can name four neighbours of a face, the one that is left over must be opposite.',
      steps: [
        '“Y, O and B are adjacent” means that Y touches O and B.',
        'A cube has 6 faces: the face itself, 4 neighbours and 1 opposite.',
        'Two opposite pairs give you the third for free.',
      ],
      words: [
        'Write the six colours. Cross out Y itself and its four neighbours. Only V is left, so V is opposite to Y.',
      ],
      more: {
        q: 'On a dice, 1 touches 2, 3, 4 and 5. Also 2 touches 1, 3, 4 and 6. What is opposite 3?',
        paper: [
          ['1: ~~2~~ ~~3~~ ~~4~~ ~~5~~ → 6', '1 has four neighbours, so 6 is opposite 1.'],
          ['2: ~~1~~ ~~3~~ ~~4~~ ~~6~~ → 5', '5 is opposite 2.'],
          ['left: 3 and 4', 'The last two must be opposite each other.'],
          { ans: '4' },
        ],
      },
      slip: 'Assuming that opposite faces of a dice add up to 7. It is true for real dice, but in a question use only what is given.',
      try: {
        q: 'A cube has faces A to F. A touches B, C, D and E. What is opposite A?',
        paper: [['~~A~~ ~~B~~ ~~C~~ ~~D~~ ~~E~~ F', 'Cross out A and its four neighbours.'], { ans: 'F' }],
        a: 'F.',
      },
    },
    cuboid: {
      why: 'A cuboid is like a cube, only its three sides are different. The idea is the same: the paint is only on the outer layer. Take one layer off each end, and each side becomes 2 shorter.',
      steps: [
        'If any side is 2 or less, there is no inside, and the answer is 0.',
        'The two ends of the edge are corners.',
        'So the edges are 4 of length a, 4 of length b and 4 of length c.',
      ],
      words: [
        'Draw the block with its sides marked.',
        'Take 2 off each side. The height of 2 becomes 0, so nothing is left inside.',
      ],
      more: {
        q: 'A painted 6 × 5 × 4 block is cut into 1 cm cubes. How many have exactly two painted faces?',
        paper: [
          ['6 − 2 = 4,  5 − 2 = 3,  4 − 2 = 2', 'For each kind of edge, leave out the two corners.'],
          ['4 × (4 + 3 + 2) = 36', 'There are 4 edges of each length.'],
          { ans: '36' },
        ],
      },
      slip: 'Using the cube formula with 12 equal edges. In a cuboid the edges have three different lengths.',
      try: {
        q: 'A painted 5 × 4 × 3 block is cut into 1 cm cubes. How many have no paint?',
        paper: [['3 × 2 × 1 = 6', 'Take 2 off each side.'], { ans: '6' }],
        a: '6.',
      },
    },
    mirror: {
      why: 'A mirror on the side changes left and right but not up and down. If the left half of a letter is the same as its right half, the change can’t be seen. Fold the letter down the middle: if the two halves cover each other, it looks the same.',
      steps: [
        'Draw the letter and a line down the middle.',
        'There are 11 of them. Seven are consonants: H, M, T, V, W, X, Y.',
        'B, C, D, E and K are the same above and below, but not left and right. So they do change.',
      ],
      words: [
        'Draw the letters with a dotted line down the middle.',
        'Fold on the line in your mind. Do the two halves cover each other?',
        'H and T do. B, C and K open only to one side, so they turn around.',
      ],
      more: {
        q: 'Does the word TOMATO look the same in a mirror?',
        paper: [
          ['T O M A T O → all ✓', 'Each letter by itself looks the same.'],
          ['the order turns: O T A M O T', 'But left and right change, so the word is read from the other end.'],
          { ans: 'no: OTAMOT' },
        ],
      },
      slip: 'Mixing up the two kinds of symmetry. B looks the same in water below it, but not in a mirror beside it.',
      try: {
        q: 'Which of A, D, M and S look the same in a mirror?',
        paper: [['A ✓  D ✗  M ✓  S ✗', 'Fold each one down the middle.'], { ans: 'A and M' }],
        a: 'A and M.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0c': [
      'The paint is only on the outside, so remove one layer from every side.',
      'One layer goes from each end, so 2 in all.',
      'What is left is a smaller cube.',
    ],
    '1c': [
      'With n = 4, n − 2 = 2. So 8 corners, 12 × 2 on the edges, 6 × 4 on the faces and 2 × 2 × 2 inside.',
      'The four groups together must be all the small cubes. This is a good check.',
    ],
    '2c': [
      'Draw the cube and cut it in the middle, each way.',
      'Write 8 as three equal factors.',
      'One cut makes two parts.',
      'Add the cuts of the three directions.',
    ],
    '3c': [
      'Write all six faces. Cross out A and the four that it touches.',
      'Faces that touch share an edge, so they can’t be on opposite sides. Only F is left.',
    ],
  },

  why: {
    'csat-2018-A-035': [
      'Draw it. A side of 3 cm gives 3 small cubes along each edge.',
      'A small cube on an edge shows two sides. At a corner it shows three. So we want the edges without the corners.',
      'Each edge has 3 small cubes, and two of them are corners.',
      'A cube has 12 edges: option (a).',
    ],
    'csat-2017-A-058': [
      'Draw it. There are 4 small cubes along each side.',
      'The paint is only on the outside. So the cubes without paint are the ones that you can’t see.',
      'Take one layer off each end, so 4 becomes 2.',
      'A block of 2 × 2 × 2 is left inside: option (a).',
    ],
    'csat-2023-A-018': [
      'Find the size of the block. 125 is 5 × 5 × 5.',
      'A cube that is surrounded on all sides can’t be on the outside. So we want the inner ones.',
      'Take one layer off each end.',
      'The inner block: option (a).',
    ],
    'csat-2016-A-059': [
      'Draw one face. The small side is a quarter of the big one, so there are 4 by 4 squares on each face.',
      'Those at the rim of the face also touch another face, so they have more paint. Only the middle 2 by 2 have one painted side.',
      'All 6 faces are alike: option (b). It doesn’t matter that the colours are different.',
    ],
    'csat-2024-A-005': [
      'Draw it and think of cuts in three directions.',
      'Write 64 as three equal factors, because then the cuts are the fewest.',
      'The parts are always one more than the cuts.',
      'Three cuts in each of the three directions: option (b).',
    ],
    'csat-2025-A-015': [
      'Write 60 as three factors that are as close as possible. This gives the fewest cuts.',
      'Draw it: 3, 4 and 5 parts along the three sides.',
      'The cuts are one less than the parts each way. Statement I is right.',
      'The pieces without paint are inside. Take 2 off each side: 1, 2 and 3. Statement II is right. Option (c).',
    ],
    'csat-2023-A-079': [
      'Draw it and mark which colour is on which pair of faces.',
      'No paint means inside. Take 2 off each side. Statement 1 is right.',
      'Two colours meet on an edge. The blue face is 7 × 3 and the green one is 5 × 3. They share the side of 3, so they meet along the 3 cm edges.',
      'Each such edge has 3 small cubes. The two corners also have red, so only the middle one has just these two colours.',
      'There are 4 such edges, so 4 cubes and not 6. Statement 2 is wrong: option (a).',
    ],
    'csat-2015-A-054': [
      'Collect all that Y touches, from clues 1, 2 and 3. That makes four neighbours, so the one left, V, is opposite to Y.',
      'Do the same for B, from clues 1, 3 and 4. I is left, so I is opposite to B.',
      'Two pairs are found. The two colours left over, O and G, must be opposite to each other: option (c).',
    ],
    'csat-2021-A-017': [
      'The question asks only about consonants. Take the 5 vowels away from the 26 letters.',
      'Fold each one down the middle. These seven have two equal halves, so they look the same.',
      'All the others look different: option (b).',
    ],
  },
}
