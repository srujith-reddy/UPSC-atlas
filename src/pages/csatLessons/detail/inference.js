// Fuller explanations for the inference lesson. Format: see ../index.js.

export default {
  tools: {
    line: {
      why: 'An inference is not a guess. It is something that the passage makes you accept, even if it doesn’t say it in the same words. So there is always some place in the passage that you can point to. If there is no such place, the idea is yours and not the author’s.',
      steps: [
        'Do it with a real finger or pencil. It stops you from trusting your memory.',
        'The most dangerous options are true in real life, but nobody has said them here.',
        'If an option copies the passage word for word, be careful. One small word may have been changed.',
      ],
      words: ['Mark what changed and what happened after it. The only new thing is the night opening, and readers became three times as many. So the new readers must be people who find the night easier.'],
      more: {
        q: 'Passage: “The clinic stopped asking for a fee last year. The queue now goes out of the gate.” Can you infer that the fee kept some people away?',
        paper: [
          { text: 'The clinic stopped asking for a fee last year. The queue now goes out of the gate.', mark: [['stopped asking for a fee', 'the change'], ['goes out of the gate', 'many more people come']], why: 'Two places support it: the fee went, and then more people came. So the fee was a reason for not coming.' },
          { ans: 'yes' },
        ],
      },
      slip: 'Marking an option because you agree with it. The question is what this passage supports, not what is true.',
      try: {
        q: 'Passage: “After the new road was built, the bus to the town takes one hour less.” Can you infer that the villagers are happier now?',
        paper: [['passage: road, bus, one hour less', 'Look for any words about how people feel.'], ['happier ✗', 'There are none. It may be true, but you can’t point to a line.'], { ans: 'no' }],
        a: 'No.',
      },
    },
    strong: {
      why: '“Some birds can’t fly” is easy to prove: one bird is enough. “No bird can fly” needs proof about every bird. A strong word makes a big claim, and a big claim needs big proof. Passages usually speak softly, so strong options usually fail.',
      steps: [
        'only, all, always, never, cannot, any, must, the best, the main.',
        'many, some, often, may, can and usually are soft words.',
        'One strong word is enough to spoil a good option.',
        'If the passage says “no one can live without water”, then “no one” in the option is fine.',
      ],
      words: ['Both options talk about walking and sleep. The difference is one word. The passage says that walking helps many people, so (b) is safe. “Only” in (a) says that nothing else helps, and the passage never says that.'],
      more: {
        q: 'Passage: “Most fires in this forest are started by people.” Which is safe? (a) All fires in the forest are man-made. (b) Many fires here could be avoided.',
        paper: [
          { items: { a: 'All fires in the forest are man-made.', b: 'Many fires here could be avoided.' }, judge: { a: '✗ ((all)) is more than “most”', b: '✓ if people start them, people can also stop' }, why: '“Most” leaves room for a few fires from lightning, so “all” is too strong. “Many could be avoided” is a soft claim that follows from “most”.' },
        ],
      },
      slip: 'Striking out every strong option without looking back. First check whether the passage is just as strong.',
      try: {
        q: 'Passage: “No machine works for ever.” Is “every machine will stop one day” safe?',
        paper: [['no machine = every machine doesn’t', 'The option is strong, but the passage is equally strong.'], { ans: 'yes, safe' }],
        a: 'Yes.',
      },
    },
    silent: {
      why: 'The person who sets the question knows what you know. So they write options about laws, schemes and countries that sound like good general knowledge. They count on you to agree. But this is a test of reading, not of knowledge.',
      steps: [
        'Look at the nouns in the option: people, places, laws, money.',
        'A new noun that has no partner in the passage is a warning.',
        'If the passage only describes a problem, a solution in the option is new.',
      ],
      words: [
        'List what the passage talks about.',
        'List what the option talks about. All three things are new. A ban may be a good idea, but this passage gives no advice at all.',
      ],
      more: {
        q: 'Passage: “Children who sleep less than seven hours find it hard to remember new lessons.” Can you infer that schools should start later?',
        paper: [
          ['passage: sleep, memory, lessons', 'What the passage talks about.'],
          ['option: school timing, advice', 'Both are new. The passage doesn’t tell anyone what to do.'],
          { ans: 'no, the passage is silent' },
        ],
      },
      slip: 'Thinking “but it is a good suggestion”. Good suggestions are the favourite trap here.',
      try: {
        q: 'Passage: “Mangroves slow down the waves before they reach the shore.” Can you infer that mangroves protect the coast to some extent?',
        paper: [['slow down waves → less force on the shore', 'Nothing new has been brought in. It is the same idea in other words.'], { ans: 'yes' }],
        a: 'Yes.',
      },
    },
    join: {
      why: 'Sometimes the author gives only examples and stops. The point is there, but nobody says it aloud. Each example is one dot, and you have to draw the line through all the dots.',
      steps: [
        'Short notes make the common thing easy to see.',
        'If an example doesn’t fit your answer, your answer is wrong.',
        'The right option covers every example, not just the most interesting one.',
      ],
      words: [
        'What the first example shows, in short.',
        'What the second shows.',
        'And the third. All three work while others are asleep, so that our morning is ready. That is what they share.',
      ],
      more: {
        q: 'Passage: “The camel stores fat in its hump. The cactus stores water in its stem. The desert frog sleeps under the ground until it rains.” What do these show together?',
        paper: [
          ['camel → saves food', 'The first example, in short.'],
          ['cactus → saves water', 'The second.'],
          ['frog → waits for rain', 'The third. All of them have a way to live through dry times.'],
          { ans: 'desert life has ways to survive scarcity' },
        ],
      },
      slip: 'Choosing an option about just one example. “Camels are well suited to deserts” is true, but too small.',
      try: {
        q: 'Passage: “Glass bottles become new bottles. Old paper becomes boxes. Steel cans become car parts.” What do these show together?',
        paper: [['glass, paper, steel → used again', 'Every example has an old thing that turns into a new one.'], { ans: 'waste can be a raw material' }],
        a: 'Waste can be used again.',
      },
    },
    decode: {
      why: 'A comparison says one thing by showing another. The author chose that picture for a reason: one part of it behaves just like the real thing. Find what each part stands for, and you can read it in plain words.',
      steps: [
        'Make small pairs: thread = the Centre, pearls = the States.',
        'What would happen if it were not there? That often shows its job.',
        'Use only the job that the picture shows. Don’t stretch the picture further.',
      ],
      words: [
        'What a ladder does: it helps you, but you climb with your own legs.',
        'What a lift does: it carries you while you stand still. The author says that the teacher is the first and not the second.',
      ],
      more: {
        q: '“Anger is a guest. Don’t give it a chair.” What does it mean?',
        paper: [
          ['guest → comes, and then goes', 'Anger will come to everyone. That is normal.'],
          ['a chair → lets it stay', 'What you should not do is keep it with you.'],
          { ans: 'you may feel angry, but don’t hold on to it' },
        ],
      },
      slip: 'Taking the picture literally, or adding parts that the author did not use.',
      try: {
        q: '“Habits are first cobwebs, then cables.” What does it mean?',
        paper: [['cobweb → weak, easy to break', 'In the beginning.'], ['cable → very strong', 'After some time.'], { ans: 'habits are easy to stop early and hard to stop later' }],
        a: 'Change a habit early.',
      },
    },
    each: {
      why: 'The codes pull you towards pairs that look nice. If you judge each statement alone first, the codes can’t disturb you. And after two sure judgements, usually just one code is left.',
      steps: [
        'Write ✓ or ✗ next to each number. Use “?” if you are not sure.',
        'One sure ✗ removes every code that has this number.',
        'Leave the hardest statement for the end. You may never need it.',
      ],
      words: [
        '1 is right, so the answer must have 1 in it. That leaves (a) and (d).',
        '3 is wrong, so no code with 3 can be right. (a) goes, and (d) is left.',
      ],
      more: {
        q: 'You are sure that 2 is wrong. The codes are (a) 1 only (b) 1 and 2 (c) 2 and 3 (d) 1, 2 and 3. What is the answer?',
        paper: [
          ['2 ✗ → cut (b), (c), (d)', 'All three have 2 in them.'],
          { ans: '(a), with just one judgement' },
        ],
      },
      slip: 'Changing a sure judgement because “all three” looks better. Trust your ticks.',
      try: {
        q: '1 is wrong and 3 is right. The codes are (a) 1 and 3 (b) 2 only (c) 2 and 3 (d) 1 only. Which one is it?',
        paper: [['1 ✗ → cut (a), (d)', 'Both have 1 in them.'], ['3 ✓ → cut (b)', 'It has no 3.'], { ans: '(c)' }],
        a: '(c).',
      },
    },
  },

  // Level 0 sheets: number of the idea, then p (its sheet) or c (check yourself).
  basics: {
    '0p': [
      'Read each phrase and ask what it proves. “Again” proves that it has happened before.',
    ],
    '0c': [
      'Look for the words behind each option. (b) has the word “again”. (a) has nothing: we are not told whether he was let in, or how he did.',
    ],
    '1c': [
      'Take them one at a time. 1 says the same as the passage in other words. 2 goes against it. 3 may be true in life, but the passage says nothing on it.',
    ],
    '2c': [
      '“Many” is certainly at least “some”, so (b) is proved. But “many” may leave others out, so “all” is not proved.',
    ],
    '3c': [
      '“Yet” is the turn. Before it comes the good news, and after it comes what the author wants you to see.',
    ],
  },

  why: {
    'csat-2017-A-066': [
      'The passage is a picture, so first find what each part stands for. The thread is the Centre and the pearls are the States. What does a thread do? It holds things together.',
      'Say the whole thing in one plain line before you look at the options. Then they can’t mislead you.',
      'Compare each option with that line. (b) says “binding force”, and binding is just what a thread does. (a) sounds fair to both sides, but the passage says nothing about strong States.',
    ],
    'csat-2017-A-025': [
      'Mark the two facts. First, others can see a dictator coming. Second, he often comes to power because the country is unhappy.',
      'Look for the option with the same two facts and no more. (d) joins “despair” and “dictatorship”, just as the second line does, and says only “sometimes”. (a) changes who does the foreseeing, (b) adds “only”, and (c) gives advice.',
    ],
    'csat-2019-A-007': [
      'Mark what surprises the author: the hands do very different work, but they are built in the same way.',
      'The passage leaves you with a question: why would they be built alike? It is not for the work, because the work is different. So they must have it from the same ancestors.',
      'Which option answers that “why”? Only (d). The others speak of difference or of chance, but the passage is about sameness that is too regular to be chance.',
    ],
    'csat-2018-A-009': [
      'Mark what the passage gives to science, what it gives to faith, and what the author thinks of people who see them as enemies.',
      'Now say it in one line. Each does its own work, so there is no fight.',
      '“Complementary” means that each one supplies what the other lacks. That is your line, so (b). (a) gives faith all the problems, but the passage gives it only some questions.',
    ],
    'csat-2018-A-032': [
      'Mark the words that carry a feeling. “Frugal” and “modest” are good for this author, and the “shopping mall” and “glitter” are bad.',
      'One plain line: if we want less, the planet can support us.',
      '“Consumerism” means buying more and more, which is the shopping mall. So (c) is the same thought. The other three each have “only”, and the passage doesn’t say “only” anywhere.',
    ],
    'csat-2020-A-003': [
      'Mark what the author is unhappy about: people see water as something from a pipe and forget the nature behind it.',
      'So the right option must say that wetlands are more than a store of water. That is (c). (b) is what the author complains about. (a) and (d) bring in new things, a convention and a price.',
    ],
    'csat-2016-A-042': [
      'Find the main sentence. It says that adaptation fails if it is planned alone. “For instance” tells you that only an example comes after it.',
      '“In tandem with” means together with. So (d) says the main sentence again. (b) is made out of the example, and (c) says “every”, which is too much.',
    ],
    'csat-2019-A-021': [
      'Follow the thread: safety costs money, cheap devices leave it out, and there will be many more of them. So the danger grows.',
      '(d) has all of it: more digital life, and a threat from some devices. Notice “some”, a soft word. (a) and (b) speak of India, which is not in the passage at all.',
    ],
    'csat-2026-A-011': [
      'Go through the passage and mark a line for each statement. If a statement has no line, it fails.',
      'Now judge each statement alone. 1, 2 and 3 have a line in the passage. 4 says that such skills “cannot” be learnt, but the passage lists them as gains from sport.',
      'Use the sure ones first. 4 is wrong, so (b) and (c) go. 2 is right, so (a) goes as well. (d) is left.',
    ],
    'csat-2017-A-005': [
      'Mark the numbers and what they do. GDP went up a lot, real wealth hardly moved, and nature went down.',
      'Say why the author put these numbers side by side: to show that GDP alone is a bad guide.',
      'The question wants the “most crucial” point, so take the option that covers all the numbers. (a) covers only nature and (d) only people. (b) covers everything.',
    ],
    'csat-2019-A-043': [
      'Mark how softly the author speaks: “most”, “in many cases”. He never says all.',
      'So the answer must be soft too. (c) says “sometimes”. (b) goes too far, because a few such plants may still do harm. (a) and (d) say what we “should” do, and the passage gives no advice.',
    ],
    'csat-2023-A-073': [
      'Mark the word that comes again and again: free. Safety is there too, but look at what it is for.',
      'Ask of each good thing: “what is this for?” Safety and a sound mind are there so that people can live freely. So freedom is the goal and the others are steps.',
      '“Ultimate” means the last one, for which the others exist. That is liberty, option (d).',
    ],
  },
}
