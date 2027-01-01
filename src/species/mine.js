import { useMemo } from 'react'
import { getNotes, putHidden, useNotes } from '../notes/store.js'
import { supabase } from '../supabase.js'

// Species people add themselves. Each is a hidden record among the notes pages, so it is kept in this browser, and in the
// account once signed in: id 'sp' + random: { sp: 1, name, text, photo, sent, u }. photo: a picture of at most 10 KB, as text.
// "For everyone" sends a copy to the owner (supabase/species.sql); `sent` is its id there.
export const NAME_MAX = 80
export const TEXT_MAX = 1500
export const MOST = 50 // with 10 KB photos this stays well within what a browser keeps

const own = (pages) => Object.entries(pages).filter(([, r]) => r.sp && !r.del)
export function useMySpecies() {
  const { pages } = useNotes()
  return useMemo(() => own(pages).map(([id, r]) => ({ id, name: r.name, text: r.text || '', photo: r.photo || '', sent: r.sent || '' })).sort((a, b) => a.name.localeCompare(b.name)), [pages])
}
export function saveSpecies(id, { name, text, photo, sent }) {
  if (!id && own(getNotes().pages).length >= MOST) throw new Error(`You can keep ${MOST} species of your own. Delete one to add another.`)
  const key = id || `sp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  putHidden(key, { sp: 1, name: name.trim().slice(0, NAME_MAX), text: text.trim().slice(0, TEXT_MAX), ...(photo ? { photo } : {}), ...(sent ? { sent } : {}) })
  return key
}
export const removeSpecies = (id) => putHidden(id, null)

// ------------------------------------------------------------------ a photo made small, in the browser

export const PHOTO_BYTES = 10 * 1024
const blobAs = (canvas, type, q) => new Promise((done) => { canvas.toBlob(done, type, q) })
const asText = (blob) => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(blob) })

async function open(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } catch { throw new Error('This file could not be opened as a photo. Try a JPG or PNG.') } finally { URL.revokeObjectURL(url) }
}
export async function shrink(file) {
  const img = await open(file)
  for (const side of [400, 340, 280, 220, 160]) {
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k)); canvas.height = Math.max(1, Math.round(img.naturalHeight * k))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) // behind see-through pictures
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    for (const q of [0.8, 0.65, 0.5, 0.4]) {
      let blob = await blobAs(canvas, 'image/webp', q)
      if (blob?.type !== 'image/webp') blob = await blobAs(canvas, 'image/jpeg', q) // browsers that cannot write webp
      if (blob && blob.size <= PHOTO_BYTES) return asText(blob)
    }
  }
  throw new Error('This photo could not be made small enough. Try another one.')
}

// ------------------------------------------------------------------ for everyone

const MESSAGES = {
  NOT_SIGNED_IN: 'Sign in to add it for everyone.',
  BAD_NAME: 'Write only the name of the species, without links or phone numbers.',
  BAD_TEXT: 'The description needs 10 to 1500 letters, without links, phone numbers or the signs < and >.',
  BAD_PHOTO: 'The photo could not be sent. Choose it again.',
  ALREADY_THERE: 'This species has already been added for everyone.',
  DAY_LIMIT: 'You can send 5 species a day. Try again tomorrow.',
}
export async function call(name, args) {
  if (!supabase) throw new Error('This is not available right now.')
  const { data, error } = await supabase.rpc(name, args)
  if (!error) return data
  const code = Object.keys(MESSAGES).find((k) => (error.message || '').includes(k))
  throw new Error(code ? MESSAGES[code] : error.code === 'PGRST202' ? 'Adding for everyone is being set up. Please try again a little later.' : 'Check your connection and try again.')
}
