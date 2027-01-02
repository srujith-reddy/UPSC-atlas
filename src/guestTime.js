import { useSyncExternalStore } from 'react'
import { SECTIONS } from './visitor.js'

// How long a guest may look around. Only time with the tab in view counts, added up across pages and visits:
//  - after 5 minutes: a pop-up asks them to sign in; it can be closed, and comes once
//  - after 30 minutes: the section they are in stays open for this visit; every other one asks for a free account first
//  - never over or in place of a timed test (it has its own limit, pages/guestTestLimit.js)
const MIN = 60_000
export const ASK_MS = 5 * MIN
export const WALL_MS = 30 * MIN
const TIME = 'upscatlas.guestTime', ASKED = 'upscatlas.guestAsked', STAY = 'upscatlas.guestSection'
// always open: the way in, their own notes, and study groups (which ask for an account themselves)
const OPEN = ['home', 'menus', 'account', 'about', 'privacy', 'support', 'notes', 'groups']
export const isTest = (path) => path.startsWith('/prelims/pyq/test') || path.startsWith('/prelims/csat/check')

// private mode can refuse storage: the values then last until the page is closed
const spare = {}
const read = (k, box = 'localStorage') => { try { return window[box].getItem(k) ?? spare[k] ?? null } catch { return spare[k] ?? null } }
const write = (k, v, box = 'localStorage') => { spare[k] = String(v); try { window[box].setItem(k, v) } catch { /* kept in spare */ } }

const sectionOf = (path) => SECTIONS.find(([re]) => re.test(path))?.[1]
const time = () => Number(read(TIME)) || 0
export const guestMs = time
let over = time() >= WALL_MS
const listeners = new Set()

/** Adds a guest's visible time on this page; true when it is time for the pop-up. */
export function spendGuest(ms, path) {
  const now = time() + ms
  write(TIME, now)
  if (!over && now >= WALL_MS) {
    over = true
    write(STAY, sectionOf(path) || '', 'sessionStorage')
    listeners.forEach((fn) => fn())
  }
  return now >= ASK_MS && !over && !read(ASKED)
}
export const askedGuest = () => write(ASKED, 1)

const isOver = () => over
/** True when a guest needs an account before this page. */
export function useWalled(path) {
  const late = useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, isOver)
  const section = sectionOf(path)
  return late && !!section && !OPEN.includes(section) && !isTest(path) && section !== read(STAY, 'sessionStorage')
}
