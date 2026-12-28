import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../supabase.js'
import Icon from '../icons.jsx'
import './bell.css'

// The bell in the top bar: the owner's latest announcements (supabase/announcements.sql, written on /adminassrujith).
// A dot shows that something was posted after this browser last opened the list.
const KEY = 'upscatlas.newsSeen'
const FRESH = 21 * 864e5 // someone who never opened the list is not called to old news
const seenAt = () => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 0 } }
const day = (at) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })

export default function Bell() {
  const [list, setList] = useState(null), [failed, setFailed] = useState(false), [open, setOpen] = useState(false), [seen, setSeen] = useState(seenAt)
  const box = useRef(null), button = useRef(null)
  const { pathname } = useLocation()
  const load = useCallback(() => {
    if (!supabase) { setFailed(true); return }
    supabase.rpc('announcements_list').then(({ data, error }) => { setFailed(!!error); if (!error) setList(data || []) }, () => setFailed(true))
  }, [])
  useEffect(() => { const t = setTimeout(load, 1500); return () => clearTimeout(t) }, [load])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    document.addEventListener('pointerdown', away); window.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('keydown', key) }
  }, [open])
  const newest = list?.length ? Date.parse(list[0].at) : 0
  const fresh = !open && newest > seen && Date.now() - newest < FRESH
  useEffect(() => {
    if (!open || newest <= seen) return
    setSeen(newest)
    try { localStorage.setItem(KEY, String(newest)) } catch { /* private mode */ }
  }, [open, newest, seen])

  return (
    <div className="bell" ref={box}>
      <button ref={button} type="button" className="theme-switch" aria-expanded={open} aria-label={fresh ? 'Announcements, something new' : 'Announcements'} title="Announcements"
        onClick={() => { if (!open) load(); setOpen(!open) }}><Icon name="bell" size={17} />{fresh && <span className="bell__dot" />}</button>
      {open && <section className="bell__panel" aria-label="Announcements">
        <h2>Announcements</h2>
        {list?.length ? <ul>{list.map((n) => <li key={n.id}>
          <small>{day(n.at)}</small>
          <h3>{n.title}</h3>
          {n.body && <p>{n.body}</p>}
          {n.link && (n.link.startsWith('/') ? <Link to={n.link} onClick={() => setOpen(false)}>Open</Link> : <a href={n.link} target="_blank" rel="noopener noreferrer">Open</a>)}
        </li>)}</ul> : <p className="bell__none">{failed ? 'Announcements could not load. Try again later.' : list ? 'No announcements yet.' : 'Loading…'}</p>}
      </section>}
    </div>
  )
}
