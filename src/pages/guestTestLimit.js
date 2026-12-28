import { guestDid } from '../visitor.js'

// Guests may take timed PYQ tests until they have answered GUEST_TEST_LIMIT questions in a paper
// (GS Paper I or CSAT); after that a free account is needed for more tests. Practice and browsing stay open.
// The count lives in this browser only, and each finished attempt is counted once.
export const GUEST_TEST_LIMIT = 20
const KEY = 'upscatlas.guestTests'

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && typeof saved === 'object') return { counts: saved.counts || {}, attempts: saved.attempts || [] }
  } catch { /* storage may be unavailable */ }
  return { counts: {}, attempts: [] }
}

export const guestAnswered = (paper) => read().counts[paper] || 0

// returns the paper's total after counting this attempt (unchanged if it was counted before)
export function countGuestAttempt(paper, attemptId, answered, right) {
  const state = read()
  if (!state.attempts.includes(attemptId)) {
    state.counts[paper] = (state.counts[paper] || 0) + answered
    guestDid('test', answered, right)
    state.attempts = [...state.attempts, attemptId].slice(-200)
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode */ }
  }
  return state.counts[paper] || 0
}
