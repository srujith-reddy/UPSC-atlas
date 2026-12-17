// The optional subjects UPSC allows in CSE Mains: 25 subjects and the literature of 23 languages
// (from the official syllabus in src/data/cse-syllabus.json).
import syllabus from './data/cse-syllabus.json'

export const OPTIONAL_SUBJECTS = syllabus.optionalSubjects.map((s) => s.title)
export const OPTIONAL_LITERATURES = syllabus.optionalLiterature.map((s) => `${s.title} Literature`)
const ALL = new Set([...OPTIONAL_SUBJECTS, ...OPTIONAL_LITERATURES])
export const isOptionalSubject = (s) => ALL.has(s)
