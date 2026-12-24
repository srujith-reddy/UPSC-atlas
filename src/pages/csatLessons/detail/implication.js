// Fuller explanations for the implication lesson. Format: see ../index.js.

export default {
  tools: {
    sowhat: {
      why: 'An implication is the next step after the facts. The passage walks up to a door and stops there. You only have to open that door. If you walk on through three more rooms, you are in a story of your own.',
      steps: [
        'Numbers and causes are usually the key facts.',
        'Answer aloud, in simple words.',
        'The first answer is close to the passage. The third one is already far away.',
      ],
      words: [
        'Two facts next to each other. The truck is heavier than what the bridge can carry.',
        'The first thing that comes: such trucks should not go over it. “Farmers will lose money” is a second step, and “the government must build a new bridge” is a third.',
      ],
      more: {
        q: 'Passage: “The well gives 200 litres a day. The village needs 500.” So what?',
        paper: [
          ['has 200, needs 500', 'The two facts.'],
          ['500 − 200 = 300 short', 'One step. Don’t go on to say who should do something.'],
          { ans: 'the well alone can’t meet the need' },
        ],
      },
      slip: 'Going too far. “People will leave the village” may happen, but it is not the first step.',
      try: {
        q: 'Passage: “The last train leaves at ten. The show ends at eleven.” So what?',
        paper: [['train 10, show 11', 'The show ends after the train has gone.'], { ans: 'those who stay to the end can’t go home by train' }],
        a: 'Those who stay to the end miss the last train.',
      },
    },
    fix: {
      why: 'If the roof leaks, you don’t buy a bigger bucket. You mend the roof. A good solution goes to the cause. The wrong options usually fight the result, or they fight some other problem.',
      steps: [
        'Two short lines on your sheet are enough.',
        'Test it: if we do this, does the problem stop?',
        'If two options work, take the one that lasts and that people can really do.',
      ],
      words: [
        'What is going wrong.',
        'Why it goes wrong. Free tablets or more doctors don’t make the label easier to read. So the fix has to change the label.',
      ],
      more: {
        q: 'Passage: “The park floods every monsoon because its drains are full of plastic.” Which is the lasting solution?',
        paper: [
          ['problem: floods', 'What is going wrong.'],
          ['cause: plastic in the drains', 'Pumping out the water helps for a day. The plastic will be there next time.'],
          { ans: 'clear the drains and keep plastic out' },
        ],
      },
      slip: 'Choosing the biggest or the most costly plan. Big is not the same as right.',
      try: {
        q: 'Passage: “Complaints are lost, as they are written on loose paper.” What is the practical suggestion?',
        paper: [['cause: loose paper', 'So change how they are written down.'], { ans: 'keep them in a register or on a computer' }],
        a: 'Record them in one place.',
      },
    },
    strong: {
      why: 'What follows from a passage can’t be stronger than the passage. If the facts say “many women”, you can’t end with “all travel”. A conclusion may be weaker than the facts, but never stronger.',
      steps: [
        '“Automatically” and “completely” are strong too, though they don’t look so.',
        'Look for the word in the passage that does the same job.',
        'The softer twin is often the answer.',
      ],
      words: ['The passage says safer, late travel, many women. (a) turns this into all travel and full safety. (b) stays soft with “can improve”, so it follows.'],
      more: {
        q: 'Passage: “In several towns, bicycle lanes have reduced accidents.” Which one follows?',
        paper: [
          { items: { a: 'Bicycle lanes will end road accidents.', b: 'Bicycle lanes can make roads safer.' }, judge: { a: '✗ “end” is more than “reduced”', b: '✓ “can”: soft' }, why: 'The facts are “several towns” and “reduced”. (b) says no more than this. (a) promises that accidents will be gone.' },
        ],
      },
      slip: 'Missing quiet strong words, like “will end”, “ensures” and “eliminates”.',
      try: {
        q: 'Passage: “Some students learn better with music.” Does “music improves learning for everyone” follow?',
        paper: [['some → ((everyone))', 'The option is stronger than the passage.'], { ans: 'no' }],
        a: 'No.',
      },
    },
    join: {
      why: 'When two facts seem to fight, the author wants you to ask why. There are enough doctors, and still people wait. Both are true. So something between the doctor and the patient is broken, and that missing thing is the answer.',
      steps: [
        'Look for yet, still, despite, even though.',
        'Don’t deny either of them.',
        'The right option must explain both facts, not just one.',
      ],
      words: [
        'The first fact. So the number of doctors is not the problem.',
        'The second fact. It seems to go against the first.',
        'What could make both true? The two don’t come together. “Bring in more doctors” would ignore the first fact.',
      ],
      more: {
        q: 'Passage: “The library has a lakh of books. Yet few of them have been opened in ten years.” How can both be true?',
        paper: [
          ['fact 1: plenty of books', 'So buying more books is not the answer.'],
          ['fact 2: hardly anyone reads them', 'The books and the readers don’t meet.'],
          { ans: 'the books don’t match what readers want, or readers can’t get to them' },
        ],
      },
      slip: 'Choosing an option that repairs only one fact, like “more doctors” or “more books”.',
      try: {
        q: 'Passage: “The country grows more fruit than ever. Yet fruit costs more in its cities.” What may be the missing link?',
        paper: [['plenty on the farm, costly in the city', 'So something happens on the way between them.'], { ans: 'transport, storage or middlemen' }],
        a: 'Something on the way from the farm to the city.',
      },
    },
    steps: {
      why: 'Every step away from the passage needs something new to be true. One small step is safe. After three steps, all three things have to be true, and the passage has not told you any of them. So the nearest option wins.',
      steps: [
        'Write each hidden belief as a small question.',
        'One step from ordinary common sense is fine.',
        'An option may be possible and still be too far.',
      ],
      words: ['For (a) you need just one step: a cool roof makes a cooler home. For (b) you have to believe that it will be made here, that others will buy it, and that no other country does better. That is three.'],
      more: {
        q: 'Passage: “A new app tells farmers when rain is coming.” Which is nearer? (a) Farmers can plan their work better. (b) Farmers’ incomes will double.',
        paper: [
          { items: { a: 'Farmers can plan their work better.', b: 'Farmers’ incomes will double.' }, judge: { a: '✓ one step: know the rain → plan', b: '✗ better crop? good price? twice as much?' }, why: '(a) comes straight from knowing about the rain. (b) needs a better crop, a good price, and exactly double.' },
        ],
      },
      slip: 'Choosing the most exciting result. The right one is usually the plain one.',
      try: {
        q: 'Passage: “The school has got electricity.” Which is nearer: (a) “Fans can be used in class” or (b) “Results will improve”?',
        paper: [['electricity → fans ✓', 'One step.'], ['electricity → comfort → more study → better results', 'Three steps.'], { ans: '(a)' }],
        a: '(a).',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0p': [
      'Mark the two hard facts: no water for three summers, and the next well is far. Then ask “so what?” The first thing that comes is what is implied.',
    ],
    '0c': [
      'Count the steps from the facts. For (a), a dry well and a far one mean a long walk: one step. For (b), somebody must decide to move everyone: far too many steps.',
    ],
    '1c': [
      'Put the rule and the fact next to each other. The rule covers today, so it must hold today.',
    ],
    '2c': [
      'Ask what the cause is: there is rain, but it is not kept. (a) helps for a day. (b) keeps the rain for the dry months.',
    ],
    '3c': [
      'The passage says “some villages”. So the conclusion must stay soft. “Can help” is soft, and “will end” is a promise.',
    ],
  },

  why: {
    'csat-2015-A-025': [
      'Mark who the passage is about, how they live, and what it gives them. It is only about flamingos.',
      'Ask “so what?” Living in a group keeps the young ones safe.',
      'Now check the size. From one kind of bird you can say “some species”, but never “all” or “only”. (c) is the only one that says “some”.',
    ],
    'csat-2017-A-001': [
      'Mark the links in order: climate, then resources, then fights. The last line says that people give other names to the fight.',
      'Draw it as a chain. Now you can see what leads to what.',
      'The right option must have the whole chain. (c) has it. (a) says “always”, and (b) and (d) say that nothing can be done, which the passage never says.',
    ],
    'csat-2015-A-061': [
      'Mark the common cause. The passage goes through the reasons for high prices and says that many of them come from reforms.',
      '(d) has the same link, reforms → inflation, and says it softly: “can often”. (a) tells India to avoid everything “completely”. (b) and (c) give verdicts that the passage doesn’t give.',
    ],
    'csat-2018-A-008': [
      'Mark what we gain and what we risk. We gain food from the whole world, but it is harder to check and to trace.',
      'Join the two with an arrow.',
      '(a) is this arrow in one sentence. (c) and (d) tell people to stop buying from far away, which is a big jump. The passage only warns.',
    ],
    'csat-2016-A-066': [
      'The sentence is long, so split it at “because”. The result comes before it and the cause comes after it.',
      'Make a chain of the two halves. What a family grows and eats itself is never sold, so nobody counts it, and the totals can’t be compared fairly.',
      '(b) has the same cause and the same result. (c) says “should”, but the author is not giving advice. (a) makes a claim about rich countries that isn’t there.',
    ],
    'csat-2016-A-041': [
      'Mark what goes wrong, who gains from it, and what harm it does.',
      'Write the problem in a few words. The fix must stop secret deals for a few.',
      'If deals are open, they can’t be secret. So “transparency” in (c) goes straight to the cause. (a), (b) and (d) leave the secret deals as they are.',
    ],
    'csat-2024-A-062': [
      'Mark the words that sound worried: personal data, “without our agreement”, “observe”.',
      'Ask “so what?” Somebody may know what we do in our own homes.',
      '(d) says just that, and softly: “may”. The other three are cheerful, but the passage is a warning.',
    ],
    'csat-2026-A-052': [
      'Mark the author’s feeling. “Salutary” means doing good. And people will be free for better work.',
      'Draw it: AI does the dull part, so people get the interesting part.',
      '“More fulfilling tasks” is the same as “creative and rewarding tasks”, so (c). (a) says the opposite, with “no work left”.',
    ],
    'csat-2022-A-073': [
      'Mark the two problems and their timing. There is too much water in four months and too little later.',
      'So the cure is to keep the extra water for the dry months.',
      'Ask of each option: does it keep June’s water until March? (d) does, both in dams and under the ground. (c) only moves water from one place to another, and (b) only changes how much is used.',
    ],
    'csat-2018-A-052': [
      'Mark the three facts: the ice opens the sea, there are no rules, and countries rush in.',
      'Join them in a chain.',
      'The end of the chain is countries competing over a place, which is called geopolitics. So (b). (a) speaks of India, which is not there, and (c) and (d) promise or compare too much.',
    ],
    'csat-2017-A-065': [
      'Mark the two facts that don’t seem to fit: a record amount of food, and a quarter of the world’s undernourished people.',
      'Ask how both can be true. The food is there, but it doesn’t get to those who need it.',
      '“Farm-to-fork” is the way that food travels from the field to the plate. (a) mends exactly this. (b) wants to grow more food, but there is already a record amount.',
    ],
    'csat-2020-A-001': [
      'Mark who doesn’t give enough jobs, and who could. Notice “only” before health and education.',
      'Draw it from the goal backwards: for more jobs, we need more health and education.',
      'Health and education are called the social sector, so (d). “Imperative” is a strong word, but the passage says “only those sectors”, which is just as strong.',
    ],
  },
}
