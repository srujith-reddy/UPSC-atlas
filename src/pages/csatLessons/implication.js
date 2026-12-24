// Lesson: implication, corollary and practical suggestion in reading comprehension. Format: see ./index.js.

const WELL = 'The village well has gone dry for the third summer in a row. The next well is four kilometres away.'

export default {
  title: 'Implication and practical suggestion',
  intro: 'An implication is what follows next. The passage gives you some facts; you say what they lead to, or what should be done about them. Take one step only. The right option is the nearest step, not the cleverest one.',

  basics: [
    {
      h: 'What does “imply” mean?',
      text: [
        'To imply is to point to something without saying it. “The shop shuts at six and it’s already ten to six” implies: hurry.',
        'An inference looks back: what must be true? An implication looks ahead: so what? In the exam the two overlap a lot, so the same checks work for both.',
      ],
      paper: [
        { text: WELL, mark: [['for the third summer in a row', 'not bad luck: a pattern'], ['four kilometres away', 'a long walk for water']] },
        { ans: 'so: the village needs a nearer, lasting source' },
      ],
      check: {
        q: 'Which is implied by the well passage? (a) People walk far for water in summer. (b) The village should be moved.',
        paper: [{ items: { a: 'People walk far for water in summer.', b: 'The village should be moved.' }, judge: { a: '✓ one step from the facts', b: '✗ a huge jump' } }],
      },
    },
    {
      h: 'Corollary: the same thing',
      text: [
        '“Corollary” means something that follows naturally from what was just said. Treat it exactly like “implication”.',
        'If the sun rises earlier in summer, a corollary is that summer mornings are bright early.',
      ],
      check: {
        q: '“All shops here are closed on Tuesday. Today is Tuesday.” What is a corollary?',
        paper: [
          'all shops closed on Tue + today is Tue',
          { ans: 'you can’t shop here today' },
        ],
      },
    },
    {
      h: 'Suggestion questions',
      text: [
        'Some questions ask for a “practical suggestion” or a “lasting solution”. Then your one step is from the problem to its fix.',
        'Three checks: does it solve this problem? Is it possible in practice? Does it last?',
      ],
      check: {
        q: 'Problem: heavy rain for one month, and no water for eleven. Which is the lasting fix? (a) Send water tankers. (b) Store the rain.',
        paper: [{ items: { a: 'Send water tankers.', b: 'Store the rain.' }, judge: { a: '✗ helps today, not next year', b: '✓ carries the extra water to the dry months' } }],
      },
    },
    {
      h: 'Soft answers win',
      text: [
        'An implication is a careful step, so the right option is often a soft one: can, may, some, often, risk.',
        'In the PYQs we tested, options with such words were right 37% of the time. A blind guess is right 25% of the time.',
        'Use this only to choose between two options that both fit the passage.',
      ],
      check: {
        q: 'Passage: “Some villages that planted trees saw their wells fill up again.” Which is safer? (a) Trees will end water shortage. (b) Trees can help wells recover.',
        paper: [{ items: { a: 'Trees will end water shortage.', b: 'Trees can help wells recover.' }, judge: { a: '✗ “will end”: too strong for “some villages”', b: '✓ “can help” matches' } }],
      },
    },
  ],

  spot: {
    routine: [
      'Read the question. “Implies” or “corollary” wants what follows. “Suggestion” or “solution” wants the fix.',
      'Read the passage and write its key fact or problem in a few words.',
      'Ask “so what?” and answer in one line.',
      'Strike out options that need two or more steps, are too strong, or solve another problem.',
    ],
    cues: [
      ['“Corollary”, “implies”', 'Ask “so what?”', 'sowhat'],
      ['“Practical suggestion”, “lasting solution”', 'Problem → fix', 'fix'],
      ['all, only, always, completely, automatically', 'Too strong?', 'strong'],
      ['Two facts that seem to clash', 'Join the two facts', 'join'],
      ['An option that is clever but far away', 'Count the steps', 'steps'],
    ],
  },

  tools: [
    {
      id: 'sowhat', name: 'Ask “so what?”',
      when: 'The question says implies, implication or corollary.',
      steps: ['Write the key fact in a few words.', 'Draw an arrow and ask: so what?', 'Write the first thing that comes, and stop there.'],
      eg: 'Passage: “The bridge can carry ten tonnes. Loaded sugarcane trucks weigh fifteen.” So what?',
      paper: [
        'bridge 10 t, truck 15 t',
        ['→ so what?', 'one step'],
        { ans: 'loaded trucks can’t safely use it' },
      ],
    },
    {
      id: 'fix', name: 'Problem → fix',
      when: 'The question asks for a suggestion or a solution.',
      steps: ['Write the problem and its cause.', 'The fix must remove that cause.', 'Prefer the one that is practical and lasts.'],
      eg: 'Passage: “Patients miss their tablets because the label is in a language they can’t read.” What is the practical suggestion?',
      paper: [
        'problem: tablets missed',
        'cause: label can’t be read',
        { ans: 'print labels in the local language' },
      ],
    },
    {
      id: 'strong', name: 'Too strong?',
      when: 'An option has all, only, always, completely, automatically or curtail.',
      steps: ['Circle the strong word.', 'Does the passage go that far?', 'If not, strike it out and look for a softer option on the same idea.'],
      eg: 'Passage: “Night buses have made late travel safer for many women.” Which one follows?',
      paper: [{ items: { a: 'Night buses make all travel safe.', b: 'Public transport can improve women’s safety.' }, judge: { a: '✗ ((all)) travel', b: '✓ “can improve”' } }],
    },
    {
      id: 'join', name: 'Join the two facts',
      when: 'The passage puts two facts side by side that seem to clash.',
      steps: ['Write fact 1 and fact 2.', 'Ask: how can both be true?', 'The missing link between them is the answer.'],
      eg: 'Passage: “The town has twenty doctors. Yet the sick wait for days.” How can both be true?',
      paper: [
        'fact 1: enough doctors',
        'fact 2: long wait',
        ['missing link', 'doctors ✓, reaching them ✗'],
        { ans: 'the way patients reach doctors is failing' },
      ],
    },
    {
      id: 'steps', name: 'Count the steps',
      when: 'An option is possible, but feels far from the passage.',
      steps: ['Count how many new things you must believe to reach the option.', 'None or one: keep it.', 'Two or more: strike it out.'],
      eg: 'Passage: “A new paint reflects sunlight and keeps roofs cool.” Which is nearer? (a) Homes may need less cooling. (b) The paint will make India a leading exporter.',
      paper: [{ items: { a: 'Homes may need less cooling.', b: 'The paint will make India a leading exporter.' }, judge: { a: '✓ one step: cool roof → cool home', b: '✗ made here? sold abroad? better than others? three steps' } }],
    },
  ],

  ladder: [
    {
      id: 'csat-2015-A-025', answer: 'c', level: 'Easy', tool: 'strong',
      notice: 'The passage is about one bird. Look at how wide each option is.',
      paper: [
        { mark: [['Flamingos', 'one kind of bird'], ['social and extremely loyal', 'they live as a group'], ['for protection', 'why the group matters']] },
        'So what? Living together protects the chicks.',
        { judge: { a: '✗ ((all)) species: only flamingos are described', b: '✗ ((only)) birds: not said', c: '✓ ((some)) species, better odds: right size', d: '✗ ((all)) species again' } },
        { ans: '(c)' },
      ],
      check: 'One example can prove “some”. It can never prove “all” or “only”.',
    },
    {
      id: 'csat-2017-A-001', answer: 'c', level: 'Easy', tool: 'sowhat',
      notice: 'A chain of causes. Draw it as arrows.',
      paper: [
        { mark: [['hasten the reduction of resources', 'climate → less to share'], ['political or even violent conflict', 'less to share → fights'], ['cloaked in the guise of identity or ideology', 'the real cause is hidden']] },
        'climate change → fewer resources → conflict',
        { judge: { a: '✗ ((always)): too strong', b: '✗ no solutions: not said', c: '✓ the whole chain', d: '✗ “cannot be resolved”: not said' } },
        { ans: '(c)' },
      ],
      check: 'Only (c) has all three links: environment, resources, conflict.',
    },
    {
      id: 'csat-2015-A-061', answer: 'd', level: 'Easy', tool: 'sowhat',
      notice: '“If there is an element common to all of them”: the author is handing you the link.',
      paper: [
        { mark: [['an element common to all of them', 'the point is coming'], ['many of them are the outcomes of economic reforms', 'reforms → inflation'], ['persistent high inflation', 'the result']] },
        { judge: { a: '✗ ((completely)) avoid, ((all)) subsidies: too strong', b: '✗ “not yet ready”: not said', c: '✗ “no solution”: not said', d: '✓ ((can often)): soft, and the same link' } },
        { ans: '(d)' },
      ],
      check: 'The passage explains, it doesn’t order. So (a), which is an order, goes too far.',
    },
    {
      id: 'csat-2018-A-008', answer: 'a', level: 'Easy', tool: 'steps',
      notice: 'Food now comes from everywhere, so it is harder to check. What is the nearest step?',
      paper: [
        { mark: [['increases consumers\' vulnerability', 'more risk'], ['harder to regulate and trace', 'why'], ['the world on our plates', 'more choice']] },
        'more choice from far away → more risk',
        { judge: { a: '✓ one step', b: '✗ ((all)) illnesses: passage says any stage', c: '✗ local food ((only)): a big jump', d: '✗ curtail trade: a big jump' } },
        { ans: '(a)' },
      ],
      check: '(c) and (d) are actions the passage never asks for. (a) simply restates where the facts lead.',
    },
    {
      id: 'csat-2016-A-066', answer: 'b', level: 'Medium', tool: 'sowhat',
      notice: 'One long sentence. Break it at “because”: result first, cause after.',
      paper: [
        { mark: [['difficulties in National Income comparisons', 'result: hard to compare'], ['without passing through the commercial channels', 'cause: some goods are never sold']] },
        'goods not sold → not counted → hard to compare',
        { judge: { a: '✗ ((entire)) output of rich countries: not said', b: '✓ same cause, same result', c: '✗ “should”: the author gives no advice', d: '✗ sign of underdevelopment: not the point' } },
        { ans: '(b)' },
      ],
      check: 'When the sentence is long, find “because”. It gives you both halves of the answer.',
    },
    {
      id: 'csat-2016-A-041', answer: 'c', level: 'Medium', tool: 'fix',
      notice: 'The passage describes a problem, and the options are all actions. So it is problem → fix.',
      paper: [
        { mark: [['killing transparency and competition', 'what goes wrong'], ['rich and the influential', 'who gains'], ['oligarchies that slow down the growth', 'the harm']] },
        'problem: secret deals for the few',
        { judge: { a: '✗ welfare schemes: another problem', b: '✗ licences to the poor: still favours, not openness', c: '✓ openness + share for everyone', d: '✗ which sector: another problem' } },
        { ans: '(c)' },
      ],
      check: '“Financial inclusion” is not in the passage. But “transparency” is the direct cure, and no other option has it.',
    },
    {
      id: 'csat-2024-A-062', answer: 'd', level: 'Medium', tool: 'sowhat',
      notice: 'The dashes hold the key: “with or without our agreement”. That is a warning.',
      paper: [
        { mark: [['gathering more of our personal data', 'what they do'], ['with or without our agreement', 'the danger'], ['observe consumer behaviour', 'they watch us']] },
        'So what? Our privacy at home is at risk.',
        { judge: { a: '✗ spending in factories: far away', b: '✗ helps the economy: this is a warning, not praise', c: '✗ comfort: true in life, not discussed', d: '✓ ((may)) have privacy risk' } },
        { ans: '(d)' },
      ],
      check: 'Match the feeling as well. A worried passage doesn’t lead to a cheerful option.',
    },
    {
      id: 'csat-2026-A-052', answer: 'c', level: 'Medium', tool: 'sowhat',
      notice: '“Salutary” means good for you. So the author is hopeful about AI.',
      paper: [
        { mark: [['its effects may be salutary', 'may be good'], ['freed up to spend more time on creative and rewarding tasks', 'better work for people']] },
        'AI takes the dull work → people do better work',
        { judge: { a: '✗ ((no)) work left: opposite', b: '✗ about older tools; the author’s point is the good side', c: '✓ “more fulfilling” = creative and rewarding', d: '✗ opposite: earlier waves raised alarm too' } },
        { ans: '(c)' },
      ],
      check: '(d) is directly wrong: the first line says earlier technology “stoked concerns of job losses”. The key for 2026 is provisional.',
    },
    {
      id: 'csat-2022-A-073', answer: 'd', level: 'Medium', tool: 'fix',
      notice: 'Too much water for four months, too little for eight. The fix must move water across time, not just place.',
      paper: [
        { mark: [['floods and droughts', 'both problems'], ['during 120 days (June to September)', 'too much now'], ['for its consumption throughout the year', 'needed later']] },
        'fix = save the extra, use it later',
        { judge: { a: '✗ concrete tanks and canals only: costly, no recharge below ground', b: '✗ changes demand, doesn’t store the flood', c: '✗ moves water from place to place, not from month to month', d: '✓ stores above (dams) and below (aquifers)' } },
        { ans: '(d)' },
      ],
      check: '(a) also stores water, so it is the closest rival. (d) covers both ways of storing, on the ground and under it, and lasts longer.',
    },
    {
      id: 'csat-2018-A-052', answer: 'b', level: 'Hard', tool: 'steps',
      notice: 'Ice melts, resources open up, countries rush in. Ask “so what?” for the world.',
      paper: [
        { mark: [['now accessible for a longer period', 'ice melts → resources open'], ['no legal regime protecting the Arctic', 'no rules'], ['scramble for great chunks', 'countries compete']] },
        'melting → open sea → countries compete',
        { judge: { a: '✗ India: not mentioned', b: '✓ countries competing = geopolitics', c: '✗ “will solve” the shortage: too strong', d: '✗ no comparison of amounts' } },
        { ans: '(b)' },
      ],
      check: '“Geopolitics” is a big word for a simple thing: countries competing over places. The word “scramble” proves it.',
    },
    {
      id: 'csat-2017-A-065', answer: 'a', level: 'Hard', tool: 'join',
      notice: 'Record food production, yet a quarter of the world’s undernourished people. Two facts that clash.',
      paper: [
        { mark: [['record production of food grains', 'fact 1: plenty of food'], ['home to a quarter of all undernourished people', 'fact 2: many go hungry']] },
        ['plenty + hungry → how?', 'food is not reaching people'],
        { judge: { a: '✓ farm-to-fork = the missing link', b: '✗ ((automatically)): we already grow a lot, and hunger remains', c: '✗ “not necessary”: not said', d: '✗ “ultimately eliminate”: too strong, and skips the link' } },
        { ans: '(a)' },
      ],
      check: 'The passage never says “supply chain”. You find it by asking how both facts can be true together.',
    },
    {
      id: 'csat-2020-A-001', answer: 'd', level: 'Hard', tool: 'fix',
      notice: 'Many numbers about jobs. The last sentence tells you where the missing jobs can come from.',
      paper: [
        { mark: [['not generating the additional jobs the country needs', 'services: not enough'], ['close only half the jobs gap', 'e-commerce: only half'], ['Only those sectors that drive domestic demand such as health and education', 'the other half: social sectors']] },
        'more jobs ← more health and education',
        { judge: { a: '✗ stopping migration: not asked for', b: '✗ working conditions: a side detail', c: '✗ opposite: services are not creating enough', d: '✓ health + education = social sector' } },
        { ans: '(d)' },
      ],
      check: '“Imperative” is strong, but so is the passage: “Only those sectors”. A strong option is fine when the passage is equally strong.',
    },
  ],

  traps: [
    ['Jumping too far', '“Harder to trace” does not mean “stop all trade”. Take one step and stop.'],
    ['Solving another problem', 'Welfare schemes and awareness drives sound right everywhere. Check that they remove the cause in this passage.'],
    ['Missing the mood', 'If the passage is a warning, a cheerful option is wrong. If it is hopeful, a gloomy one is.'],
    ['From one example to everyone', 'One bird, one country, one case can prove “some”, never “all”.'],
    ['Fear of new words', 'The right option often uses a bigger word for the same idea: geopolitics, social sector, sequestration. Translate it before you cut it.'],
  ],
  speed: 'About 2 minutes. Spend the first minute on the key fact and your “so what?”. If two options are left, choose the one that needs fewer steps, then the softer one.',
}
