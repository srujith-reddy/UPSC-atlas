import { LAWS } from './laws.js'
import { PEOPLE } from './people.js'
import { COURTS } from './courts.js'

export const GROUPS = [['laws', 'Laws and money'], ['people', 'Elections and governments'], ['courts', 'Courts and watchdogs'], ['states', 'Crisis, Centre and States']]
export const PROCESSES = [...LAWS, ...PEOPLE, ...COURTS]

export const ACTORS = {
  ls: 'Lok Sabha', rs: 'Rajya Sabha', both: 'Both Houses', pres: 'President', gov: 'Governor', cab: 'Government', spk: 'Speaker or Chairman',
  sc: 'Judges', ec: 'Independent body', mp: 'Members', st: 'State', desk: 'Official step', people: 'People',
}

// the majorities: [name, rule in words, does it pass?, how many “yes” votes are needed]. v = { total, now, yes, no }; “now” is the members at that time, leaving out empty seats
const half = (n) => Math.floor(n / 2) + 1
const twoThirds = (n) => Math.ceil((2 * n) / 3)
export const MAJORITY = {
  simple: ['Simple majority', 'More than half of those present and voting', (v) => half(v.yes + v.no)],
  effective: ['Effective majority', 'More than half of all the members at that time, so empty seats are left out', (v) => half(v.now)],
  special: ['Special majority', 'Two-thirds of those present and voting, and also more than half of the total members', (v) => Math.max(twoThirds(v.yes + v.no), half(v.total))],
  total: ['Two-thirds of the total', 'Two-thirds of the total members of the House, present or not', (v) => twoThirds(v.total)],
}
export const USED_FOR = {
  simple: 'Ordinary Bills, Money Bills, no-confidence, a new State, President’s Rule, ending a National Emergency',
  effective: 'Removing the Speaker, the Deputy Speaker and the Deputy Chairman; in Rajya Sabha, removing the Vice-President',
  special: 'Amending the Constitution, removing a judge or the Chief Election Commissioner, approving a National Emergency',
  total: 'Only one use: impeaching the President',
}
// real votes: [name, seats, yes, no, which rule applied, what happened]
export const VOTES = [
  ['131st Amendment Bill, April 2026', 543, 298, 230, 'special', 'It failed. It had more “yes” than “no”, but not two-thirds of the 528 who voted.'],
  ['132nd Amendment Bill, December 2026', 543, 363, 166, 'special', 'It passed Lok Sabha, and became the 107th Amendment.'],
  ['Vajpayee’s confidence vote, 1999', 543, 269, 270, 'simple', 'It failed by one vote, and the government fell.'],
  ['Removing Justice Ramaswami, 1993', 545, 196, 0, 'special', 'It failed. No one said “no”, but 196 is less than half of the total members.'],
]

// who can be removed, and how: [office, who starts it, ground, majority, final step, has it happened?]
export const REMOVALS = [
  ['President', 'Either House, 1/4 sign', 'Violation of the Constitution', 'Two-thirds of the total, in each House', 'Goes at once', 'Never', '61'],
  ['Vice-President', 'Rajya Sabha only', 'None given', 'Effective in Rajya Sabha, simple in Lok Sabha', 'Goes at once', 'Never', '67'],
  ['Speaker', 'Lok Sabha', 'None given', 'Effective, in Lok Sabha', 'Goes at once', 'Never. Last tried in 2026', '94'],
  ['Deputy Chairman, Rajya Sabha', 'Rajya Sabha', 'None given', 'Effective, in Rajya Sabha', 'Goes at once', 'Never', '90'],
  ['Prime Minister and ministers', 'Lok Sabha', 'None needed', 'Simple, in Lok Sabha', 'They must resign', 'Governments fell in 1990, 1997 and 1999', '75'],
  ['Judge, Supreme Court or High Court', '100 in Lok Sabha or 50 in Rajya Sabha', 'Proved misbehaviour or incapacity', 'Special, in each House', 'President’s order', 'Never', '124, 217'],
  ['Chief Election Commissioner', 'Same as a judge', 'Same as a judge', 'Special, in each House', 'President’s order', 'Never', '324'],
  ['Other Election Commissioners', 'Chief Election Commissioner', 'None given', 'No vote', 'President’s order', 'Never', '324'],
  ['CAG', 'Same as a judge', 'Same as a judge', 'Special, in each House', 'President’s order', 'Never', '148'],
  ['UPSC chairman or member', 'President', 'Misbehaviour, or insolvent, other paid job, or unfit', 'No vote', 'President’s order. For misbehaviour, after a Supreme Court inquiry', 'Rare', '317'],
  ['Governor', 'President', 'None given', 'No vote', 'President’s order', 'Often', '156'],
  ['Attorney General', 'President', 'None given', 'No vote', 'President’s order', 'Usually resigns when the government changes', '76'],
]
