// Daily 10's calendar, kept apart from pick.js so that the home page does not load the question code
const FIRST_DAY = Date.UTC(2026, 11, 27) / 864e5   // set number 1
export const SIZE = 10

// the date in India as 2026-12-28; a new set starts at midnight there, wherever the reader is
export const today = (now = Date.now()) => new Date(now + 5.5 * 36e5).toISOString().slice(0, 10)
export const dayNumber = (date) => Date.parse(date) / 864e5 - FIRST_DAY + 1
export const msToNext = (now = Date.now()) => 864e5 - ((now + 5.5 * 36e5) % 864e5)
