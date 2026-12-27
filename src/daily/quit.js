// For a set left halfway (kept apart from roast.js: the home page shows these too). n = questions done, left = still open.
const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const Up = (n) => W[n][0].toUpperCase() + W[n].slice(1)
const HALFWAY = [
  (n) => `You walked out after ${W[n]}. Even the Opposition comes back for the vote. 🚶`,
  (n, left) => `House adjourned with ${W[left]} pending. Kindly resume the session. 🔔`,
  (n) => `${Up(n)} done, then you vanished. Is this a test or your timetable? 🗓️`,
  () => 'A stay order on a ten-question test. Which court gave you that? ⚖️',
  (n, left) => `Pendency report: ${W[left]} ${left === 1 ? 'case' : 'cases'} waiting, judge on tea break. ☕`,
  () => 'You left in the middle. So that is how the syllabus feels. 📚',
  (n) => `You retired hurt after ${W[n]}. Nobody had even bowled a bouncer. 🏏`,
  (n, left) => `The other ${W[left]} did not lapse when you left. This is the Rajya Sabha. 🏛️`,
  () => 'Quit India was a movement. Quit Daily 10 is not. ✊',
  (n, left) => `${Up(n)} down, ${W[left]} to go. A half-built flyover, ready for inauguration. 🚧`,
  () => 'You closed the tab. The questions stayed. They know what you did. 👀',
  () => 'Prelims gives you two hours for a hundred questions. You needed a holiday in ten. 🏖️',
  (n) => `You surrendered at question ${n + 1}. Even Lord Cornwallis lasted longer. 🏳️`,
  () => 'One tough question and you filed for political asylum. 🛂',
  (n, left) => `Welcome back. The remaining ${W[left]} had already formed a caretaker government. 🪑`,
]
const ABANDONED = [
  (n) => `Last time you left after ${W[n]}. That set is now a protected monument. 🏺`,
  (n) => `Your last set lapsed at ${W[n]} of ten. Dissolution of the House. 🏛️`,
  () => 'You never finished the last set. It still sets a plate for you at dinner. 🍽️',
  () => 'The last set was declared a stalled project. Let us see today’s deadline. 🏗️',
  () => 'You ghosted the last set. It has moved on. Today’s one is still innocent. 👻',
  (n) => `Last time: ${W[n]} answered, the rest left to the next generation. That is not sustainable development. 🌱`,
  () => 'The last set filed a missing person report. You look well. 🔦',
]
const at = (list, k) => list[((k % list.length) + list.length) % list.length]

// day: the set's number, so the line changes daily, and also with how far they got
export const quitLine = (n, day) => at(HALFWAY, day + n)(n, 10 - n)
export const abandonedLine = (n, day) => at(ABANDONED, day)(n)
