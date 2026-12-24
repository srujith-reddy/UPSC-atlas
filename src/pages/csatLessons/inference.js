// Lesson: inference questions in reading comprehension. Format: see ./index.js.

const BUS = 'Ravi’s bus was late again today. He reached the exam hall at 9:40, ten minutes after the gate had closed.'

export default {
  title: 'Inference',
  intro: 'An inference is something the passage does not say in so many words, but which must be true if the passage is true. You are not asked what is wise, or what is true in real life. You are asked: which option can I prove from these lines?',

  basics: [
    {
      h: 'What is an inference?',
      text: [
        'You see wet umbrellas at the door. Nobody told you it is raining, but you can work it out. That is an inference: a small, safe step from what you are given.',
        'In CSAT, the passage is what you are given. The right option is one small step away from it. Wrong options need a big jump.',
      ],
      paper: [
        { text: BUS, mark: [['late again', 'so it was late before today too'], ['ten minutes after the gate had closed', 'the gate closed at 9:30']] },
      ],
      check: {
        q: `“${BUS}” Which can you infer? (a) Ravi failed the exam. (b) The bus has been late before.`,
        paper: [{ items: { a: 'Ravi failed the exam.', b: 'The bus has been late before.' }, judge: { a: '✗ he missed the gate, the result is not told', b: '✓ “again” proves it' } }],
      },
    },
    {
      h: 'Three answers are possible, not two',
      text: [
        'For every option, the passage says one of three things: “yes, this is supported”, “no, this is wrong”, or “I don’t say anything about this”.',
        'Most wrong options in UPSC are the third kind. They sound true, but the passage is silent. Silent means wrong.',
      ],
      check: {
        q: 'Passage: “Tea is grown on hill slopes, because standing water harms its roots.” Judge: (1) Tea plants need good drainage. (2) Tea grows well in flooded fields. (3) Tea is India’s largest export.',
        paper: [{ items: { 1: 'Tea plants need good drainage.', 2: 'Tea grows well in flooded fields.', 3: 'Tea is India’s largest export.' }, judge: { 1: '✓ standing water harms the roots', 2: '✗ the passage says the opposite', 3: '✗ the passage is silent on exports' } }],
      },
    },
    {
      h: 'Words that change the strength',
      text: [
        'Strong words: all, only, always, never, cannot, must. They need strong proof in the passage.',
        'Soft words: some, may, can, often, sometimes. They need very little proof: one example is enough.',
        'So “Some new plants do no harm” is easy to prove. “No new plant does harm” is very hard to prove.',
      ],
      check: {
        q: 'Passage: “Many students in the hostel skip breakfast.” Which can you prove? (a) All students skip breakfast. (b) Some students skip breakfast.',
        paper: [{ items: { a: 'All students skip breakfast.', b: 'Some students skip breakfast.' }, judge: { a: '✗ “many” is not “all”', b: '✓ if many do, some do' } }],
      },
    },
    {
      h: 'How to read a passage once',
      text: [
        'Read the question first. It takes three seconds and tells you what to look for.',
        'Then read the passage slowly, once, with your pencil. Underline two or three phrases that carry the point. Watch for but, yet, however, not always: the point often sits right after them.',
        'Now say the passage in one line in your own words. Only then look at the options.',
      ],
      check: {
        q: 'Find the turn: “The new road cut travel time by half. Yet accidents on it have doubled, and nobody has put up a single speed sign.” What is the point?',
        paper: [
          { text: 'The new road cut travel time by half. Yet accidents on it have doubled, and nobody has put up a single speed sign.', mark: [['Yet accidents on it have doubled', 'the turn: the point starts here']] },
          { ans: 'faster, but unsafe' },
        ],
      },
    },
  ],

  spot: {
    routine: [
      'Read the question line. “Inference”, “suggests”, “best explanation” and “conclusion” all want the same thing: what can be proved.',
      'Read the passage once with a pencil. Underline two or three phrases.',
      'Say the passage in one line.',
      'Strike out options that are too strong, silent or opposite. Then point to the line that proves the one left.',
    ],
    cues: [
      ['An option you like', 'Point to the line', 'line'],
      ['only, all, always, cannot, any, never', 'Too strong?', 'strong'],
      ['India, laws, schemes or advice the passage never mentions', 'Is the passage silent?', 'silent'],
      ['Several examples, one after another', 'Join the examples', 'join'],
      ['A quotation, or a comparison (pearls, thread, buffer)', 'Decode the picture', 'decode'],
      ['Statements 1, 2, 3 with codes', 'Judge one at a time', 'each'],
    ],
  },

  tools: [
    {
      id: 'line', name: 'Point to the line',
      when: 'You think an option is right.',
      steps: ['Put your finger on the words in the passage that prove it.', 'If you can’t find any words, the idea came from your own head. Strike it out.', 'The option will use different words from the passage. That is normal: match the meaning.'],
      eg: 'Passage: “Since the library began opening at night, the number of readers has tripled.” Can you infer that some people find it easier to come at night?',
      paper: [
        { text: 'Since the library began opening at night, the number of readers has tripled.', mark: [['opening at night', 'what changed'], ['has tripled', 'what happened after it']] },
        { ans: 'yes, both phrases support it' },
      ],
    },
    {
      id: 'strong', name: 'Too strong?',
      when: 'An option has only, all, always, never, cannot or any.',
      steps: ['Circle the strong word.', 'Look for an equally strong word in the passage.', 'Not there? Strike the option out.', 'Don’t cut blindly: if the passage itself is that strong, the option can be right.'],
      eg: 'Passage: “Walking helps many people sleep better.” Which is safe? (a) Only walking improves sleep. (b) Walking can improve sleep.',
      paper: [{ items: { a: 'Only walking improves sleep.', b: 'Walking can improve sleep.' }, judge: { a: '✗ ((only)) is not in the passage', b: '✓ “can” matches “helps many”' } }],
    },
    {
      id: 'silent', name: 'Is the passage silent?',
      when: 'An option brings a new thing: a law, a country, money, advice.',
      steps: ['Ask: does the passage talk about this at all?', 'If not, strike it out, even if it is true in real life.', 'Advice (“should be done”) is fine only if the passage itself points to it.'],
      eg: 'Passage: “Bees visit fewer flowers when the air is polluted.” Can you infer that the government should ban diesel cars?',
      paper: [
        'passage: bees, flowers, dirty air',
        ['option: government, ban, diesel', 'all three are new'],
        { ans: 'no, the passage is silent' },
      ],
    },
    {
      id: 'join', name: 'Join the examples',
      when: 'The passage lists examples and leaves the conclusion to you.',
      steps: ['Write what each example shows, in two or three words.', 'Ask: what do they all have in common?', 'The option that says this common thing is the answer. An option on one example alone is too small.'],
      eg: 'Passage: “The baker wakes at three. The milkman is out by four. The newspaper is printed before dawn.” What do these show together?',
      paper: [
        'baker → 3 a.m.',
        'milkman → 4 a.m.',
        'newspaper → before dawn',
        { ans: 'our morning depends on night work' },
      ],
    },
    {
      id: 'decode', name: 'Decode the picture',
      when: 'A short quotation, or a comparison.',
      steps: ['Write what each thing in the picture stands for.', 'Write what it does in the picture.', 'Now say it in plain words. Match that with the options.'],
      eg: '“A good teacher is a ladder, not a lift.” What does it mean?',
      paper: [
        'ladder → helps, but you climb',
        'lift → carries you up',
        { ans: 'a teacher helps, you do the work' },
      ],
    },
    {
      id: 'each', name: 'Judge one at a time',
      when: 'Statements 1, 2, 3 with codes such as “1 and 2 only”.',
      steps: ['Cover the codes. Judge each statement alone: tick or cross.', 'Start with the easiest one, then cut the codes that don’t fit.', 'Often two statements are enough to reach the answer.'],
      eg: 'You are sure that 1 is right and 3 is wrong. The codes are (a) 1 and 3 (b) 2 only (c) 3 only (d) 1 and 2. Do you need to check 2?',
      paper: [
        '1 ✓ → keep (a), (d)',
        '3 ✗ → cut (a)',
        { ans: '(d), no need to check 2' },
      ],
    },
  ],

  ladder: [
    {
      id: 'csat-2017-A-066', answer: 'b', level: 'Easy', tool: 'decode',
      notice: 'A one-line comparison: pearls, thread, necklace. Decode who is who.',
      paper: [
        { mark: [['the Centre is the thread', 'thread = holds things together'], ['if the thread snaps, the pearls are scattered', 'no Centre → the country breaks up']] },
        'In one line: the Centre keeps the States together.',
        { judge: { a: '✗ strong States are not mentioned', b: '✓ binding force = thread', c: '✗ no complaint about the Centre here', d: '✗ nothing on State autonomy' } },
        { ans: '(b)' },
      ],
      check: 'Option (a) sounds more balanced, and that is its trap. The picture gives the binding job to the thread alone.',
    },
    {
      id: 'csat-2017-A-025', answer: 'd', level: 'Easy', tool: 'line',
      notice: 'The word “But” turns the passage from leaders to dictators. The point comes after it.',
      paper: [
        { mark: [['usually possible to foresee', 'other people can foresee it'], ['very often through the unhappy state of his country', 'unhappy country → dictator gets power']] },
        { judge: { a: '✗ others foresee it, not the leader', b: '✗ ((only)) is too strong', c: '✗ advice the passage never gives', d: '✓ unhappy state = despair, very often → sometimes' } },
        { ans: '(d)' },
      ],
      check: 'The passage says “very often”; the option says only “sometimes”. A softer claim than the passage is safe.',
    },
    {
      id: 'csat-2019-A-007', answer: 'd', level: 'Easy', tool: 'join',
      notice: 'Bat, man, mole, horse, porpoise: many examples, and a question at the end. Join them.',
      paper: [
        { mark: [['the same five fingers', 'same bones'], ['all be constructed on the same pattern', 'different work, one plan']] },
        ['same plan, different jobs → why?', 'one common ancestor'],
        { judge: { a: '✗ similarity is not diversity', b: '✗ “different work” is only half the point', c: '✗ “coincidence” is no explanation of one pattern', d: '✓ one pattern → one shared history' } },
        { ans: '(d)' },
      ],
      check: 'The word “scientific” in the question allows this small step from basic biology. The passage still gives the proof: the same pattern.',
    },
    {
      id: 'csat-2018-A-009', answer: 'b', level: 'Medium', tool: 'strong',
      notice: 'The author likes both science and faith. The last line rejects the idea that they clash.',
      paper: [
        { mark: [['science cannot really answer', 'science has limits'], ['faith provides a better path to answers', 'faith works for those questions'], ['incompatible', 'the author finds this belief odd']] },
        'In one line: each has its own area, so they can live together.',
        { judge: { a: '✗ ((all)) the problems: too strong', b: '✓ “domains” is the author’s own word', c: '✗ opposite: faith does give a path', d: '✗ which one gets more importance is not told' } },
        { ans: '(b)' },
      ],
      check: '(a) starts well, but one word, “all”, spoils it. Read each option to its last word.',
    },
    {
      id: 'csat-2018-A-032', answer: 'c', level: 'Medium', tool: 'line',
      notice: 'Two (almost three) options have “only”. The author’s complaint is about shopping, not about people in general.',
      paper: [
        { mark: [['aspirations are more like the frugal ones', 'frugal = simple, spending little'], ['a giant shopping mall', 'the bad picture: buying without end'], ['get beyond the fascination with glitter', 'what the author wants']] },
        'In one line: want less, and the planet can cope.',
        { judge: { a: '✗ ((only)) the basic needs: not said', b: '✗ ((only)) way: the passage is about wants, not just numbers', c: '✓ consumerism = shopping mall', d: '✗ ((only)) again; knowledge alone is not the point' } },
        { ans: '(c)' },
      ],
      check: 'The strong-word check removes three options here, and the lines prove the fourth.',
    },
    {
      id: 'csat-2020-A-003', answer: 'c', level: 'Medium', tool: 'silent',
      notice: 'The passage has a complaint: policy sees water as supply and forgets nature.',
      paper: [
        { mark: [['seen as divorced from them', 'people forget where water comes from'], ['a part of the natural ecosystem', 'what policy misses'], ['rather than strengthening the capacities of ecological systems', 'what is not being done, but should be']] },
        { judge: { a: '✗ Ramsar Convention: new, passage is silent', b: '✗ opposite: this is what the author complains about', c: '✓ more than sources of water = part of nature', d: '✗ price of water: new, passage is silent' } },
        { ans: '(c)' },
      ],
      check: '(a) and (d) may be good policy. They still fail, because the passage never speaks of them.',
    },
    {
      id: 'csat-2016-A-042', answer: 'd', level: 'Medium', tool: 'line',
      notice: 'The first sentence is the point. The rest is one long example (“For instance”).',
      paper: [
        { mark: [['ineffective if policies are not designed in the context of other development concerns', 'plan both together, or it fails'], ['For instance', 'only an example starts here']] },
        { judge: { a: '✗ developing countries are not mentioned', b: '✗ no comparison of which is harder', c: '✗ ((every)) activity: too strong', d: '✓ in tandem = together' } },
        { ans: '(d)' },
      ],
      check: '(b) is built from the example. An example supports the point; it is not the point.',
    },
    {
      id: 'csat-2019-A-021', answer: 'd', level: 'Medium', tool: 'silent',
      notice: 'Cheap devices, more of them, and security problems. India is not mentioned at all.',
      paper: [
        { mark: [['addressing security would add to the cost', 'so cheap devices skip security'], ['expected to expand exponentially', 'many more are coming'], ['new security challenges are daunting', 'the worry']] },
        { judge: { a: '✗ India, manufacturing: silent', b: '✗ India again: silent', c: '✗ comfort is not the point of the passage', d: '✓ more devices + weak security = threat' } },
        { ans: '(d)' },
      ],
      check: 'Two options name India. The passage doesn’t. That one check cuts the work in half.',
    },
    {
      id: 'csat-2026-A-011', answer: 'd', level: 'Medium', tool: 'each',
      notice: 'Four statements with codes. Judge each one alone.',
      paper: [
        { mark: [['not just about winning medals or getting jobs through a sports quota', 'it does give these, and more'], ['rarely leave the house', 'the problem'], ['Sport can help tackle these problems', 'the answer to it'], ['time management, fitness, teamwork, coordination', 'skills used in any office'], ['a way of life', 'same words as statement 1']] },
        { judge: { 1: '✓ last line', 2: '✓ staying inside = seclusion', 3: '✓ “not just” means it does this too', 4: '✗ teamwork, time management are such skills' } },
        ['4 ✗ → cut (b), (c)', '2 ✓ → cut (a)'],
        { ans: '(d)' },
      ],
      check: 'Only 4 and 2 were needed to reach (d). The key for 2026 is provisional.',
    },
    {
      id: 'csat-2017-A-005', answer: 'b', level: 'Hard', tool: 'join',
      notice: 'Many numbers. Don’t calculate: ask what goes up and what goes down.',
      paper: [
        { mark: [['increased by 50 per cent', 'GDP ↑↑'], ['a mere 6 per cent', 'real, wider wealth: barely ↑'], ['GDP-driven economic performance has only harmed inclusive wealth', 'the author’s verdict'], ['declined by 30 per cent', 'nature ↓↓']] },
        'In one line: chasing GDP alone harms people and nature.',
        { judge: { a: '✗ only one part (nature)', b: '✓ harms wealth = not desirable, nature falling = can’t last', c: '✗ too vague, and misses GDP versus wealth', d: '✗ only one part (people)' } },
        { ans: '(b)' },
      ],
      check: '(a) and (d) each cover one part of the passage. The question asks for the “most crucial” inference, so take the one that covers all of it.',
    },
    {
      id: 'csat-2019-A-043', answer: 'c', level: 'Hard', tool: 'strong',
      notice: 'The passage is full of soft words: most, often, almost always, in many cases. The answer must be soft too.',
      paper: [
        { mark: [['Most invasive species are neither terribly successful nor very harmful', 'most, not all'], ['in many cases', 'soft again'], ['little else lives', 'they go where others can’t']] },
        { judge: { a: '✗ “should be used”: advice, never given', b: '✗ laws are ((unnecessary)): too strong, some species may harm', c: '✓ ((sometimes)): matches “most” and “many”', d: '✗ “should be used”: advice, never given' } },
        { ans: '(c)' },
      ],
      check: '(b) and (c) say the same thing at different strengths. The passage supports only the soft one.',
    },
    {
      id: 'csat-2023-A-073', answer: 'd', level: 'Hard', tool: 'line',
      notice: 'Every option is mentioned in some way. The question asks for the “ultimate” goal, so look for what the rest leads to.',
      paper: [
        { mark: [['to free each man from fear', 'free'], ['function safely', 'safety: a step on the way'], ['a free reason', 'free again: where it all leads']] },
        ['safety, health of mind → so that people can live freely', 'steps, then goal'],
        { judge: { a: '✗ a step towards the goal', b: '✗ a step towards the goal', c: '✗ “nor act unfairly”: a result', d: '✓ “free” comes twice, at the start and at the end' } },
        { ans: '(d)' },
      ],
      check: 'When all options appear in the passage, ask which one the others serve.',
    },
  ],

  traps: [
    ['Picking what you agree with', 'Wrong options often sound wise. Ask only one thing: where in the passage is it?'],
    ['Reading half an option', 'Many options begin correctly and go wrong in the last three words. Read to the end.'],
    ['Trusting the passage’s own words', 'An option that copies words from the passage is not safer. In the PYQs we tested, the most-copied option was right only 28% of the time, about the same as a blind guess.'],
    ['Cutting every “only” without looking', 'In options, strong words were wrong 83% of the time, but any option is wrong 75% of the time. It is a hint, not a rule. Check the passage.'],
    ['Preferring the longest option', 'Tested: right 28% of the time. No better than a guess.'],
  ],
  speed: 'Aim for about 2 minutes for a short passage with one question: 60 seconds to read and underline, 45 seconds for the options, 15 seconds to point to the line. If two options are still left after that, pick the softer one and move on.',
}
