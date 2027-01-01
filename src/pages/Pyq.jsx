import { explanationFile, hindiExplanationFile } from '../pyqExplanations.js'
import { Fragment, Suspense, lazy, useEffect, useMemo, useState } from 'react'
import Spinner from '../Spinner.jsx'
import { getData } from '../getData.js'
import Icon from '../icons.jsx'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { paperName, questionPath, questionTitle, yearPath } from '../pyqLinks.js'
import { useHistoryView } from '../useRouteScroll.js'
import PyqAnalysis from './PyqAnalysis.jsx'
import PyqTest from './PyqTest.jsx'
import TopicPicker from './PyqTopicPicker.jsx'
import SubtopicSets from './PyqSets.jsx'
import { useAccount } from '../AccountContext.jsx'
import { guestDid } from '../visitor.js'
import BookmarkButton from '../notes/BookmarkButton.jsx'
import { markRight, pyqBookmarkKey, recordLucky, recordMistake } from '../notes/store.js'
import { SOLVED_YEARS } from './csatSolved/years.js'
import HardJudge, { HardEnd, HardSwitch } from './HardJudge.jsx'
import { hardFirst, hardOf, judged, letterOf, tally } from './hard.js'
import { isLucky } from './Sure.jsx'
import { HINDI_YEARS, setPyqLang, usePyqHindi } from './pyqHindi.js'

const CsatSolution = lazy(() => import('./CsatSolution.jsx'))

const PAPERS = [
  { id: 'gs', label: 'General Studies', number: 'Paper I', file: '/data/pyq/gs.json' },
  { id: 'csat', label: 'CSAT', number: 'Paper II', file: '/data/pyq/csat.json' },
]
// The filter groups are broader than the subjects stored in the tag catalog.
const SUBJECT_GROUPS = {
  gs: {
    'Ancient History': ['Ancient History'],
    'Medieval History': ['Medieval History'],
    'Modern History': ['Modern History'],
    'Art & Culture': ['Art & Culture'],
    'Polity & Governance': ['Polity', 'Governance'],
    Geography: ['Geography'],
    'Economy & Agriculture': ['Economics', 'Agriculture'],
    Environment: ['Environment'],
    'Science & Technology': ['Science & Tech'],
    'International Relations': ['International Relations'],
    Miscellaneous: ['Miscellaneous'],
    BeforeCSAT: ['BeforeCSAT'],
  },
  csat: {
    'Reading Comprehension': ['Comprehension'],
    'Quantitative Aptitude & Data Interpretation': [
      'Basic Numeracy', 'Arithmetic', 'Time and Distance & Time and Work',
      'Geometry & Mensuration', 'Permutation, Combination & Probability', 'Data Interpretation',
    ],
    'Logical Reasoning & Mental Ability': [
      'Logical Reasoning and Analytical Ability', 'General Mental Ability',
      'Decision-Making and Problem-Solving',
    ],
  },
}
const MAJOR_SUBJECTS = Object.fromEntries(Object.entries(SUBJECT_GROUPS).map(([paper, groups]) => [
  paper, new Map(Object.entries(groups).flatMap(([group, subjects]) => subjects.map((subject) => [subject, group]))),
]))
// Shorter chip labels where the group name is long.
const SUBJECT_LABELS = {
  'International Relations': 'Int. Relations',
  'Quantitative Aptitude & Data Interpretation': 'Quant & Data Interpretation',
  'Logical Reasoning & Mental Ability': 'Reasoning & Mental Ability',
  BeforeCSAT: 'Before CSAT',
}
const PYQ_PATH = '/prelims/pyq'
const EXAMS = { cse: 'UPSC CSE', cds: 'CDS', capf: 'CAPF (AC)', nda: 'NDA & NA', cisf: 'CISF LDCE', geoscientist: 'Combined Geo-Scientist', cso: 'CSO LDCE', cbi: 'CBI (DSP) LDCE', 'uppsc-pcs': 'UPPCS', 'uppsc-pcs-mains': 'UPPCS Mains', 'up-ro-aro': 'UP RO/ARO', 'up-lower-subordinate': 'UP Lower Subordinate' }
const SUPPLEMENTAL_EXAMS = Object.keys(EXAMS).filter((exam) => exam !== 'cse')
const supplementalRequests = new Map()

function loadSupplemental(exam) {
  if (!supplementalRequests.has(exam)) {
    const request = getData(`/data/pyq/${exam}.json`).then(({ papers }) => papers).catch((error) => {
      supplementalRequests.delete(exam)
      throw error
    })
    supplementalRequests.set(exam, request)
  }
  return supplementalRequests.get(exam)
}

function availableExams(paper) {
  return paper === 'gs' ? Object.keys(EXAMS) : ['cse', 'capf', 'cisf']
}

function parseSource(value, paper) {
  const requested = value === 'both' ? ['cse', 'cds'] : (value ?? 'cse').split(',')
  if (value === 'none') return value
  return availableExams(paper).filter((exam) => requested.includes(exam)).join(',') || 'cse'
}

function pyqParams(paper, { years = [], subjects = [], section = '', topic = '', microTopic = '', source = 'cse', query = '', currentAffairs = false, hard = false } = {}) {
  const params = new URLSearchParams({ paper })
  for (const year of years) params.append('year', year)
  for (const subject of subjects) params.append('subject', subject)
  if (source !== 'cse') params.set('source', source)
  if (section) params.set('section', section)
  if (topic) params.set('topic', topic)
  if (microTopic) params.set('micro', microTopic)
  if (query) params.set('q', query)
  if (currentAffairs) params.set('currentAffairs', '1')
  if (hard) params.set('hard', '1')
  return params
}

function pyqUrl(paper, filters, page = '') {
  return `${PYQ_PATH}${page}?${pyqParams(paper, filters)}`
}

const STORE = 'pyq-progress-v1'
const LETTERS = ['a', 'b', 'c', 'd', 'e']
const NO_QUESTIONS = []

// what earlier visits to the page already loaded: a return starts with it, without a loading state
const loaded = { banks: {}, exams: {}, tags: null }

async function loadTagData() {
  if (loaded.tags) return loaded.tags
  const [catalog, index] = await Promise.all(['tags', 'question-tags'].map(async (file) => {
    return getData(`/data/pyq/${file}.json`)
  }))
  if (catalog.version !== 2 || catalog.version !== index.version) throw new Error('PYQ tag versions do not match')

  const labels = new Map()
  for (const subjects of Object.values(catalog.papers)) {
    for (const subject of subjects) {
      labels.set(subject.id, subject.label)
      for (const topic of subject.topics) {
        labels.set(topic.id, topic.label)
        for (const micro of topic.microTopics) labels.set(micro.id, micro.label)
      }
    }
  }
  loaded.tags = { labels, catalog: catalog.papers, assignments: index.papers }
  return loaded.tags
}

// Sub-topic practice sets (scripts/build_pyq_sets.py): question ids per set, mixed across all exams
let setsRequest = null
function loadSets() {
  setsRequest ||= getData('/data/pyq/sets.json').catch((error) => { setsRequest = null; throw error })
  return setsRequest
}

// The same sets with only the questions in `ids` (Hindi: UPSC CSE in the Hindi years), split again into sets of about
// equal size. A sub-topic with none of them is left out.
function setsWithin(sets, size, ids) {
  const out = {}
  for (const [micro, { sets: parts }] of Object.entries(sets)) {
    const kept = parts.flat().filter((id) => ids.has(id))
    if (!kept.length) continue
    const each = Math.ceil(kept.length / Math.ceil(kept.length / size))
    out[micro] = { exams: ['cse'], sets: [] }
    for (let i = 0; i < kept.length; i += each) out[micro].sets.push(kept.slice(i, i + each))
  }
  return out
}

const RANDOM_SIZE = 15
// the same seed always picks the same questions, so a reload keeps the test
function seededSample(items, count, seed) {
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
  const pool = [...items]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORE)) || {} } catch { return {} }
}
// hard mode: what was marked in this visit, { question id: '10-' } (see hard.js)
const HARD_STORE = 'pyq-hard-v1'
function loadHard() {
  try { return JSON.parse(sessionStorage.getItem(HARD_STORE)) || {} } catch { return {} }
}
function saveProgress(p) {
  try { localStorage.setItem(STORE, JSON.stringify(p)) } catch { /* private mode: progress not kept */ }
}

function yearTitle(scored, total) {
  return total > scored
    ? `${scored} questions with an answer key, in tests (${total - scored} more without an official answer, in View questions)`
    : `${scored} questions`
}

// onlyId / yearPage: the address itself names one question (/prelims/pyq/2024/q49, /prelims/pyq/csat/2024/q49)
// or one year's paper (/prelims/pyq/2024, /prelims/pyq/csat/2024); fixedPaper says which paper
export default function Pyq({ showQuestions = false, takeTest = false, onlyId = '', yearPage = 0, fixedPaper = 'gs' }) {
  const [params, setParams] = useSearchParams()
  const { pathname, search, state } = useLocation()
  const navigate = useNavigate()
  const fromFilters = { fromPyqFilters: pathname + search }
  const fixed = Boolean(onlyId || yearPage)
  const paper = fixed ? fixedPaper : params.get('paper') === 'csat' ? 'csat' : 'gs'
  const fp = useMemo(() => (fixed ? new URLSearchParams() : params), [fixed, params])  // a fixed page ignores any ?filters
  const hindi = usePyqHindi(paper)
  const { hi, waiting, say, nameOf } = hindi
  // Hindi offers only UPSC CSE and the years that have Hindi questions. The address keeps what was chosen in English
  // until a filter changes. A test keeps the questions it started with, so there the address says it (?hindi=1), and
  // switching language in the middle does not change them. A page of one question or one year stays as it is.
  const limited = takeTest ? params.get('hindi') === '1' : (hi || waiting) && !fixed && !params.get('id')
  // The language is chosen on the filter page and holds for every question, solution and test opened from it, so those
  // pages have no button of their own. Only a question or year page opened straight from a link or a search has one.
  const langHere = fixed && !(window.history.state?.idx > 0)
  const chosenFilters = useMemo(() => ({
    source: limited ? 'cse' : parseSource(fp.get('source'), paper),
    years: yearPage ? [yearPage] : fp.getAll('year').filter((year) => /^\d{4}$/.test(year)).map(Number)
      .filter((year) => !limited || HINDI_YEARS.includes(year)),
    subjects: [...new Set(fp.getAll('subject').flatMap((subject) => (
      paper === 'gs' && subject === 'History & Culture'
        ? ['Ancient History', 'Medieval History', 'Modern History', 'Art & Culture']
        : [subject]
    )))].filter((subject) => Object.hasOwn(SUBJECT_GROUPS[paper], subject)),
    section: fp.get('section') ?? '',
    topic: fp.get('topic') ?? '',
    microTopic: fp.get('micro') ?? '',
    query: fp.get('q') ?? '',
    currentAffairs: paper === 'gs' && !limited && fp.get('currentAffairs') === '1',
    // hard mode: questions with numbered statements come first, without their options; the rest follow as usual
    hard: paper === 'gs' && fp.get('hard') === '1' && !onlyId && !fp.get('id'),
    // one question, opened from the Bookmarks page in Notes
    only: onlyId || (fp.get('id') ?? ''),
  }), [paper, fp, onlyId, yearPage, limited])
  const { source, hard } = chosenFilters
  const [hardPicks, setHardPicks] = useState(loadHard)
  useEffect(() => { try { sessionStorage.setItem(HARD_STORE, JSON.stringify(hardPicks)) } catch { /* private mode */ } }, [hardPicks])
  // a test can be a sub-topic set (?set=<micro id>&n=2) or a random sample (?random=15&seed=x)
  const setId = takeTest ? params.get('set') ?? '' : ''
  const setNo = Math.max(1, Number(params.get('n')) || 1)
  const randomSeed = takeTest && !setId && params.get('random') ? params.get('seed') || 'x' : ''
  // ?random=<n>: how many questions a random test has (15 from the Random button, or a length picked on the start screen)
  const randomSize = Math.max(5, Math.min(200, Number(params.get('random')) || RANDOM_SIZE))
  const [setsData, setSetsData] = useState(null)
  const [setsFailed, setSetsFailed] = useState(false)
  const [data, setData] = useState(() => ({ ...loaded.banks }))
  const [supplemental, setSupplemental] = useState(() => ({ ...loaded.exams }))
  const [tags, setTags] = useState(loaded.tags)
  const [tagLoadFailed, setTagLoadFailed] = useState(false)
  const [loadFailed, setLoadFailed] = useState({})   // paper id -> true when its question file could not be loaded
  const [reloadKey, setReloadKey] = useState(0)
  const [{ mode, idx, limit }, setQuestionView] = useHistoryView('pyq-questions', { mode: 'list', idx: 0, limit: 40 })
  const setMode = (value) => setQuestionView((current) => ({ ...current, mode: value }))
  const setIdx = (step) => setQuestionView((current) => ({ ...current, idx: current.idx + step }))
  const showMore = () => setQuestionView((current) => ({ ...current, limit: current.limit + 40 }))
  const [guestProgress, setGuestProgress] = useState(loadProgress)
  const [progressError, setProgressError] = useState('')
  const { user, loading: accountLoading, practice, savePractice } = useAccount()
  const progress = user ? practice : guestProgress

  useEffect(() => {
    const p = PAPERS.find((x) => x.id === paper)
    if (data[paper]) return
    let active = true
    setLoadFailed((f) => ({ ...f, [paper]: false }))
    getData(p.file)
      .then(async (bank) => {
        if (paper !== 'gs') return bank
        try {
          const archive = await getData('/data/pyq/cse-1995-2010.json')
          return {
            ...bank,
            questions: [...bank.questions, ...archive.questions],
          }
        } catch {
          return { ...bank, archiveUnavailable: true }
        }
      })
      // a failed load is not cached as "no questions": it shows a retry button instead
      .then((j) => { if (!j.archiveUnavailable) loaded.banks[paper] = j; setData((d) => ({ ...d, [paper]: j })) })
      .catch(() => { if (active) setLoadFailed((f) => ({ ...f, [paper]: true })) })
    return () => { active = false }
  }, [paper, data, reloadKey])

  useEffect(() => {
    let active = true
    for (const exam of source.split(',').filter((id) => SUPPLEMENTAL_EXAMS.includes(id))) {
      loadSupplemental(exam).then((papers) => {
        loaded.exams[exam] = papers
        if (active) setSupplemental((current) => ({ ...current, [exam]: papers }))
      }).catch(() => {
        if (active) setSupplemental((current) => ({ ...current, [exam]: null }))
      })
    }
    return () => { active = false }
  }, [source])

  useEffect(() => {
    let active = true
    loadTagData().then((result) => {
      if (active) setTags(result)
    }).catch(() => { if (active) setTagLoadFailed(true) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!setId && (showQuestions || takeTest)) return
    let active = true
    loadSets().then((d) => { if (active) setSetsData(d) }).catch(() => { if (active) setSetsFailed(true) })
    return () => { active = false }
  }, [setId, showQuestions, takeTest])

  useEffect(() => saveProgress(guestProgress), [guestProgress])
  useEffect(() => setProgressError(''), [user])

  const questions = data[paper]?.questions || NO_QUESTIONS
  const all = useMemo(() => {
    const assignments = tags?.assignments[paper]
    const selected = source.split(',').flatMap((exam) => (
      (exam === 'cse' ? questions : supplemental[exam]?.[paper] ?? NO_QUESTIONS).map((question) => [question, exam])
    ))
    return selected.filter(([question]) => !limited || HINDI_YEARS.includes(question.year)).map(([question, exam]) => {
      const assignment = assignments?.[question.id]
      const subject = tags?.labels.get(assignment?.subjectId) ?? question.subject
      const majorSubject = MAJOR_SUBJECTS[paper].get(subject) ?? (paper === 'gs' ? 'Miscellaneous' : subject)
      return {
        ...question,
        exam: question.exam ?? exam,
        majorSubject,
        subject: majorSubject === 'Miscellaneous' ? majorSubject : subject,
        subjectId: assignment?.subjectId,
        topicId: assignment?.topicId,
        microTopicId: assignment?.microTopicId,
        parentTopic: tags?.labels.get(assignment?.topicId),
        topic: tags?.labels.get(assignment?.microTopicId) ?? question.topic,
      }
    })
  }, [paper, questions, tags, supplemental, source, limited])
  // a subject or topic chosen in English that has no question in Hindi is dropped too
  const filters = useMemo(() => {
    if (!limited || !tags || !all.length) return chosenFilters
    const has = (key, value) => all.some((x) => x[key] === value)
    return {
      ...chosenFilters,
      years: chosenFilters.years.filter((year) => has('year', year)),
      subjects: chosenFilters.subjects.filter((subject) => has('majorSubject', subject)),
      section: has('subjectId', chosenFilters.section) ? chosenFilters.section : '',
      topic: has('topicId', chosenFilters.topic) ? chosenFilters.topic : '',
      microTopic: has('microTopicId', chosenFilters.microTopic) ? chosenFilters.microTopic : '',
    }
  }, [limited, tags, all, chosenFilters])
  const { years, subjects, section, topic, microTopic, query, currentAffairs, only } = filters
  const { yearCounts, yearTotals, yearLabels } = useMemo(() => {
    // the chip shows the questions a test on that year will have: those with an answer key
    const yearCounts = new Map()
    const yearTotals = new Map()
    const yearLabels = new Map()
    for (const { year, yearLabel = String(year), unscored } of all) {
      yearTotals.set(year, (yearTotals.get(year) ?? 0) + 1)
      yearCounts.set(year, (yearCounts.get(year) ?? 0) + (unscored ? 0 : 1))
      const previousLabel = yearLabels.get(year)
      yearLabels.set(year, !previousLabel || previousLabel === yearLabel ? yearLabel : String(year))
    }
    return { yearCounts, yearTotals, yearLabels }
  }, [all])
  const allYears = useMemo(() => [...yearCounts.keys()].sort((a, b) => b - a), [yearCounts])
  const allSubjects = useMemo(() => {
    const available = new Set(all.map((x) => x.majorSubject))
    return Object.keys(SUBJECT_GROUPS[paper]).filter((subject) => available.has(subject))
  }, [all, paper])

  const questionsInYears = useMemo(
    () => years.length ? all.filter((question) => years.includes(question.year)) : all,
    [all, years],
  )
  const currentAffairsCount = questionsInYears.filter((question) => question.currentAffairs).length
  const { subjectCounts, sectionCounts, topicCounts, microTopicCounts } = useMemo(() => {
    const subjectCounts = new Map()
    const sectionCounts = new Map()
    const topicCounts = new Map()
    const microTopicCounts = new Map()
    for (const { majorSubject, subjectId, topicId, microTopicId, currentAffairs: tagged } of questionsInYears) {
      if (currentAffairs && !tagged) continue
      subjectCounts.set(majorSubject, (subjectCounts.get(majorSubject) ?? 0) + 1)
      if (subjectId) sectionCounts.set(subjectId, (sectionCounts.get(subjectId) ?? 0) + 1)
      if (topicId) topicCounts.set(topicId, (topicCounts.get(topicId) ?? 0) + 1)
      if (microTopicId) microTopicCounts.set(microTopicId, (microTopicCounts.get(microTopicId) ?? 0) + 1)
    }
    return { subjectCounts, sectionCounts, topicCounts, microTopicCounts }
  }, [questionsInYears, currentAffairs])

  // A subject group such as Polity & Governance is made of several catalog subjects ("sections");
  // when one such group is chosen, each section can be picked on its own.
  const sections = useMemo(() => {
    if (subjects.length !== 1) return []
    const inGroup = (tags?.catalog[paper] ?? []).filter((subject) => MAJOR_SUBJECTS[paper].get(subject.label) === subjects[0])
      .sort((x, y) => SUBJECT_GROUPS[paper][subjects[0]].indexOf(x.label) - SUBJECT_GROUPS[paper][subjects[0]].indexOf(y.label))
    return inGroup.length > 1 ? inGroup : []
  }, [tags, paper, subjects])
  const activeSection = sections.some((item) => item.id === section) ? section : ''
  const topicGroups = useMemo(() => {
    const availableTopics = new Set(all.map((x) => x.topicId))
    return (tags?.catalog[paper] ?? [])
      .filter((subject) => !subjects.length || subjects.includes(MAJOR_SUBJECTS[paper].get(subject.label)))
      .filter((subject) => !activeSection || subject.id === activeSection)
      .map((subject) => ({ ...subject, topics: subject.topics.filter((item) => availableTopics.has(item.id)) }))
      .filter((subject) => subject.topics.length)
  }, [all, tags, paper, subjects, activeSection])
  const availableMicroTopics = useMemo(() => {
    const selectedTopic = topicGroups.flatMap((group) => group.topics).find((item) => item.id === topic)
    const availableIds = new Set(all.filter((x) => x.topicId === topic).map((x) => x.microTopicId))
    return selectedTopic?.microTopics.filter((item) => availableIds.has(item.id)) ?? []
  }, [all, topic, topicGroups])

  const keyword = query.trim().toLowerCase()
  const hasFilters = Boolean(years.length || subjects.length || activeSection || topic || microTopic || currentAffairs || keyword || hard || source !== 'cse')
  // with no year or other filter, every question of the chosen exams is in play
  const hasSelection = source !== 'none'
  const filteredQuestions = useMemo(() => {
    if (!hasSelection) return NO_QUESTIONS
    if (only) return all.filter((x) => x.id === only)
    return questionsInYears.filter((x) => (!currentAffairs || x.currentAffairs) && (!subjects.length || subjects.includes(x.majorSubject)) &&
      (!activeSection || x.subjectId === activeSection) &&
      (!topic || x.topicId === topic) && (!microTopic || x.microTopicId === microTopic) &&
      (!keyword || x.stem.toLowerCase().includes(keyword) ||
        x.options.some((option) => option.toLowerCase().includes(keyword)) ||
        (hi && inHindi(hindi.hindiOf(x), keyword)) ||
        x.table?.rows.some((row) => row.some((cell) => String(cell).toLowerCase().includes(keyword)))))
  }, [questionsInYears, hasSelection, subjects, activeSection, topic, microTopic, keyword, currentAffairs, only, all, hi]) // eslint-disable-line react-hooks/exhaustive-deps

  const list = useMemo(() => (!showQuestions ? NO_QUESTIONS : hard ? hardFirst(filteredQuestions) : filteredQuestions), [showQuestions, hard, filteredQuestions])
  // Practice view: → or > for the next question, ← or < for the previous one (not while typing)
  // an old ?id= link to a GS question that now has its own page goes there instead
  useEffect(() => {
    if (fixed || !showQuestions || source !== 'cse') return
    const to = questionPath(only)
    if (to) navigate(to, { replace: true })
  }, [fixed, showQuestions, paper, source, only]) // eslint-disable-line react-hooks/exhaustive-deps
  // a question page names its question in the tab title (the first load already has it from the page's HTML)
  useEffect(() => {
    if (!onlyId || !list[0]) return
    const q = list[0]
    const t = questionTitle(q)
    if (!document.title.startsWith(t.slice(0, t.indexOf(':') + 1))) document.title = t
  }, [onlyId, list])
  const practiceKeys = showQuestions && mode === 'practice' && list.length > 0
  useEffect(() => {
    if (!practiceKeys) return
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
      if (event.target.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      const step = event.key === 'ArrowRight' || event.key === '>' ? 1 : event.key === 'ArrowLeft' || event.key === '<' ? -1 : 0
      if (!step) return
      event.preventDefault()
      setQuestionView((current) => {
        const at = Math.min(current.idx, list.length - 1)
        const next = Math.max(0, Math.min(list.length - 1, at + step))
        return next === current.idx ? current : { ...current, idx: next }
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [practiceKeys, list.length]) // eslint-disable-line react-hooks/exhaustive-deps


  const updateFilters = (changes) => {
    // a question or year page has a fixed address: changing a filter moves to the general questions view
    if (fixed) navigate(`${PYQ_PATH}/questions?${pyqParams(paper, { ...filters, ...changes })}`)
    else setParams(pyqParams(paper, { ...filters, ...changes }), { replace: true, state })
  }
  const questionUrl = (selection) => pyqUrl(paper, { ...selection, source }, '/questions')
  const forHindi = limited ? '&hindi=1' : ''
  const testUrl = pyqUrl(paper, {
    ...filters, years: [...new Set(years)].sort(), subjects: [...subjects].sort(),
  }, '/test') + forHindi
  const selectedExams = source === 'none' ? [] : source.split(',')
  const activeBanks = SUPPLEMENTAL_EXAMS.filter((exam) => selectedExams.includes(exam))
  const failedBanks = activeBanks.filter((exam) => supplemental[exam] === null)
  const dataReady = Boolean(data[paper] && activeBanks.every((exam) => Object.hasOwn(supplemental, exam)))
  const testReady = dataReady && Boolean(tags)
  const countReady = testReady || (dataReady && tagLoadFailed)
  const paperSets = useMemo(() => {
    const sets = setsData?.papers[paper]
    if (!limited || !sets) return sets
    if (!data[paper]) return undefined
    return setsWithin(sets, setsData.size, new Set(all.filter((q) => !q.unscored).map((q) => q.id)))
  }, [setsData, paper, limited, data, all])
  const setIds = setId ? paperSets?.[setId]?.sets[setNo - 1] : null
  const testQuestions = useMemo(() => {
    if (setId) {
      if (!setIds) return NO_QUESTIONS
      const byId = new Map(all.map((q) => [q.id, q]))
      return setIds.map((id) => byId.get(id)).filter((q) => q && !q.unscored)
    }
    const scored = filteredQuestions.filter((q) => !q.unscored)
    const chosen = randomSeed ? seededSample(scored, randomSize, randomSeed) : scored
    return hard ? hardFirst(chosen) : chosen
  }, [setId, setIds, all, filteredQuestions, randomSeed, randomSize, hard])
  const randomCount = testQuestions.length || randomSize // fewer when the filters match fewer
  const poolSize = useMemo(() => (setId ? 0 : filteredQuestions.filter((q) => !q.unscored).length), [setId, filteredQuestions])
  const testKey = setId ? `${testUrl}&set=${encodeURIComponent(setId)}&n=${setNo}` : randomSeed ? `${testUrl}&random=${randomSize}&seed=${randomSeed}` : testUrl
  // the start screen's length buttons: a random set of that size from the same filters
  const pickLength = (n) => navigate(`${testUrl}&random=${n}&seed=${Math.random().toString(36).slice(2, 8)}`, { replace: true, state, preventScrollReset: true })
  const setCount = setId ? paperSets?.[setId]?.sets.length ?? 0 : 0
  const startRandom = () => navigate(`${testUrl}&random=${RANDOM_SIZE}&seed=${Math.random().toString(36).slice(2, 8)}`, { state: fromFilters })
  const questionCount = filteredQuestions.length
  const showBrowse = !showQuestions && !takeTest
  const toggle = (values, value) => values.includes(value) ? values.filter((item) => item !== value) : [...values, value]

  const toggleExam = (exam) => {
    const next = toggle(selectedExams, exam)
    updateFilters({ source: next.length ? parseSource(next.join(','), paper) : 'none', currentAffairs: currentAffairs && next.includes('geoscientist') })
  }

  const given = (x) => (hard && hardOf(x) ? letterOf(x, hardPicks[x.id]) : progress[x.id])
  const endsAt = hard ? list.find((x) => !hardOf(x)) : undefined // the first one after the hard ones
  const attempted = list.filter((x) => !x.unscored && given(x))
  const correct = attempted.filter((x) => x.answer && given(x) === x.answer)
  const marked = hard ? attempted.filter(hardOf).map((x) => tally(hardOf(x), hardPicks[x.id])).reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]) : null
  const saveAccountPractice = (change) => {
    setProgressError('')
    savePractice(change).catch((error) => setProgressError(error.message))
  }
  const answer = (id, letter) => {
    if (accountLoading) return
    noteMistake(all.find((x) => x.id === id), letter, paper, `p:${letter}:${new Date().toDateString()}`)
    if (user) saveAccountPractice({ questionId: id, answer: letter })
    else {
      const q = all.find((x) => x.id === id)
      if (!progress[id] && q?.answer) guestDid('pyq', 1, q.answer === letter ? 1 : 0) // the first answer counts
      setGuestProgress((current) => ({ ...current, [id]: letter }))
    }
  }
  // hard mode: the last statement marked answers the question
  const mark = (q, picks) => {
    if (accountLoading) return
    setHardPicks((current) => ({ ...current, [q.id]: picks }))
    if (judged(hardOf(q), picks)) answer(q.id, letterOf(q, picks))
  }
  const isEnd = (q, questions) => hard && !hardOf(q) && questions.find((x) => !hardOf(x)) === q
  const hardFor = (q) => (hard && hardOf(q) ? { picks: hardPicks[q.id], onPick: mark } : undefined)
  const reset = () => {
    let ids = list.map(({ id }) => id)
    if (hard) {
      setHardPicks((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))))
      ids = list.filter((q) => !hardOf(q)).map(({ id }) => id) // the normal answers of the hard ones stay
      if (!ids.length) return
    }
    if (user) saveAccountPractice({ reset: ids })
    else setGuestProgress((current) => {
      const updated = { ...current }
      for (const id of ids) delete updated[id]
      return updated
    })
  }

  const decades = []
  for (const year of allYears) {
    const decade = Math.floor(year / 10) * 10
    if (decades.at(-1)?.decade !== decade) decades.push({ decade, years: [] })
    decades.at(-1).years.push(year)
  }
  const span = allYears.length ? `${allYears.at(-1)}–${allYears[0]}` : ''

  return (
    <div className={showBrowse ? 'page pyq pyq--browse' : takeTest ? 'page pyq pyq--test' : 'page pyq'}>
      {!showBrowse ? (
        <section className="hero hero--sm">
          <p className="eyebrow">
            <Link to="/prelims">Prelims</Link> / <Link to={state?.fromPyqFilters ?? pyqUrl(paper, filters)} onClick={(event) => {
              if (!state?.fromPyqFilters || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              navigate(-1)
            }}>Previous year questions</Link>
          </p>
          <div className="pyq__title-row"><h1 className="display">{setId ? 'Sub-topic set' : randomSeed ? `Random ${randomCount}` : takeTest ? 'Timed test' : 'Questions'}</h1>{langHere && <LangButton hi={hi} paper={paper} />}</div>
          {setId ? (
            <p className="lede">{[
              PAPERS.find((item) => item.id === paper).label,
              tags?.labels.get(setId), setCount > 1 && `Set ${setNo} of ${setCount}`,
              selectedExams.length > 1 ? `${selectedExams.length} exams mixed` : EXAMS[selectedExams[0]],
            ].filter(Boolean).join(' · ')}</p>
          ) : <p className="lede">{[
            hard && say('Hard mode', 'कठिन मोड'),
            randomSeed && `${randomCount} random question${randomCount === 1 ? '' : 's'}`,
            PAPERS.find((item) => item.id === paper).label,
            ...selectedExams.map((exam) => EXAMS[exam]), ...years, ...subjects, tags?.labels.get(activeSection), tags?.labels.get(topic), tags?.labels.get(microTopic), currentAffairs && 'Current Affairs',
          ].filter(Boolean).join(' · ')}</p>}
        </section>
      ) : (
        <header className="pyqx__head">
          <div className="pyqx__titles">
            <p className="eyebrow"><Link to="/prelims">Prelims</Link> / Previous year questions</p>
            <h1 className="pyqx__title">Prelims PYQs</h1>
            <p className="pyqx__sub">{countReady && all.length
              ? <><strong>{all.length.toLocaleString('en-IN')}</strong> questions{span && <>, {span}</>}. Filter, practise, or take a timed test.</>
              : 'Filter, practise, or take a timed test.'}</p>
          </div>
          <div className="pyqx__tools"><LangButton hi={hi} paper={paper} /><div className="pyqx__papers" role="group" aria-label="Exam paper">
            {PAPERS.map((p) => (
              <button key={p.id} type="button" aria-pressed={paper === p.id} onClick={() => setParams({ paper: p.id }, { replace: true })}>
                <strong>{p.id === 'gs' ? 'GS' : 'CSAT'}</strong><span>{p.number}</span>
              </button>
            ))}
          </div></div>
        </header>
      )}

      {showBrowse && (<>
        {paper === 'gs' && (
          <Link to="/prelims/tricks" className="pyq-tricks">
            <span className="pyq-tricks__tag">New</span>
            <span className="pyq-tricks__body">
              <strong>Elimination tricks, tested on these PYQs</strong>
              <span>48 tricks people use to guess, checked against every GS answer key since 2011: which ones actually work, which option is right most often, and PYQs to practise them on.</span>
            </span>
            <Icon name="arrow" size={18} className="pyq-tricks__go" />
          </Link>
        )}
        <section className="pyqx" aria-labelledby="pyq-filter-title">
          <div className="pyqx__main">
            <div className="pyqx__toolbar">
              <h2 id="pyq-filter-title" className="pyqx__h">{say('Filter questions', 'प्रश्न छाँटें')}</h2>
              <QuestionSearch hi={hi} value={query} onChange={(value) => updateFilters({ query: value })}
                found={keyword && countReady ? questionCount > 0 : undefined} />
            </div>

            <div className="pyqx__row">
              <span className="pyqx__label" id="pyq-exam">{say('Exam', 'परीक्षा')}</span>
              <div className="pyqx__chips" role="group" aria-labelledby="pyq-exam">
                {!limited && availableExams(paper).length > 1 && (() => {
                  const allOn = availableExams(paper).every((exam) => selectedExams.includes(exam))
                  return (
                    <button type="button" className="pchip" aria-pressed={allOn}
                      title={allOn ? `Go back to ${EXAMS.cse} only` : 'Select every exam at once'}
                      onClick={() => updateFilters(allOn
                        ? { source: 'cse', currentAffairs: false }
                        : { source: parseSource(availableExams(paper).join(','), paper) })}>
                      All exams
                    </button>
                  )
                })()}
                {(limited ? ['cse'] : availableExams(paper)).map((exam) => (
                  <button key={exam} type="button" className="pchip" aria-pressed={selectedExams.includes(exam)} onClick={() => toggleExam(exam)}>
                    {EXAMS[exam]}
                  </button>
                ))}
              </div>
            </div>

            {allYears.length === 0 && (
              <div className="pyqx__row pyqx__row--years">
                <span className="pyqx__label">Year</span>
                {loadFailed[paper] ? (
                  <span className="pyqx__loadmsg">Questions could not be loaded.
                    <button type="button" className="btn" onClick={() => setReloadKey((k) => k + 1)}>Try again</button></span>
                ) : (!data[paper] || activeBanks.some((exam) => !Object.hasOwn(supplemental, exam))) ? (
                  <span className="pyqx__loadmsg" role="status"><Spinner size={14} /> Loading years…</span>
                ) : <span className="pyqx__loadmsg">No questions for the selected exams.</span>}
              </div>
            )}
            {allYears.length > 0 && (
              <div className="pyqx__row pyqx__row--years">
                <span className="pyqx__label" id="pyq-years">{say('Year', 'वर्ष')}</span>
                <div className="pyqx__decades" role="group" aria-labelledby="pyq-years">
                  <div className="pyqx__allyears">
                    {(() => {
                      const allOn = years.length > 0 && allYears.every((year) => years.includes(year))
                      return (
                        <button type="button" className="pchip" aria-pressed={allOn}
                          title={allOn ? 'Clear the year selection' : 'Select every year at once'}
                          onClick={() => updateFilters({ years: allOn ? [] : [...allYears] })}>
                          {say('All years', 'सभी वर्ष')} ({span})
                        </button>
                      )
                    })()}
                  </div>
                  {decades.map(({ decade, years: list }) => (
                    <div className="pyqx__decade" key={decade}>
                      <span className="pyqx__decade-label">{decade}s</span>
                      <div className="pyqx__years">
                        {list.map((year) => (
                          <button key={year} type="button" className="ychip" aria-pressed={years.includes(year)}
                            aria-label={countReady ? `${yearLabels.get(year)} (${yearCounts.get(year) ?? 0} questions)` : yearLabels.get(year)}
                            title={countReady ? yearTitle(yearCounts.get(year) ?? 0, yearTotals.get(year) ?? 0) : undefined}
                            onClick={() => updateFilters({ years: toggle(years, year) })}>
                            <span className="ychip__y">{yearLabels.get(year)}</span>
                            {countReady && <span className="ychip__n">{yearCounts.get(year) ?? 0}</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {allSubjects.length > 0 && (
              <div className="pyqx__row">
                <span className="pyqx__label" id="pyq-subjects">{say('Subject', 'विषय-क्षेत्र')}</span>
                <div className="pyqx__chips" role="group" aria-labelledby="pyq-subjects">
                  {(currentAffairsCount > 0 || currentAffairs) && (
                    <button type="button" className="pchip pchip--subject" aria-pressed={currentAffairs}
                      onClick={() => updateFilters({ currentAffairs: !currentAffairs })}>
                      {say('Current Affairs', 'समसामयिकी')} <span className="pchip__n">{currentAffairsCount}</span>
                    </button>
                  )}
                  {allSubjects.map((subject) => (
                    <button key={subject} type="button" className="pchip pchip--subject" aria-pressed={subjects.includes(subject)}
                      aria-label={countReady ? `${subject} (${subjectCounts.get(subject) ?? 0} questions)` : undefined}
                      onClick={() => updateFilters({ subjects: toggle(subjects, subject), section: '', topic: '', microTopic: '' })}>
                      {hi ? nameOf(subject) : SUBJECT_LABELS[subject] ?? subject}
                      {countReady && <span className="pchip__n">{subjectCounts.get(subject) ?? 0}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="pyqx__side" aria-label="Topic and actions">
            <div className="pyqx__selects">
              {sections.length > 0 && (
                <TopicPicker label={say('Section', 'खंड')} searchLabel={hi ? 'खंड खोजें' : undefined} value={activeSection} allLabel={say('All sections', 'सभी खंड')}
                  groups={[{ id: 'section', label: '', items: sections.map((item) => ({
                    id: item.id, label: nameOf(item.label), count: countReady ? sectionCounts.get(item.id) ?? 0 : undefined,
                  })) }]}
                  onChange={(id) => updateFilters({ section: id, topic: '', microTopic: '' })} />
              )}
              <TopicPicker label={say('Topic', 'विषय')} searchLabel={hi ? 'विषय खोजें' : undefined} value={topic} disabled={!topicGroups.length} allLabel={say('All topics', 'सभी विषय')} placeholder={say('No topics', 'कोई विषय नहीं')}
                groups={topicGroups.map((group) => ({
                  id: group.id, label: topicGroups.length > 1 ? nameOf(group.label) : '',
                  items: group.topics.map((item) => ({ id: item.id, label: nameOf(item.label), count: countReady ? topicCounts.get(item.id) ?? 0 : undefined })),
                }))}
                onChange={(id) => updateFilters({ topic: id, microTopic: '' })} />
              <TopicPicker label={say('Sub-topic', 'उप-विषय')} searchLabel={hi ? 'उप-विषय खोजें' : undefined} value={microTopic} disabled={!availableMicroTopics.length} allLabel={say('All sub-topics', 'सभी उप-विषय')}
                placeholder={say('Choose a topic first', 'पहले विषय चुनें')}
                groups={[{ id: 'micro', label: '', items: availableMicroTopics.map((item) => ({
                  id: item.id, label: nameOf(item.label), count: countReady ? microTopicCounts.get(item.id) ?? 0 : undefined,
                })) }]}
                onChange={(id) => updateFilters({ microTopic: id })} />
            </div>

            <div className="pyqx__result">
              <div className="pyqx__count" role="status">
                {!hasSelection ? (
                  <><span className="pyqx__count-k">{say('Start here', 'यहाँ से शुरू करें')}</span><span className="pyqx__count-t">{say('Pick a year, subject or topic, or search by keyword.', 'वर्ष, विषय-क्षेत्र या विषय चुनें, या किसी शब्द से खोजें।')}</span></>
                ) : !countReady ? (
                  <><span className="pyqx__count-k">{say('Counting…', 'गिनती हो रही है…')}</span></>
                ) : (
                  <><strong className="pyqx__count-n">{questionCount.toLocaleString('en-IN')}</strong>
                    <span className="pyqx__count-t">{!hasFilters ? say('questions in total', 'कुल प्रश्न') : questionCount === 1 ? say('question matches', 'प्रश्न मिला') : say('questions match', 'प्रश्न मिले')}</span></>
                )}
              </div>
              {paper === 'gs' && <HardSwitch on={hard} hi={hi} onChange={(on) => updateFilters({ hard: on })} />}
              <div className="pyqx__actions">
                {hasSelection && testReady && testQuestions.length > 0 ? (
                  <Link className="btn btn--primary" to={testUrl} state={fromFilters}>{say('Take test', 'टेस्ट दें')}</Link>
                ) : <button className="btn btn--primary" disabled>{say('Take test', 'टेस्ट दें')}</button>}
                <button type="button" className="btn pyqx__random" disabled={!(hasSelection && testReady && testQuestions.length > 0)}
                  onClick={startRandom} title={`A timed test of ${RANDOM_SIZE} questions picked at random from the questions that match`}>
                  <Icon name="shuffle" size={14} /> {say('Random', 'कोई भी')} {RANDOM_SIZE}
                </button>
                {hasSelection && countReady && questionCount > 0 ? (
                  <Link className="btn" to={questionUrl(filters)} state={fromFilters}>{say('View questions', 'प्रश्न देखें')}</Link>
                ) : <button className="btn" disabled>{say('View questions', 'प्रश्न देखें')}</button>}
              </div>
              {hasFilters && <button type="button" className="link pyqx__clear" onClick={() => setParams({ paper }, { replace: true })}>{say('Clear all filters', 'सभी फ़िल्टर हटाएँ')}</button>}
            </div>
          </aside>
        </section>

        <SubtopicSets paper={paper} catalog={tags?.catalog[paper]} sets={paperSets} cseOnly={limited} failed={setsFailed || tagLoadFailed}
          groups={SUBJECT_GROUPS[paper]} subjectLabels={SUBJECT_LABELS} exams={EXAMS}
          setUrl={(micro, n, exams) => `${pyqUrl(paper, { source: exams.filter((e) => availableExams(paper).includes(e)).join(',') || 'cse' }, '/test')}${forHindi}&set=${encodeURIComponent(micro)}&n=${n}`}
          fromFilters={fromFilters} />

        {all.length > 0 && (
          <PyqAnalysis key={paper} questions={all} years={allYears} subjects={allSubjects}
            catalog={tags?.catalog[paper]} majorSubjects={MAJOR_SUBJECTS[paper]} questionUrl={questionUrl} fromFilters={fromFilters} />
        )}
      </>)}

      {(!dataReady || (waiting && !showBrowse)) && <p className="empty">{waiting ? 'प्रश्न लोड हो रहे हैं…' : 'Loading questions…'}</p>}
      {hindi.failed && <p className="empty" role="alert">हिंदी प्रश्न लोड नहीं हो सके, इसलिए अंग्रेज़ी में दिख रहे हैं। <button type="button" className="link" onClick={() => setPyqLang('hi', paper)}>फिर कोशिश करें</button></p>}
      {dataReady && !all.length && <p className="empty">{source === 'none'
        ? 'Select an exam to see questions.'
        : 'No questions are available for this paper.'}</p>}
      {data[paper]?.archiveUnavailable && selectedExams.includes('cse') && (
        <p className="empty">The pre-2011 CSE archive could not be loaded. Reload to try again.</p>
      )}
      {failedBanks.length > 0 && <p className="empty">{failedBanks.map((exam) => EXAMS[exam]).join(", ")} questions could not be loaded. Reload to try again.</p>}
      {takeTest && !tags && !tagLoadFailed && data[paper] && <p className="empty">Loading test filters…</p>}
      {takeTest && tagLoadFailed && <p className="empty">Question tags could not be loaded. Reload to try again.</p>}
      {setId && setsFailed && <p className="empty">This set could not be loaded. Reload to try again.</p>}
      {setId && paperSets && !setIds && <p className="empty"><Link to={pyqUrl(paper, {})}>This set no longer exists. Pick another one.</Link></p>}
      {takeTest && testReady && !testQuestions.length && !setId && (
        <p className="empty"><Link to={pyqUrl(paper, filters)}>Choose filters that match questions to take a test.</Link></p>
      )}
      {takeTest && testReady && !waiting && !accountLoading && testQuestions.length > 0 && (
        <PyqTest key={`${user?.id ?? 'guest'}:${testKey}`} onMistakes={(answers, attemptId, sure) => {
          for (const q of testQuestions) if (answers[q.id]) noteMistake(q, answers[q.id], paper, `t:${attemptId}`, isLucky(sure[q.id]))
        }} paper={paper} questions={testQuestions} selectionKey={testKey} browseUrl={setId ? pyqUrl(paper, {}) : pyqUrl(paper, filters)}
          title={setId ? tags?.labels.get(setId) : [...years, ...subjects, tags?.labels.get(topic), tags?.labels.get(microTopic)].filter(Boolean).join(', ')}
          poolSize={poolSize} onPickLength={setId ? undefined : pickLength} hard={hard}
          renderQuestion={(question, chosen, choose, finished, hardProps) => (<>
            {isEnd(question, testQuestions) && <HardEnd list={testQuestions} hi={hi} />}
            <QuestionCard hindi={hindi} paper={paper} showCurrentAffairs={currentAffairs} key={question.id} q={question} passages={data[paper].passages} chosen={chosen}
              onAnswer={choose} big testMode={finished ? 'review' : 'active'} hard={hardProps} />
          </>)} />
      )}
      {showQuestions && data[paper] && !waiting && (
        <section className="pyq__question-section" aria-label="Questions">
          <QuestionSearch hi={hi} value={query} onChange={(value) => updateFilters({ query: value })} />
          {progressError && <p role="alert">{progressError}</p>}
          <div className="pyq__results">
            <div className="pyq__stats">
              <span role="status"><strong>{list.length}</strong> of {all.length} questions</span>
              <span><strong>{attempted.length}</strong> attempted</span>
              <span><strong>{attempted.length ? Math.round((correct.length / attempted.length) * 100) : 0}%</strong> correct</span>
              {marked?.[1] > 0 && <span><strong>{marked[0]}</strong> of {marked[1]} statements right</span>}
              {attempted.length > 0 && (
                <ResetAttempts key={`${hard}:${list.length}`} count={attempted.length} disabled={accountLoading} onReset={reset} />
              )}
            </div>
            <div className="pyq__views">
            {paper === 'gs' && !only && <HardSwitch compact on={hard} hi={hi} onChange={(on) => updateFilters({ hard: on })} />}
            <div className="seg seg--inline" role="group" aria-label="Question view">
              <button className={mode === 'list' ? 'is-on' : ''} aria-pressed={mode === 'list'} onClick={() => setMode('list')}>List</button>
              <button className={mode === 'practice' ? 'is-on' : ''} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice</button>
            </div>
            </div>
          </div>

          {only && onlyId && list[0] && (
            <p className="pyq__only">UPSC Prelims {list[0].year}, {paperName(paper, list[0].year)}{list[0].num != null ? `, question ${list[0].num}` : ''}. <Link className="link" to={yearPath(list[0].year, paper)}>All {list[0].year} {paper === 'csat' ? 'CSAT ' : ''}questions</Link></p>
          )}
          {only && !onlyId && (
            <p className="pyq__only">Showing one bookmarked question. <button type="button" className="link" onClick={() => updateFilters({})}>Show all questions</button></p>
          )}
          {!hasSelection ? <p className="empty"><Link to={pyqUrl(paper)}>Choose a year, subject, or topic</Link> or search by keyword.</p>
            : list.length === 0 ? <p className="empty">No questions match these filters.</p> : mode === 'list' ? (
            <div className="qlist">
              {list.slice(0, limit).map((x) => <Fragment key={x.id}>{x === endsAt && <HardEnd list={list} hi={hi} />}<QuestionCard hindi={hindi} paper={paper} showCurrentAffairs={currentAffairs} q={x} passages={data[paper].passages} chosen={given(x)} onAnswer={answer} hard={hardFor(x)} /></Fragment>)}
              {list.length > limit && (
                <button className="btn more" onClick={showMore}>Show more ({list.length - limit} left)</button>
              )}
            </div>
          ) : (
            <div className="practice">
              {list[Math.min(idx, list.length - 1)] === endsAt && <HardEnd list={list} hi={hi} />}
              <QuestionCard hindi={hindi} paper={paper} showCurrentAffairs={currentAffairs} q={list[Math.min(idx, list.length - 1)]} passages={data[paper].passages}
                chosen={given(list[Math.min(idx, list.length - 1)])} onAnswer={answer} hard={hardFor(list[Math.min(idx, list.length - 1)])} big />
              <div className="practice__nav">
                <button className="btn" disabled={idx === 0} onClick={() => setIdx(-1)} title="Previous question (← key)">Previous</button>
                <span>{Math.min(idx, list.length - 1) + 1} / {list.length}</span>
                <button className="btn btn--primary" disabled={idx >= list.length - 1} onClick={() => setIdx(1)} title="Next question (→ key)">Next</button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

// a search word in the Hindi of a question: with or without the dots under letters, पहुँच or पहुंच
const plainHindi = (s) => s.normalize('NFD').replace(/[\u093c\u200c\u200d]/g, '').replace(/\u0901/g, '\u0902').toLowerCase()
const inHindi = (h, keyword) => Boolean(h) && plainHindi([h.stem, ...h.options].join(' ')).includes(plainHindi(keyword))

function LangButton({ hi, paper }) {
  return (
    <button type="button" className="lang-btn" lang={hi ? 'en' : 'hi'} onClick={() => setPyqLang(hi ? 'en' : 'hi', paper)}
      title={hi ? 'Show the questions in English' : 'प्रश्न हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button>
  )
}

// asks once more before the answers are cleared
function ResetAttempts({ count, disabled, onReset }) {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className="btn pyq__reset" disabled={disabled} onClick={() => setAsking(true)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" /></svg>
        Reset attempts
      </button>
    )
  }
  return (
    <span className="pyq__ask" role="group" aria-label="Reset attempts">
      Clear {count} {count === 1 ? 'answer' : 'answers'}?
      <button type="button" className="btn pyq__reset pyq__reset--yes" disabled={disabled} autoFocus onClick={() => { setAsking(false); onReset() }}>Yes, reset</button>
      <button type="button" className="btn pyq__reset" onClick={() => setAsking(false)}>Cancel</button>
    </span>
  )
}

function QuestionSearch({ hi, value, onChange, found }) {
  const [submitted, setSubmitted] = useState(null)
  const showStatus = found !== undefined && submitted === value
  return (
    <form className={`search pyq__search${showStatus ? ' pyq__search--has-status' : ''}`}
      onSubmit={(event) => {
        event.preventDefault()
        if (value.trim()) setSubmitted(value)
      }}>
      <input type="search" enterKeyHint="search" aria-label={hi ? 'प्रश्न खोजें' : 'Search questions'} value={value}
        onChange={(event) => {
          setSubmitted(null)
          onChange(event.target.value)
        }} placeholder={hi ? 'शब्द से प्रश्न खोजें…' : 'Search questions by keyword…'} />
      <span role="status" className={`pyq__search-status ${found ? 'is-found' : 'is-missing'}`}>
        {showStatus ? found ? (hi ? 'मिला' : 'Found') : (hi ? 'नहीं मिला' : 'Not found') : ''}
      </span>
    </form>
  )
}

// written explanations for some papers, loaded once on first use: question id -> paragraphs
const explainCache = {}
function loadExplanations(file) {
  explainCache[file] ??= fetch(file).then((r) => {
    if (!r.ok) throw new Error('Explanation bank unavailable')
    return r.json()
  }).catch(() => { delete explainCache[file]; return {} })
  return explainCache[file]
}

function useExplanation(q, wanted, fileOf = explanationFile) {
  const [bank, setBank] = useState(null)
  const file = wanted && fileOf(q)
  useEffect(() => {
    if (!file) return
    let live = true
    loadExplanations(file).then((data) => { if (live) setBank({ file, data }) })
    return () => { live = false }
  }, [file])
  return file && bank?.file === file ? bank.data[q.id] : null
}

// hindi: what usePyqHindi returns, on the pages that can switch to Hindi
// hard: { picks, onPick } shows the statements to judge in place of the options
export function QuestionCard({ q, paper, passages, chosen, onAnswer, big, testMode, showCurrentAffairs, hindi, hard }) {
  const [reveal, setReveal] = useState(false)
  useEffect(() => setReveal(false), [q.id])
  const done = !!chosen
  const show = testMode === 'review' || (!testMode && (reveal || done))
  const judge = Boolean(hard && hardOf(q))
  const examLabel = q.session ? `${EXAMS[q.exam]} ${q.session}` : EXAMS[q.exam]
  const name = (label) => (hindi ? hindi.nameOf(label) : label)
  const hi = Boolean(hindi?.hi)
  const inHi = hi ? hindi.hindiOf(q) : null
  const say = (english, hindiWords) => (hi ? hindiWords : english)
  const passageText = (inHi && hindi.passageOf(q.passage)) || passages?.[q.passage]
  const wantsWhy = (show || !q.answer) && testMode !== 'active'
  const english = useExplanation(q, wantsWhy)
  const hindiWhy = useExplanation(q, wantsWhy && hi, hindiExplanationFile)
  // null: the Hindi file is still loading (undefined: it has none for this question), so English does not show first
  const explanation = hi && hindiWhy === null && hindiExplanationFile(q) ? null : hindiWhy ?? english
  const why = (englishWords, hindiWords) => (hindiWhy ? hindiWords : englishWords)
  // CSAT maths and reasoning questions are worked out on a rough sheet; the written explanation stays for the rest
  const sheet = paper === 'csat' && (show || !q.answer) && testMode !== 'active' && !passageText && (!q.exam || q.exam === 'cse') && SOLVED_YEARS.includes(q.year)
  const written = explanation && testMode !== 'active' && (
    <section className="qcard__explain" aria-label={why('Explanation', 'व्याख्या')} lang={hindiWhy ? 'hi' : undefined}>
      <h4>{q.answer ? why(`Why (${q.answer})`, `(${q.answer}) क्यों सही है`) : why('Why there is no answer', 'कोई उत्तर क्यों नहीं है')}</h4>
      {explanation.map((para, i) => <p key={i}>{para}</p>)}
      {q.answer_src === 'provisional' && <p className="qcard__explain-note">{why('Based on the provisional answer key. The final key may change an answer.', 'यह अनंतिम उत्तर कुंजी पर आधारित है। अंतिम कुंजी में कोई उत्तर बदल सकता है।')}</p>}
    </section>
  )
  return (
    <article className={`qcard ${big ? 'qcard--big' : ''} ${testMode === 'active' ? 'qcard--test' : ''}`}>
      <header className="qcard__head">
        {q.num != null && (() => {
          // outside a test, the number links to the question's own page (GS 2011 onwards)
          const own = !testMode && (!q.exam || q.exam === 'cse') && questionPath(q.id)
          return own ? <Link className="qcard__num" to={own} title="Open this question on its own page">Q{q.num}</Link> : <span className="qcard__num">Q{q.num}</span>
        })()}
        <span className="tag tag--year">{q.yearLabel ?? q.year}</span>
        {q.exam && <span className={`tag tag--exam tag--exam-${q.exam === 'cse' ? 'cse' : 'other'}`}>{examLabel}</span>}
        {showCurrentAffairs && q.currentAffairs && <span className="tag">Current Affairs</span>}
        {/* during a test the subject and topic would give the answer away, so they show only afterwards */}
        {testMode !== 'active' && q.subject && <span className="tag tag--subject">{name(q.subject)}</span>}
        {testMode !== 'active' && q.parentTopic && <span className="tag tag--muted">{name(q.parentTopic)}</span>}
        {testMode !== 'active' && q.topic && <span className="tag tag--muted">{name(q.topic)}</span>}
        {paper && <BookmarkButton className="qcard__bmk" bookmarkKey={pyqBookmarkKey(q.id)} item={() => pyqBookmark(q, paper, examLabel)} />}
      </header>
      {passageText && (
        <details className="passage" open={big} lang={inHi && hindi.passageOf(q.passage) ? 'hi' : undefined}>
          <summary>{say('Passage', 'परिच्छेद')}</summary>
          <p>{passageText}</p>
        </details>
      )}
      {hi && !inHi && <p className="qcard__nohi" lang="hi">यह प्रश्न अभी केवल अंग्रेज़ी में उपलब्ध है।</p>}
      {inHi?.translated && <p className="qcard__nohi qcard__trans" lang="hi">अनुवाद: यह हिंदी पाठ हमारा अनुवाद है, UPSC के मूल हिंदी प्रश्न-पत्र का नहीं।</p>}
      {judge ? <HardJudge q={q} inHi={inHi} hi={hi} picks={hard.picks} onPick={hard.onPick} show={show} locked={show || testMode === 'review'} />
        : <QuestionStem text={inHi?.stem ?? q.stem} lang={inHi ? 'hi' : undefined} />}
      {!judge && (inHi?.table ?? q.table) && <QuestionTable table={inHi?.table ?? q.table} />}
      {(inHi?.img ?? q.img) && <img className="qcard__img" src={`/data/pyq/${inHi?.img ?? q.img}`} alt={`Figure for ${q.year} question ${q.num}`} loading="lazy"
        onError={(e) => { const own = `/data/pyq/${q.img}`; if (q.img && e.currentTarget.getAttribute('src') !== own) e.currentTarget.src = own }} />}
      {!judge && <ol className="qcard__opts" lang={inHi ? 'hi' : undefined}>
        {q.options.map((o, i) => {
          const L = LETTERS[i]
          const isAns = show && q.answer === L
          const isWrong = show && done && chosen === L && q.answer && q.answer !== L
          return (
            <li key={L}>
              <button className={`opt ${chosen === L ? 'is-chosen' : ''} ${isAns ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}`}
                disabled={testMode === 'review' || q.unscored} aria-pressed={chosen === L} onClick={() => onAnswer(q.id, L)}>
                <span className="opt__l">{L}</span><span className="opt__text">{inHi?.options[i] ?? o}</span>
                {testMode === 'active' && <span className="opt__indicator" aria-hidden="true" />}
              </button>
            </li>
          )
        })}
      </ol>}
      {testMode !== 'active' && <footer className="qcard__foot">
        {q.answer ? (
          show ? <span className="ans">{say('Answer:', 'उत्तर:')} <strong>({q.answer})</strong>{judge && ` ${inHi?.options['abcde'.indexOf(q.answer)] ?? q.options['abcde'.indexOf(q.answer)]}`}</span>
            : <button className="link" onClick={() => setReveal(true)}>{say('Show answer', 'उत्तर देखें')}</button>
        ) : <span className="ans ans--none">{q.answer_note || 'Official answer key not available yet'}</span>}
        {show && q.answer_src === 'provisional' && <span className="qcard__src">Provisional</span>}
        {show && q.answer_src === 'editorial' && <span className="qcard__src">Editorial</span>}
        {show && q.answer_src === 'archive' && <span className="qcard__src">Unofficial</span>}
      </footer>}
      {sheet ? <Suspense fallback={null}><CsatSolution q={q} hi={hi} otherwise={written} /></Suspense> : written}
    </article>
  )
}


const examLabelOf = (q) => (q.session ? `${EXAMS[q.exam]} ${q.session}` : EXAMS[q.exam])
// a wrong answer goes to the mistakes notebook in Notes; a right answer marks an earlier mistake as fixed
export function noteMistake(q, letter, paper, source, lucky = false) {
  if (!q?.answer || !letter) return
  const key = pyqBookmarkKey(q.id)
  const item = () => ({ ...pyqBookmark(q, paper, examLabelOf(q)), yours: letter, right: q.answer })
  if (letter !== q.answer) recordMistake(key, item(), source)
  else if (lucky) recordLucky(key, item(), source) // right on a 50-50 or a guess
  else markRight(key)
}

// what the Bookmarks page in Notes shows for a bookmarked question, with the link back to it
function pyqBookmark(q, paper, examLabel) {
  const text = q.stem.replace(/\s+/g, ' ').trim()
  const params = new URLSearchParams({ paper })
  if (q.exam && q.exam !== 'cse') params.set('source', q.exam)
  params.set('id', q.id)
  return {
    kind: 'pyq',
    text: text.length > 320 ? `${text.slice(0, 318)}…` : text,
    meta: [`${examLabel ?? 'UPSC CSE'} ${q.yearLabel ?? q.year}`, q.num != null ? `Q${q.num}` : '', paper === 'csat' ? 'CSAT' : 'GS Paper I', q.subject].filter(Boolean).join(' · '),
    to: ((!q.exam || q.exam === 'cse') && questionPath(q.id)) || `${PYQ_PATH}/questions?${params}`,
  }
}

const STATEMENT_LABEL = /^(\d+\.|\([ivx]+\)|[IVX]+\.)\s+(.+)$/
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

function QuestionStem({ text, lang }) {
  const blocks = []
  for (const line of text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)) {
    const statement = STATEMENT_LABEL.exec(line)
    const previous = blocks.at(-1)
    if (statement) {
      const [, label, content] = statement
      const arabic = /^\d/.test(label)
      const style = arabic ? 'decimal' : label.startsWith('(') ? 'lower-roman' : 'upper-roman'
      const number = arabic ? Number.parseInt(label, 10) : ROMAN_NUMERALS.indexOf(label.replace(/[().]/g, '').toUpperCase()) + 1
      if (previous?.style === style && number === previous.items.length + 1) {
        previous.items.push(content)
        continue
      }
      if (number === 1) {
        blocks.push({ style, items: [content], line })
        continue
      }
    }
    blocks.push({ line })
  }

  return (
    <div className="qcard__stem" lang={lang}>
      {blocks.map(({ line, style, items }, index) => (
        items?.length > 1
          ? <ol key={index} className={`qcard__statements qcard__statements--${style}`}>
              {items.map((item, number) => <li key={number}>{item}</li>)}
            </ol>
          : <p key={index}>{line}</p>
      ))}
    </div>
  )
}


export function QuestionTable({ table }) {
  return (
    <div className="qcard__table">
      <table>
        <thead>
          <tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>{row.map((cell, column) => <td key={column}>{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
