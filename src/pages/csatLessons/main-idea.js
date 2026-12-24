// Lesson: main idea, message, crux and tone in reading comprehension. Format: see ./index.js.

const PARK = 'The old park has broken swings, dry taps and no lights. Yet every evening it is full. People here have nowhere else to sit together.'

export default {
  title: 'Main idea, message and tone',
  intro: 'These questions ask for the one point the author wants you to carry home. The wrong options are usually true, but too small, too big, or a step the author never takes. The best tool is simple: say the passage in one line before you look at the options.',

  basics: [
    {
      h: 'Topic, detail and main idea',
      text: [
        'Topic: what the passage is about, in two or three words. “Old park.”',
        'Detail: one fact in it. “The taps are dry.”',
        'Main idea: what the author says about the topic. “A poor park still matters, because people have no other place to meet.”',
        'Options that give only a detail are the most common trap.',
      ],
      paper: [
        { text: PARK, mark: [['broken swings, dry taps and no lights', 'details'], ['Yet every evening it is full', 'the turn'], ['nowhere else to sit together', 'the reason: main idea is here']] },
      ],
      check: {
        q: 'Which is the main idea of the park passage? (a) The park has no lights. (b) The park matters because people need a place to meet.',
        paper: [{ items: { a: 'The park has no lights.', b: 'The park matters because people need a place to meet.' }, judge: { a: '✗ one detail', b: '✓ covers all three sentences' } }],
      },
    },
    {
      h: 'Say it in one line',
      text: [
        'After reading, look away and finish this sentence: “The author is telling me that …”. Use your own words.',
        'If you can’t finish it, read only the last two sentences again.',
      ],
      check: {
        q: 'Passage: “We test children on dates and names. We rarely ask them why anything happened. Then we wonder why they find history dull.” Say it in one line.',
        paper: [
          ['dates and names, not why → dull', 'what the author links'],
          { ans: 'teach the “why” to make history interesting' },
        ],
      },
    },
    {
      h: 'Where the point hides',
      text: [
        'After a turning word: but, yet, however, meanwhile, today there is a need.',
        'In the last sentence, very often.',
        'In a question the author asks, and then answers.',
        'An example (“for instance”) is never the main idea. It only supports it.',
      ],
      check: {
        q: 'Passage: “Solar lamps are cheap today. They are easy to carry. But without a repair shop nearby, most lie broken within a year.” What is the point?',
        paper: [
          { text: 'Solar lamps are cheap today. They are easy to carry. But without a repair shop nearby, most lie broken within a year.', mark: [['But without a repair shop nearby', 'the turn'], ['broken within a year', 'the point']] },
          { ans: 'lamps need repair services too' },
        ],
      },
    },
    {
      h: 'Message and tone',
      text: [
        'Message: what the author wants people to do or understand. It is the main idea, turned into advice.',
        'Problem in the passage → message is the fix for that same problem. Not for some other problem.',
        'Tone: how the author feels. Look for feeling words: “alarming” (worried), “regrettably” (sad), “surely we can” (hopeful).',
      ],
      check: {
        q: 'Passage: “Factories pour dye into the river, and the wells beside it have turned red.” Which message fits? (a) Treat the dye before it is let out. (b) Teach people about nature.',
        paper: [{ items: { a: 'Treat the dye before it is let out.', b: 'Teach people about nature.' }, judge: { a: '✓ fixes the very problem described', b: '✗ good, but too general' } }],
      },
    },
  ],

  spot: {
    routine: [
      'Read the question line: central idea, crux, crucial message, sums up, author’s view. All need the whole passage in one line.',
      'Read once. Underline the turn and the last sentence.',
      'Write your one line before looking at the options.',
      'Strike out: too small, too big, advice for another problem. What is left should match your line.',
    ],
    cues: [
      ['“Central idea”, “crux”, “sums up”', 'Say it in one line', 'oneline'],
      ['but, yet, however, the last sentence', 'Follow the turn', 'turn'],
      ['An option on one fact, or on the whole world', 'Too small or too big?', 'size'],
      ['“Critical / crucial / practical message”', 'Match the fix to the problem', 'fix'],
      ['Two options that both look right', 'Compare the difference', 'close'],
    ],
  },

  tools: [
    {
      id: 'oneline', name: 'Say it in one line',
      when: 'Always. This is the first step in every main-idea question.',
      steps: ['Look away from the passage.', 'Finish the sentence: “The author is telling me that …”.', 'Keep it under twelve words.', 'Choose the option closest to your line in meaning, not in words.'],
      eg: 'Passage: “A map shows the road. It cannot show the mud, the heat or the company you will have.” Say it in one line.',
      paper: [
        ['map → road only', 'mud, heat, company → real experience'],
        { ans: 'knowing about a thing is not living it' },
      ],
    },
    {
      id: 'turn', name: 'Follow the turn',
      when: 'The passage has but, yet, however, or ends with a strong sentence.',
      steps: ['Circle the turning word.', 'What comes before it is usually the common view.', 'What comes after it is usually the author’s view. That is your main idea.'],
      eg: 'Passage: “Everyone praises the new bridge. But the ferrymen who lost their work were never asked.” What is the author’s point?',
      paper: [
        'before: everyone is happy',
        '((But)) → ferrymen forgotten',
        { ans: 'progress ignored those it hurt' },
      ],
    },
    {
      id: 'size', name: 'Too small or too big?',
      when: 'An option seems true but doesn’t feel right.',
      steps: ['Too small: it covers one sentence only.', 'Too big: it speaks of “any”, “all” or “the only way”, when the passage speaks of one case.', 'Right size: it covers every main sentence and stops there.'],
      eg: 'The passage gives three ways in which city trees cool the streets. Which option has the right size?',
      paper: [{ items: { a: 'Neem trees give shade.', b: 'Trees can solve all city problems.', c: 'Trees keep cities cooler.' }, judge: { a: '✗ too small: one tree, one way', b: '✗ too big: ((all)) problems', c: '✓ right size' } }],
    },
    {
      id: 'fix', name: 'Match the fix to the problem',
      when: 'The question asks for a message, and the options are pieces of advice.',
      steps: ['Write the problem in the passage in four or five words.', 'Write what causes it, if the passage says so.', 'The right message removes that cause. Advice for another problem is wrong, however good it is.'],
      eg: 'Passage: “Half the vegetables rot on the way to the market, for want of cold trucks.” What is the practical message?',
      paper: [
        'problem: vegetables rot',
        'cause: no cold trucks',
        { ans: 'provide cold transport' },
      ],
    },
    {
      id: 'close', name: 'Compare the last two',
      when: 'Two options are left and both look right.',
      steps: ['Put them side by side. Find the words that are different.', 'Check only those words against the passage.', 'Strike out the one with a word the passage can’t support.'],
      eg: 'Passage: “Reading for ten minutes a day keeps the mind active in old age.” Two options are left. Which one?',
      paper: [{ items: { a: 'Reading helps older people stay alert.', b: 'Reading prevents diseases of old age.' }, judge: { a: '✓ alert = active mind', b: '✗ “diseases”: the passage never says this' } }],
    },
  ],

  ladder: [
    {
      id: 'csat-2017-A-067', answer: 'b', level: 'Easy', tool: 'oneline',
      notice: 'Old-style English, but the idea is short. Look for the word that repeats the point: consent, voice.',
      paper: [
        { mark: [['by his own consent', 'he must agree first'], ['has not had a voice to put himself under', 'no voice → no duty to obey']] },
        'In one line: a government needs the people’s consent.',
        { judge: { a: '✗ wealth is not discussed', b: '✓ consent of the governed', c: '✗ a voice for the poor, not rule by the poor', d: '✗ taking from the rich: not discussed' } },
        { ans: '(b)' },
      ],
      check: '“Poorest” and “greatest” tempt you towards money. The author is talking about a say in government.',
    },
    {
      id: 'csat-2016-A-044', answer: 'd', level: 'Easy', tool: 'turn',
      notice: 'First what happened, then “Today there is a need”. The point is in the second sentence.',
      paper: [
        { mark: [['mainly serve middle-class and upper middle-class society', 'the problem: others left out'], ['does not exclude the common man', 'the point']] },
        'In one line: banks must serve ordinary people too.',
        { judge: { a: '✗ automation is what we already have', b: '✗ too big: the entire public finance system', c: '✗ joining banks and non-banks: not said', d: '✓ inclusion = “does not exclude”' } },
        { ans: '(d)' },
      ],
      check: '“Not exclude” and “include” are the same idea. The option just turns the words round.',
    },
    {
      id: 'csat-2016-A-064', answer: 'a', level: 'Easy', tool: 'oneline',
      notice: '“Simply put” is a gift: the author is about to give you the main idea.',
      paper: [
        { mark: [['Simply put', 'main idea coming'], ['on the rise throughout the developing world', 'demand is growing'], ['a greater toll on the world\'s resources', 'the harm']] },
        'In one line: more meat and milk, more load on the earth.',
        { judge: { a: '✓ demand + burden: both halves', b: '✗ health: the passage is about resources', c: '✗ changing habits: not the point', d: '✗ opposite: the author does tell us which is better' } },
        { ans: '(a)' },
      ],
      check: 'The passage calls the “which diet is best” question urgent, and then answers it. So (d) can’t be right.',
    },
    {
      id: 'csat-2018-A-033', answer: 'b', level: 'Easy', tool: 'close',
      notice: '“This theory is false”: the author’s view starts right after it.',
      paper: [
        { mark: [['This theory is false', 'not only by birth'], ['can be acquired and can indeed be taught', 'the view, in plain words'], ['in time of war', 'just an example']] },
        { judge: { a: '✗ war ((only)): it was an example', b: '✓ same words as the passage', c: '✗ “surprise” is not about numbers', d: '✗ “very few”: not said' } },
        { ans: '(b)' },
      ],
      check: '(a) and (b) both say it can be taught. The one word “only” separates them.',
    },
    {
      id: 'csat-2017-A-004', answer: 'b', level: 'Medium', tool: 'fix',
      notice: '“Crucial message”: find the problem, then the fix the author wants.',
      paper: [
        { mark: [['ideas of purity and pollution', 'cause 1'], ['not wanting pits or septic tanks to fill', 'cause 2'], ['they have to be confronted and dealt properly', 'the author wants these ideas changed']] },
        'problem: people think toilets and pits are impure',
        { judge: { a: '✗ “cannot be removed”: then why confront them?', b: '✓ changes both causes', c: '✗ “cannot change”: same mistake as (a)', d: '✗ blames people; the author gives other reasons' } },
        { ans: '(b)' },
      ],
      check: '(a) and (c) say nothing can be done. The author says something must be done. Hopeless options rarely fit a passage that asks for action.',
    },
    {
      id: 'csat-2021-A-071', answer: 'c', level: 'Medium', tool: 'size',
      notice: 'Merchants, ships, then space: examples from different times. What is common to all?',
      paper: [
        { mark: [['searching less for knowledge than for gold and spices', 'money first'], ['the driver for opening frontiers has always been the search for resources', 'main idea, in one sentence'], ['Science and curiosity are weaker drivers', 'they matter, but less']] },
        { judge: { a: '✗ too big: ((any)) human endeavour. Passage: only new frontiers', b: '✗ too small: only space', c: '✓ frontiers + economic reasons, “principally”', d: '✗ risk-taking is only a detail' } },
        { ans: '(c)' },
      ],
      check: '“Principally” leaves room for science as a weaker reason, just as the passage does.',
    },
    {
      id: 'csat-2023-A-011', answer: 'c', level: 'Medium', tool: 'turn',
      notice: 'The last sentence carries feeling: “cannot afford such recklessness”. What is reckless?',
      paper: [
        { mark: [['or it might not', 'technology may not save us'], ['do not hedge against the threat of uncertain outcomes fail', 'hedge = keep a backup'], ['cannot afford such recklessness', 'the message']] },
        'In one line: don’t sit and wait for technology.',
        { judge: { a: '✗ firms are used only as a comparison', b: '✗ ((only)) solution: opposite, it may not work', c: '✓ waiting = the recklessness', d: '✗ new industries: advice not given' } },
        { ans: '(c)' },
      ],
      check: 'Businesses appear in the passage only as an example. Options (a) and (d) turn the example into the point.',
    },
    {
      id: 'csat-2025-A-072', answer: 'd', level: 'Medium', tool: 'size',
      notice: 'Hard words, simple idea. Two sides: trust is risky, trust is valuable.',
      paper: [
        { mark: [['being vulnerable to others', 'risk'], ['willingness to expose oneself to betrayal', 'risk again'], ['a super-commodity in the social market', 'very valuable']] },
        'In one line: trust is risky but valuable.',
        { judge: { a: '✗ opposite: enterprise needs trust', b: '✗ turned round: the one who trusts is vulnerable', c: '✗ ((no)) economic activity: too strong', d: '✓ both sides: important + risk' } },
        { ans: '(d)' },
      ],
      check: 'Your line has two halves, and only (d) has both. That is the right size.',
    },
    {
      id: 'csat-2023-A-052', answer: 'a', level: 'Medium', tool: 'fix',
      notice: '“Practical message”: name the problem exactly. It is not antibiotics in general.',
      paper: [
        { mark: [['not treating their waste', 'the exact cause'], ['fuelling the rise of drug-resistant infections', 'the harm']] },
        'problem: factories let out untreated waste',
        { judge: { a: '✓ treat the waste: removes the cause', b: '✗ too general: awareness does not clean the waste', c: '✗ “cannot be done away with”: not said', d: '✗ moves the problem, doesn’t fix it' } },
        { ans: '(a)' },
      ],
      check: '“Effluent treatment” simply means cleaning the waste water. It answers “not treating their waste” word for word.',
    },
    {
      id: 'csat-2025-A-041', answer: 'b', level: 'Medium', tool: 'turn',
      notice: '“And even that would require…” is the turn. What is required?',
      paper: [
        { mark: [['behavioural changes by individuals and households', 'people must change'], ['And even that would require', 'the turn'], ['provide more incentives to change', 'what makes them change']] },
        'In one line: people will change if you make it worth their while.',
        { judge: { a: '✗ ((only)) by households: the passage says half at best', b: '✓ incentives → low-carbon behaviour', c: '✗ turned round: the low-carbon options must be made cheaper', d: '✗ subsidies for factories: not said' } },
        { ans: '(b)' },
      ],
      check: '(c) uses the words “cheaper” and “low-carbon” from the passage but joins them the wrong way.',
    },
    {
      id: 'csat-2022-A-011', answer: 'c', level: 'Hard', tool: 'close',
      notice: 'Shoemaker and doctor are comparisons. The author is angry that politics has no such test.',
      paper: [
        { mark: [['everyone who knows how to get votes knows how to administer a State', 'what we wrongly believe'], ['the handsomest physician, or the most eloquent one', 'looks and speeches don’t count'], ['the wisest and the best', 'what the author wants']] },
        'In one line: only able people should hold power.',
        { judge: { a: '✗ this is the belief the author attacks', b: '✗ “trained in administration”: the author asks for the wisest and best, not one kind of training', c: '✓ keep out the incompetent', d: '✗ opposite: the author does question them' } },
        { ans: '(c)' },
      ],
      check: '(b) and (c) are close. The doctor’s training is only a comparison. The final wish is for ability, which (c) covers.',
    },
    {
      id: 'csat-2023-A-071', answer: 'b', level: 'Hard', tool: 'oneline',
      notice: 'The author says a well-known number misleads. Why?',
      paper: [
        { mark: [['paints an inaccurate picture', 'the number misleads'], ['greater willingness to wait for the right job', 'they choose to wait: aspirations'], ['rising education levels inflate unemployment challenges', 'education pushes the number up']] },
        'In one line: high unemployment partly shows education and hopes, not just a weak economy.',
        { judge: { a: '✗ quality of education: new', b: '✓ education + aspirations: both causes', c: '✗ industries: new', d: '✗ advice on self-employment: new' } },
        { ans: '(b)' },
      ],
      check: '“Willingness to wait for the right job” is the passage’s way of saying “aspirations”.',
    },
  ],

  traps: [
    ['Picking a detail', 'It is true and it is in the passage, but it covers one sentence. Ask: what happens to the rest of the passage?'],
    ['Picking the example', 'War, doctors, merchants: these only support the point. The main idea is what they are examples of.'],
    ['Choosing the most familiar words', 'UPSC takes words from the passage and joins them wrongly. Match the meaning.'],
    ['Advice for another problem', '“Create awareness” sounds good almost everywhere. Check that it removes the cause given in this passage.'],
    ['Missing the author’s side', 'A passage often states a common belief first, only to attack it. Make sure your option is the author’s view.'],
  ],
  speed: 'About 90 seconds to 2 minutes. If your one line is clear, the options take only 30 seconds. If you can’t make the line, re-read the last two sentences, not the whole passage.',
}
