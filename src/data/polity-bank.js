import exact from './polity-game.json'
import { AMENDMENTS, AMENDMENT_PROVISIONS, PARTS, PART_LIST, PREAMBLE, SCHEDULES, ordinal } from './constitution.js'

// Polity Recall question bank.
// Every item is [answer, provision]. Each item is asked both ways ("Which Article…?" and "Article 21 deals with…"),
// and the wrong options come from the items nearest to it in the same chapter, so they are the ones aspirants confuse.

const ARTICLE = { label: 'Article', ask: 'Which Article provides for this?', reverse: (a) => `Article ${a} deals with` }

const amendmentChapters = [[1, 25], [26, 50], [51, 75], [76, 106]].map(([from, to]) => [
  `am-${from}`, `Amendments ${ordinal(from)}–${ordinal(to)}`, `${AMENDMENTS.find(([n]) => n === from)[1]}–${AMENDMENTS.find(([n]) => n === to)[1]}`,
  // one item per change the Act made: the 42nd alone is asked about nineteen of them
  AMENDMENTS.filter(([n]) => n >= from && n <= to)
    .flatMap(([n, year, what]) => (AMENDMENT_PROVISIONS[n] ?? [what]).map((change) => [`${ordinal(n)} (${year})`, change])),
])

export const POLITY_MODULES = [
  {
    id: 'articles', name: 'Articles', blurb: 'Every Article in force, Part by Part, matched to its subject.', ...ARTICLE,
    chapters: PARTS,
  },
  {
    id: 'amendments', name: 'Amendments', blurb: 'All 106 Amendment Acts, with each change an Act made asked on its own.',
    label: '', ask: 'Which Amendment did this?', reverse: (a) => `The ${a} Amendment Act`,
    chapters: amendmentChapters,
  },
  {
    id: 'parts', name: 'Parts & Schedules', blurb: 'All 25 Parts and 12 Schedules by their subject.',
    label: '', ask: 'Which Part or Schedule is this?', reverse: (a) => `${a} deals with`,
    chapters: [
      ['parts', 'Parts of the Constitution', 'Part I to XXII', PART_LIST],
      ['schedules', 'Schedules', 'First to Twelfth', SCHEDULES],
    ],
  },
  {
    id: 'exact', name: 'Exact wording', blurb: 'Recognise the Article from its official text.', ...ARTICLE,
    ask: 'Which Article contains this text?', oneWay: true, quote: true,
    chapters: [
      ['ex-rights', 'Equality and Liberty', '14', 'Articles 14–24'],
      ['ex-dpsp', 'Directive Principles', '39A', 'Articles 39A–51A'],
      ['ex-union', 'Union Executive', '52', 'Articles 52–78'],
      ['ex-state', 'State Executive', '153', 'Articles 153–213'],
      ['ex-courts', 'Supreme Court and High Courts', '129', 'Articles 129–226'],
      ['ex-offices', 'Constitutional Offices and Bodies', '76', 'Articles 76–324'],
    ].map(([id, name, first, range]) => [id, name, range,
      exact.filter(({ options }) => options[0] === first).map(({ number, quote, title, page }) => [number, quote, { title, page }])]),
  },
  {
    id: 'preamble', name: 'Preamble', blurb: 'Its words, ideals, dates and the cases about it.',
    label: '', ask: 'Which word, ideal or fact of the Preamble is this?', reverse: (a) => `In the Preamble, ${a}:`,
    chapters: [['preamble', 'The Preamble', `${PREAMBLE.length} items`, PREAMBLE]],
  },
].map((m) => ({ ...m, chapters: m.chapters.map(([id, name, range, items]) => ({ id, name, range, items })) }))

export const CONSTITUTION_PDF = 'https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf'
