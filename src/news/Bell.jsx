import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../supabase.js'
import Icon from '../icons.jsx'
import { SITE_PAGES } from '../nav.js'
import './bell.css'

// The bell in the top bar: the owner's latest announcements (supabase/announcements.sql, written on /adminassrujith).
// A dot shows that something was posted after this browser last opened the list.
const KEY = 'upscatlas.newsSeen'
const FRESH = 21 * 864e5 // someone who never opened the list is not called to old news
const seenAt = () => { try { return Number(localStorage.getItem(KEY)) || 0 } catch { return 0 } }
const dayNo = (at) => Math.floor((at + 198e5) / 864e5) // the day in India
const when = (at) => {
  const t = Date.parse(at), ago = dayNo(Date.now()) - dayNo(t)
  return ago <= 0 ? 'Today' : ago === 1 ? 'Yesterday' : ago < 7 ? `${ago} days ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
}

// The sign for each part of the site; the first match counts
const SIGNS = [
  [/^\/essentials\/maps\/india\/3d/, 'mountain', 'India map in 3D'], [/^\/essentials\/maps/, 'map'], [/^\/prelims\/open-mocks/, 'target'], [/^\/prelims\/csat/, 'pen'],
  [/^\/prelims\/(pyq|daily|practice)/, 'questions'], [/^\/prelims\/active-recall/, 'recall'], [/^\/prelims\/analysis/, 'chart'], [/^\/prelims/, 'book'],
  [/^\/mains/, 'essay'], [/^\/essentials\/(timeline|modern)/, 'timeline'], [/^\/essentials/, 'layers'], [/^\/groups/, 'users'], [/^\/support/, 'coffee'],
]
const NOTICE = /^(important|notice|alert|maintenance)\b\s*[:!-]*\s*/i
const KEEP = /^(UPSC|CSAT|CSE|GS|PYQS?|NCERT|MCQS?|3D|AI|PDF|IAS|IPS|IFS)$/

// What the owner typed, tidied for the list: a link to this site opens in the same tab, "Important:" and "New:" become the
// sign of the item, and a title typed all in capitals is set in normal letters
function tidy(n) {
  const link = (n.link || '').replace(/^https:\/\/(www\.)?upscatlas\.in(?=\/|$)/, '') || (n.link ? '/' : '')
  const path = link.startsWith('/') ? link.split(/[?#]/)[0].replace(/(.)\/$/, '$1') : ''
  const sign = SIGNS.find(([re]) => re.test(path))
  const notice = NOTICE.test(n.title)
  let title = n.title.replace(NOTICE, '').replace(/^new\s*:\s*/i, '').replace(/\s+([.!?])/g, '$1').replace(/([^.])\.$/, '$1').trim() || n.title
  if (!/[a-z]/.test(title) && /[A-Z]{4}/.test(title)) title = title.split(' ').map((w) => (KEEP.test(w) ? w : w.toLowerCase())).join(' ')
  title = title[0].toUpperCase() + title.slice(1)
  const page = sign?.[2] || SITE_PAGES.find((x) => x.to === path)?.title
  return { ...n, link, notice, title, page, icon: notice ? 'bell' : sign?.[1] || 'bell', label: notice ? 'Notice' : page || (link && !path ? 'Link' : 'Update') }
}

function Item({ n, isNew, onGo }) {
  const [all, setAll] = useState(false)
  const body = (n.body || '').replace(/\n\s*\n/g, '\n').trim()
  const long = body.length > 130 || body.split('\n').length > 3
  const go = <>{n.page && !n.notice ? `Go to ${n.page}` : 'Open'} <Icon name="arrow" size={14} /></>
  return (
    <li className={`bell__item${n.notice ? ' is-notice' : ''}`}>
      <span className="bell__sign"><Icon name={n.icon} size={19} /></span>
      <div>
        <p className="bell__meta"><b>{n.label}</b><time dateTime={n.at}>{when(n.at)}</time>{isNew && <i>New</i>}</p>
        <h3>{n.title}</h3>
        {body && <p className={`bell__body${long && !all ? ' is-short' : ''}`}>{body}</p>}
        {long && <button type="button" className="bell__more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show less' : 'Read more'}</button>}
        {n.link && (n.link.startsWith('/') ? <Link className="bell__go" to={n.link} onClick={onGo}>{go}</Link> : <a className="bell__go" href={n.link} target="_blank" rel="noopener noreferrer">{go}</a>)}
      </div>
    </li>
  )
}

export default function Bell() {
  const [list, setList] = useState(null), [failed, setFailed] = useState(false), [open, setOpen] = useState(false), [seen, setSeen] = useState(seenAt)
  const [before, setBefore] = useState(0) // what had been seen when the list was opened: later ones are marked New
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
        onClick={() => { if (!open) { load(); setBefore(Math.max(seen, Date.now() - FRESH)) } setOpen(!open) }}><Icon name="bell" size={17} />{fresh && <span className="bell__dot" />}</button>
      {open && <section className="bell__panel" aria-label="Announcements">
        <header>
          <div><h2>Announcements</h2><p>What is new on UPSCAtlas</p></div>
          <button type="button" onClick={() => { setOpen(false); button.current?.focus() }} aria-label="Close announcements"><Icon name="close" size={18} /></button>
        </header>
        {list?.length ? <ul>{list.map((n) => <Item key={n.id} n={tidy(n)} isNew={Date.parse(n.at) > before} onGo={() => setOpen(false)} />)}</ul>
          : list || failed ? <div className="bell__none"><Icon name="bell" size={24} /><p>{failed ? 'Announcements could not load. Try again in a while.' : 'Nothing new yet. New pages and notices will show here.'}</p></div>
            : <ul aria-label="Loading">{[1, 2, 3].map((i) => <li key={i} className="bell__item bell__wait"><span className="bell__sign" /><div><i /><i /></div></li>)}</ul>}
      </section>}
    </div>
  )
}
