// Lesson: assumption questions in reading comprehension. Format: see ./index.js.

const TUTOR = 'Meena’s marks are low. She should join an evening class.'

export default {
  title: 'Assumption',
  intro: 'An assumption is what the author believes but does not say. The passage stands on it, like a house on its foundation. To test one, turn it into its opposite: if the passage falls apart, the assumption was needed.',

  basics: [
    {
      h: 'What is an assumption?',
      text: [
        'Someone says: “It’s cloudy, take an umbrella.” What are they silently believing? That clouds can bring rain. They never said it, but without it the advice makes no sense.',
        'That hidden belief is the assumption.',
      ],
      paper: [
        'said: it’s cloudy',
        ['hidden: clouds can bring rain', 'the assumption'],
        'said: take an umbrella',
      ],
      check: {
        q: `“${TUTOR}” What is assumed? (a) An evening class can raise marks. (b) Meena is lazy.`,
        paper: [{ items: { a: 'An evening class can raise marks.', b: 'Meena is lazy.' }, judge: { a: '✓ if classes can’t raise marks, why join?', b: '✗ the reason for low marks is not told' } }],
      },
    },
    {
      h: 'The flip test',
      text: [
        'Turn the statement into its opposite. Now read the passage again with this opposite in mind.',
        'If the passage no longer makes sense, the statement is a valid assumption. If the passage is still fine, it is not.',
      ],
      check: {
        q: '“Shops must keep a complaint book, so that customers can report bad service.” Is this assumed: “Some customers will write in the book”?',
        paper: [
          'flip: no customer will write in it',
          ['then why keep the book? ✗', 'the advice falls apart'],
          { ans: 'valid' },
        ],
      },
    },
    {
      h: 'How UPSC uses the word',
      text: [
        'UPSC is loose with this word. In many papers, “assumption” simply means “a statement you can safely accept from the passage”.',
        'So use two checks together. The flip test, and the same checks as for inference: is it too strong, is the passage silent, is it the opposite?',
        'A statement that repeats the passage’s idea in other words is usually counted as valid.',
      ],
      check: {
        q: 'Passage: “Even a small rise in fares keeps poor students away from college.” Valid or not? (1) Fares matter to poor students. (2) Fares are the main reason students leave college.',
        paper: [{ items: { 1: 'Fares matter to poor students.', 2: 'Fares are the main reason students leave college.' }, judge: { 1: '✓ the same idea in other words', 2: '✗ ((main)) reason: too strong' } }],
      },
    },
    {
      h: '“Neither” is a real answer',
      text: [
        'Students feel that at least one statement must be right. It need not be.',
        'In the two-statement assumption questions we tested since 2011, “Neither” was the answer in 20 of 54, which is 37%. A blind guess would give 25%.',
        'So don’t rescue a weak statement just to avoid “Neither”.',
      ],
      check: {
        q: 'You have crossed out both statements, with a clear reason for each. What do you mark?',
        paper: [{ ans: 'Neither, and move on' }],
      },
    },
  ],

  spot: {
    routine: [
      'See “the following assumptions have been made”? Get ready to judge each statement alone.',
      'Read the passage once. Say its point in one line.',
      'For each statement: is it too strong, is it new, is it the opposite? If it passes, flip it.',
      'Tick or cross each one, and only then look at the codes.',
    ],
    cues: [
      ['A plain, dull statement close to the passage', 'Flip it', 'flip'],
      ['only, always, guarantees, not capable, main reason', 'Too strong?', 'strong'],
      ['A scheme, subsidy, group or result not in the passage', 'Something new?', 'new'],
      ['“The author believes…”', 'Opposite of the author?', 'opposite'],
      ['A causes B in the passage, B causes A in the statement', 'Arrow turned round?', 'arrow'],
    ],
  },

  tools: [
    {
      id: 'flip', name: 'Flip it',
      when: 'A statement looks reasonable and close to the passage.',
      steps: ['Write the opposite of the statement.', 'Read the passage with it. Does the passage break?', 'Breaks → valid. Still fine → not valid.'],
      eg: '“We must teach swimming in schools to cut drowning deaths.” Is this assumed: “Knowing how to swim can prevent drowning”?',
      paper: [
        'flip: swimming does not prevent drowning',
        ['then why teach it? ✗', 'the argument breaks'],
        { ans: 'valid' },
      ],
    },
    {
      id: 'strong', name: 'Too strong?',
      when: 'The statement has only, always, all, never, guarantees, main or essential.',
      steps: ['Circle the strong word.', 'Compare it with the word used in the passage.', 'If the passage is softer, cross it out.', 'In statement questions, a strong word meant “not valid” 75% of the time in the PYQs we tested.'],
      eg: 'Passage: “Reading aloud helps children learn new words.” Is this valid: “Reading aloud is the only way to learn new words”?',
      paper: [
        'passage: helps',
        'statement: ((only)) way',
        { ans: 'not valid' },
      ],
    },
    {
      id: 'new', name: 'Something new?',
      when: 'The statement names a thing you did not read about.',
      steps: ['Underline the new thing: a scheme, a group of people, a result.', 'Look for it in the passage.', 'Not there, not even in other words? Cross it out.'],
      eg: 'Passage: “Village tanks are drying up because nobody removes the silt.” Is this valid: “Farmers should get free pumps”?',
      paper: [
        'passage: tanks, silt, nobody cleans',
        ['statement: free pumps', 'new'],
        { ans: 'not valid' },
      ],
    },
    {
      id: 'opposite', name: 'Opposite of the author?',
      when: 'The statement tells you what the author believes.',
      steps: ['Write the author’s own view in five words.', 'Compare. Same side, or the other side?', 'Watch for “not”, “merely” and “but” in the passage: they flip the meaning.'],
      eg: 'Passage: “The fort was not built for beauty. It was built to watch the river.” Is this valid: “The author thinks the fort was made as a showpiece”?',
      paper: [
        'author: built to watch the river',
        ['statement: built to show off', '“not built for beauty”'],
        { ans: 'not valid, it is the opposite' },
      ],
    },
    {
      id: 'arrow', name: 'Arrow turned round?',
      when: 'Both the passage and the statement talk of a cause and a result.',
      steps: ['Draw the passage as an arrow: cause → result.', 'Draw the statement as an arrow.', 'If the arrows point different ways, cross it out.'],
      eg: 'Passage: “Poverty pushes children out of school.” Is this valid: “Leaving school makes families poor”?',
      paper: [
        'passage: poor → out of school',
        'statement: out of school → poor',
        { ans: 'not valid here' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2017-A-026', answer: 'b', level: 'Easy', tool: 'strong',
      notice: 'Statement 1 has “always”. Statement 2 sounds like the last line in other words.',
      paper: [
        { mark: [['is not, of course, an accumulation of material possessions', 'things are not the great gift'], ['may be abused by people', 'some, not everyone'], ['the creative use of leisure by a minority in societies has been the mainspring of all human progress', 'mainspring = chief source']] },
        { judge: { 1: '✗ people ((always)): too strong', 2: '✓ last line in other words' } },
        { ans: '(b)' },
      ],
      check: 'minority = some people, creative = new and original, mainspring = chief source. Each word of statement 2 has a partner in the passage.',
    },
    {
      id: 'csat-2024-A-072', answer: 'd', level: 'Easy', tool: 'opposite',
      notice: 'Both statements tell you what the author believes. Get the author’s view first.',
      paper: [
        { mark: [['was not invented to please us', 'not for beauty'], ['to attract an insect', 'the real use'], ['merely a by-product', 'beauty is only a side effect']] },
        'Author: a flower does a job, and beauty is extra.',
        { judge: { 1: '✗ opposite: it has a purpose, it is no luxury', 2: '✗ opposite: its use is to attract insects' } },
        { ans: '(d)' },
      ],
      check: 'Both statements turn the author upside down, so “Neither” is right.',
    },
    {
      id: 'csat-2018-A-049', answer: 'c', level: 'Easy', tool: 'opposite',
      notice: 'Three statements. The first has a flat “not”, so test it first.',
      paper: [
        { mark: [['Funding is vital', 'money is needed'], ['given its need to finance development', 'climate and development are tied'], ['Most countries do indeed treat climate change as real threat', 'rich countries too']] },
        { judge: { 1: '✗ opposite: most countries see a real threat', 2: '✓ costs, plans, development: a complex matter', 3: '✓ flip: no need to find money. Then “funding is vital” breaks' } },
        ['1 ✗ → cut (a), (d)', '2 ✓ → cut (b)'],
        { ans: '(c)' },
      ],
      check: '“More severe for developing countries” does not mean “no problem for developed countries”.',
    },
    {
      id: 'csat-2019-A-004', answer: 'b', level: 'Medium', tool: 'new',
      notice: 'The passage is about soil, food and carbon. Check each statement for things it never says.',
      paper: [
        { mark: [['75 billion tonnes of fertile soil is lost to erosion', 'how much, but not who causes it'], ['alarming', 'a worry for food producers'], ['trap huge quantities of carbon dioxide', 'good soil → less carbon in the air']] },
        { judge: { 1: '✗ ((major)) reason, world-wide hunger: not said', 2: '✗ man-made? the cause is never given: new', 3: '✓ soil traps carbon, so saving soil helps the climate' } },
        ['1 ✗ → cut (a), (d)', '2 ✗ → cut (c)'],
        { ans: '(b)' },
      ],
      check: 'Statement 2 is widely believed. It fails only because this passage is silent on who causes erosion.',
    },
    {
      id: 'csat-2023-A-064', answer: 'c', level: 'Medium', tool: 'flip',
      notice: 'Both statements are mild and close to the passage. Flip each one.',
      paper: [
        { mark: [['the growth of the digital economy while keeping personal data of citizens secure', 'economy and privacy together'], ['No one will innovate in a surveillance-oriented environment', 'no privacy → no new ideas']] },
        'flip 1: privacy has no value to the economy → passage breaks',
        'flip 2: privacy and innovation are not linked → passage breaks',
        { judge: { 1: '✓ needed', 2: '✓ needed' } },
        { ans: '(c)' },
      ],
      check: '“Fundamental link” looks strong, but the passage is just as strong: “No one will innovate”.',
    },
    {
      id: 'csat-2021-A-024', answer: 'd', level: 'Medium', tool: 'strong',
      notice: '“Essential” in one statement and “guarantees” in the other. Both are strong words.',
      paper: [
        { mark: [['In theory', 'the author is careful'], ['are increasingly able to set aside some funds', 'able to, not sure to']] },
        'In one line: people treat growth as very important.',
        { judge: { 1: '✗ ((essential)) to be a developed country: not said', 2: '✗ ((guarantees)) fair sharing: not said' } },
        { ans: '(d)' },
      ],
      check: 'The passage says growth can help. It never says growth is a must, or that it reaches everyone.',
    },
    {
      id: 'csat-2024-A-043', answer: 'a', level: 'Medium', tool: 'new',
      notice: 'Who is being criticised here: the parents or the child? Find that first.',
      paper: [
        { mark: [['a disguise for love of power', 'parents want control'], ['so dogmatic', 'parents don’t listen'], ['the young seldom confide in them', 'so the child stays away']] },
        'In one line: controlling parents push the child away.',
        { judge: { 1: '✓ power, dogmatic = dominating and assertive', 2: '✗ respect, “modern times”: both new' } },
        { ans: '(a)' },
      ],
      check: 'Not confiding in someone is different from not respecting them. The passage says only the first.',
    },
    {
      id: 'csat-2025-A-022', answer: 'd', level: 'Medium', tool: 'new',
      notice: 'The question adds its own line: the gap “could have been reduced by”. The passage must offer cures for these to be valid.',
      paper: [
        { mark: [['never experienced a high-growth phase', 'a fact'], ['relative stagnation', 'a fact'], ['sharp contrast to non-agricultural growth', 'a fact, no cure given']] },
        { judge: { I: '✗ corporate farming: new', II: '✗ free insurance, subsidies: new' } },
        { ans: '(d)' },
      ],
      check: 'The passage only describes the problem. Any cure is your own idea, so both fail.',
    },
    {
      id: 'csat-2019-A-005', answer: 'b', level: 'Hard', tool: 'arrow',
      notice: 'Power and inequality: which causes which? Draw the arrow.',
      paper: [
        { mark: [['the economic power that drives it is invisible and not measurable', 'power → inequality'], ['Its effects are seen', 'the effects can be seen'], ['remain invisibly obscure', 'the power itself can’t be seen']] },
        'passage: power → inequality',
        { judge: { 1: '✗ ((only)) reason: too strong', 2: '✗ inequality → power: the arrow is turned round', 3: '✓ can’t measure it, but can see its effects' } },
        { ans: '(b)' },
      ],
      check: 'Statement 2 may be true in real life. In this passage the arrow runs only one way.',
    },
    {
      id: 'csat-2021-A-023', answer: 'd', level: 'Hard', tool: 'new',
      notice: 'Both statements sit very close to the passage. Compare them word by word.',
      paper: [
        { mark: [['high fuel prices', 'prices, not countries'], ['a surge in demand for food from the most populous emerging economies', 'where the demand is'], ['could be well poised to create a food crisis', 'demand there → crisis, place not told']] },
        { judge: { 1: '✗ “oil producing countries”: not blamed in the passage', 2: '✗ crisis ((in)) those economies: the passage says caused ((by)) them' } },
        { ans: '(d)' },
      ],
      check: 'Tiny changes: “fuel prices” became “oil countries”, and “caused by” became “happens in”.',
    },
    {
      id: 'csat-2025-A-042', answer: 'a', level: 'Hard', tool: 'strong',
      notice: 'Statement II is tempting, since the passage does say companies and governments are needed. Check its strength.',
      paper: [
        { mark: [['at best, half the reduction', 'people can do up to half'], ['more incentives to change through supply-side investments', 'investment → people change'], ['cheaper and more widely available', 'how it works']] },
        { judge: { I: '✓ investment makes it cheap, so people ((can)) change', II: '✗ people are ((not capable)): too strong. They need more incentives; they are not helpless' } },
        { ans: '(a)' },
      ],
      check: 'This is a close call. What decides it is “can result in” (soft) against “not capable” (hard).',
    },
  ],

  traps: [
    ['Accepting a good idea', 'A sensible policy is not an assumption. If the passage doesn’t lean on it, cross it out.'],
    ['Being afraid of “Neither”', 'It was the answer in 37% of the two-statement assumption questions we tested. Trust your crosses.'],
    ['Cutting every “should” or “must”', 'We tested this trick: it is no better than a guess. Check the passage instead.'],
    ['Missing a small swap', '“Fuel prices” for “oil countries”, “caused by” for “happens in”. Compare word by word when a statement looks almost the same.'],
    ['Using what you know', 'Man-made soil erosion is real, but if the passage doesn’t give the cause, it is not valid there.'],
  ],
  speed: 'Allow about 2 minutes: 60 seconds for the passage and 20 to 30 seconds for each statement. If the same passage has another question, do both together and save the reading time.',
}
