// Fuller explanations for the assumption lesson. Format: see ../index.js.

export default {
  tools: {
    flip: {
      why: 'An assumption is like the leg of a table. Nobody talks about it, but the table stands on it. To know whether something is a leg, pull it out. If the table falls, it was needed. So say the opposite, and see whether the argument falls.',
      steps: [
        'Put “not” in the statement. Don’t change anything else.',
        'Read the author’s argument again and pretend that the opposite is true.',
        'If the author could still say the same thing, he never needed the statement.',
      ],
      words: [
        'Say the opposite of the statement.',
        'Now read the advice again. If swimming doesn’t prevent drowning, teaching it can’t cut the deaths. The advice makes no sense, so the author must have believed the statement.',
      ],
      more: {
        q: '“Put up lights in the park, so that people can walk there in the evening.” Is this assumed: “Some people want to walk in the evening”?',
        paper: [
          ['flip: nobody wants to walk in the evening', 'Say the opposite.'],
          ['then the lights are useless ✗', 'The advice breaks, so the statement was needed.'],
          { ans: 'valid' },
        ],
      },
      slip: 'Asking “is this true?” Ask instead “does the author need this?”',
      try: {
        q: '“Take the train, because it is cheaper than the bus.” Is this assumed: “The train is faster than the bus”?',
        paper: [['flip: the train is not faster', 'Say the opposite.'], ['still cheaper ✓', 'The reason still stands, so speed was never needed.'], { ans: 'not valid' }],
        a: 'Not valid.',
      },
    },
    strong: {
      why: 'An author needs only as much as the argument uses. If he says that something helps, he needs “it helps”. He doesn’t need “only this helps”. So a statement that says more than the passage has to be rejected, even if it goes in the same direction.',
      steps: [
        'Also watch for chief, essential, cannot, fully and solely.',
        'Put the two words next to each other: “helps” and “only way”.',
        'The statement must not be heavier than the passage.',
        'So a strong word should make you doubt. But check the passage before you decide.',
      ],
      words: [
        'The word that the passage uses. It is soft.',
        'The word that the statement uses. It says that nothing else can teach new words. The passage never goes that far.',
      ],
      more: {
        q: 'Passage: “Good roads can bring down the cost of vegetables.” Is this valid: “Bad roads are the main reason for costly vegetables”?',
        paper: [
          ['passage: ((can)) bring down', 'Roads play some part.'],
          ['statement: the ((main)) reason', 'This puts roads above everything else. Nobody has compared the reasons.'],
          { ans: 'not valid' },
        ],
      },
      slip: 'Reading over “main” and “chief” as if they were nothing. They are as strong as “only” in these questions.',
      try: {
        q: 'Passage: “Nobody can learn to swim from a book.” Is this valid: “Practice in water is essential for learning to swim”?',
        paper: [['“nobody can” = essential', 'The passage is just as strong, so the strong word is fine here.'], { ans: 'valid' }],
        a: 'Valid.',
      },
    },
    new: {
      why: 'If the author never spoke about free pumps, his argument can’t be resting on free pumps. New things come into the statement from the question setter, who hopes that you will fill the gap from your own knowledge.',
      steps: [
        'Usually it is a noun.',
        'It may be there in other words: “youth” for “the young”.',
        'Don’t ask whether it is a good idea.',
      ],
      words: [
        'What the passage talks about.',
        'What the statement talks about. Pumps are not in the passage. And they would not remove the silt, which is the cause that the author gives.',
      ],
      more: {
        q: 'Passage: “The river floods every year because its bed is full of sand.” Is this valid: “The people near the river are poor”?',
        paper: [
          ['passage: river, sand, floods', 'What the passage talks about.'],
          ['statement: poor people', 'This is new. The author doesn’t need it to explain the floods.'],
          { ans: 'not valid' },
        ],
      },
      slip: 'Throwing out a statement because its words are different. First ask whether the idea is there in other words.',
      try: {
        q: 'Passage: “The young rarely vote in this town.” Is this valid: “Voting is less common among youth here”?',
        paper: [['youth = the young,  less common = rarely', 'Every word has a partner. Nothing is new.'], { ans: 'valid' }],
        a: 'Valid.',
      },
    },
    opposite: {
      why: 'Authors often begin with the view that they don’t accept: “Many people think that …, but …”. If you read fast, you may take that view as the author’s own. These statements are made for fast readers.',
      steps: [
        'If you can’t say it in five words, read the last sentence again.',
        'It is only a question of sides.',
        'What comes after “but” is usually the author’s own view.',
      ],
      words: [
        'The author’s view in a few words.',
        'What the statement says he thinks. It is the very idea that he denies in the first sentence.',
      ],
      more: {
        q: 'Passage: “It is said that machines take away jobs. In truth, they have made more jobs than they have ended.” Is this valid: “The author fears that machines cause unemployment”?',
        paper: [
          ['“It is said” → other people', 'This is not the author’s own view.'],
          ['“In truth” → the author: more jobs', 'Here he speaks for himself.'],
          { ans: 'not valid, it is the opposite' },
        ],
      },
      slip: 'Missing a small “not” or “merely”. Underline them when you read the passage for the first time.',
      try: {
        q: 'Passage: “Silence is not weakness. It is often the hardest answer to give.” Is this valid: “The author respects silence”?',
        paper: [['not weakness, hardest answer → strength', 'He is on the side of silence.'], { ans: 'valid' }],
        a: 'Valid.',
      },
    },
    arrow: {
      why: '“Rain makes the road wet” and “a wet road makes rain” use the same words, but only one is true. A cause and its result can’t change places. When both words of the passage are there in the statement, we feel that it must be right. So check the direction.',
      steps: [
        'Look for words like because, leads to, due to, drives, makes.',
        'Use the same short names in both.',
        'It may be true in real life. But it is not what this passage says.',
      ],
      words: [
        'The passage: being poor comes first, and leaving school follows.',
        'The statement: leaving school comes first. This may also happen in life, but the passage doesn’t speak of it.',
      ],
      more: {
        q: 'Passage: “Because trust is low, people in this market ask for cash.” Is this valid: “Asking for cash has destroyed trust”?',
        paper: [
          ['passage: low trust → cash', '“Because” shows the cause.'],
          ['statement: cash → low trust', 'The arrow points the other way.'],
          { ans: 'not valid' },
        ],
      },
      slip: 'Being satisfied that both words are there. Check which one comes first.',
      try: {
        q: 'Passage: “Good sleep improves memory.” Is this valid: “Poor sleep may harm memory”?',
        paper: [['sleep → memory,  poor sleep → poor memory', 'The arrow points the same way in both: from sleep to memory.'], { ans: 'valid' }],
        a: 'Valid.',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0p': [
      'This is what we are told.',
      'Nobody says this aloud, but the advice needs it.',
      'This is the advice. Without the hidden line, clouds would be no reason for an umbrella.',
    ],
    '0c': [
      'Turn each one round. If an evening class can’t raise marks, the advice is useless, so (a) is needed. If Meena is not lazy, the advice still stands, so (b) is not needed.',
    ],
    '1c': [
      'Say the opposite of the statement.',
      'If nobody writes in it, the book can’t report anything. The advice breaks, so the statement was needed.',
    ],
    '2c': [
      'Look for the partner of each statement in the passage. “Keeps away” shows that fares matter. But “main reason” compares fares with all other reasons, and the passage never does that.',
    ],
  },

  why: {
    'csat-2017-A-026': [
      'Mark what leisure is, who misuses it, and who uses it well. Look closely at “some people” and “a minority”.',
      'Judge each one alone. Statement 1 says “always”, but the passage says “may” and “some”. For statement 2, match the words one by one: a minority is “some people”, creative is “new and original”, and mainspring is “chief source”. So only 2: option (b).',
    ],
    'csat-2024-A-072': [
      'Mark what the author says a flower is for. “Not”, “but” and “merely” show which side he is on.',
      'Say his view in one line. Beauty is an extra, and the real job is to bring insects.',
      'Both statements put him on the other side. He says that a flower has work to do, so it is no luxury, and its use is not its beauty. Neither is valid: option (d).',
    ],
    'csat-2018-A-049': [
      'Mark the three things that the statements talk about: money, development, and who is worried.',
      'Test each one alone. Statement 1 goes against “most countries”. Statement 2 is there in other words. For statement 3, flip it: if there were no need for money, “funding is vital” would make no sense. So it is needed.',
      'Use the sure ones. 1 is wrong, so (a) and (d) go. 2 is right, so (b) goes. (c) is left.',
    ],
    'csat-2019-A-004': [
      'Mark what the passage says about erosion: how much soil is lost, and what good soil does. It never says who causes the loss.',
      'Statement 1 says “major reason” for hunger in the whole world, which is too strong. In statement 2, “anthropogenic” means caused by people, and the cause is never given. Statement 3 follows from “trap carbon dioxide”.',
      'If 1 is wrong, (a) and (d) go. If 2 is wrong, (c) goes. (b) is left.',
    ],
    'csat-2023-A-064': [
      'Mark where privacy meets the economy, and where it meets new ideas.',
      'Say the opposite of statement 1. If privacy had no value for the economy, there would be no reason to speak of both together. So the author needs it.',
      'Say the opposite of statement 2. If the two were not linked, “no one will innovate” would be false. So he needs this too.',
      'Both flips break the passage, so both are valid: option (c). “Fundamental” is strong, but “no one” is just as strong.',
    ],
    'csat-2021-A-024': [
      'Mark the soft words: “in theory” and “able to”. The author is careful and doesn’t promise anything.',
      'Say it in one line. It is about how important growth is thought to be, and not about what it always does.',
      '“Essential” and “guarantees” are promises. The author gives none, so neither is valid: option (d).',
    ],
    'csat-2024-A-043': [
      'Mark what the parents are like and what the child does because of it.',
      'Say it in one line: parents control, so the child stays away.',
      'Statement 1 says the same in other words: “love of power” and “dogmatic” become “dominating and assertive”. Statement 2 speaks of respect and of modern times, and both are new. So option (a).',
    ],
    'csat-2025-A-022': [
      'Mark each sentence and ask: is this a fact or a cure? All of them are facts. The passage only shows the problem.',
      'Both statements offer a cure. Corporate farming, free insurance and subsidies are nowhere in the passage. So neither is valid: option (d), even if you like one of the ideas.',
    ],
    'csat-2019-A-005': [
      'Mark what can be seen and what can’t. The effects can be seen, but the power behind them can’t.',
      'Draw the arrow. Power is the cause and inequality is the result.',
      'Statement 1 adds “only”. Statement 2 turns the arrow round: inequality → power. Statement 3 is the passage in other words: you can’t measure the power, but you can study its effects. So option (b).',
    ],
    'csat-2021-A-023': [
      'Mark the causes and the result. Notice the exact words: fuel “prices”, and demand “from” some countries.',
      'Statement 1 blames countries, but the passage blames only prices. Statement 2 says that the crisis will be in those countries, but the passage says only that their demand could cause it. Small changes, but both fail: option (d).',
    ],
    'csat-2025-A-042': [
      'Mark what people can do alone, and what investment by companies does for them.',
      'Statement I follows the passage: investment makes clean things cheap and easy to get, so people change. Statement II says that people are “not capable”. But the passage says that they can do up to half. So only I: option (a).',
    ],
  },
}
