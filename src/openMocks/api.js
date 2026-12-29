import { supabase } from '../supabase.js'

// Open mocks (supabase/open-mocks.sql). The database checks every field again; its short codes are put into words here.
const MESSAGES = {
  NOT_SIGNED_IN: 'Sign in to add a mock.',
  BAD_INSTITUTE: 'Write only the name of the institute, without links or phone numbers.',
  BAD_DATES: 'Choose at most 12 dates.',
  BAD_DATE: 'Choose a date from today up to a year from now.',
  NO_PAPER: 'Choose GS, CSAT or both.',
  BAD_MODE: 'Choose online, offline or both.',
  BAD_TIME: 'Each paper needs a start and an end, and the end must come later.',
  NEED_TIME: 'An offline mock needs the timings of each paper.',
  BAD_PLACES: 'Add at least one city, by name only. The most is 40.',
  BAD_PRICE: 'Write the price in rupees, from 1 to 50000.',
  BAD_LINK: 'The link must start with https://',
  BAD_INFO: 'Additional information cannot hold links or phone numbers. The most is 600 letters.',
  ALREADY_THERE: 'This institute’s mock on that date is already added. If you chose several dates, remove the one that is on the page.',
  DAY_LIMIT: 'You can send 5 mocks a day. Try again tomorrow.',
}

export async function call(name, args) {
  if (!supabase) throw new Error('This page is not available right now.')
  const { data, error } = await supabase.rpc(name, args)
  if (!error) return data
  const code = Object.keys(MESSAGES).find((k) => (error.message || '').includes(k))
  throw new Error(code ? MESSAGES[code] : error.code === 'PGRST202' ? 'This page is being set up. Please try again a little later.' : 'That did not work. Check your connection and try again.')
}

export const clock = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }
export const hours = (a, b) => (a ? `${clock(a)} to ${clock(b)}` : 'No fixed time')
export const MOST_DATES = 12
/** The dates still to come, the next one first. A database without the column for several dates sends only `date`. */
export const datesOf = (m) => (m.dates?.length ? m.dates : [m.date])
/** 0 is free; mocks sent before the form asked have no price */
export const priceOf = (m) => (m.price == null ? '' : m.price === 0 ? 'Free' : `₹${m.price.toLocaleString('en-IN')}`)
export const MODES = { online: 'Online', offline: 'Offline', both: 'Online and offline' }
