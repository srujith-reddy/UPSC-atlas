import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { dayNo, dayWord, dueOf, pile } from '../revise/schedule.js'
import {
  BOOKMARKS_PAGE, MISTAKES_PAGE, childrenOf, createPage, deletePage, flushNotes, getNotes, liveBookmarks, liveMistakes, movePage, pagePath,
  pagePosition, removeBookmark, removeMistake, restoreMistake, restorePages, rootPages, setBookmark, updateMistake, updatePage, useNotes,
} from './store.js'
import { REASONS, countReasons, reasonNames } from '../pages/WhyWrong.jsx'
import { useNotesSyncStatus } from './sync.js'
import { useAccount } from '../AccountContext.jsx'
import Editor from './Editor.jsx'
import './notes.css'

const BASE = '/notes'
const LAST = 'upscatlas.notes.last'
const titleOf = (p) => (p?.title || '').trim() || 'Untitled'
let freshPage = null // a page just created: its title takes the focus when it opens

export default function NotesPage() {
  const { pageId } = useParams()
  const notes = useNotes()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)
  const [toast, setToast] = useState(null) // { text, undo }
  const special = pageId === BOOKMARKS_PAGE || pageId === MISTAKES_PAGE
  const page = pageId && !special ? notes.pages[pageId] : null
  const missing = pageId && !special && (!page || page.del)

  useEffect(() => {
    if (pageId && !missing) try { localStorage.setItem(LAST, pageId) } catch { /* private mode */ }
    setDrawer(false)
  }, [pageId, missing])
  useEffect(() => () => flushNotes(), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(t)
  }, [toast])

  const newPage = (parent = null) => {
    const id = createPage({ parent })
    freshPage = id
    navigate(`${BASE}/${id}`)
  }
  const removePage = (id) => {
    const before = getNotes().pages
    const gone = deletePage(id)
    const records = Object.fromEntries(gone.map((g) => [g, before[g]]).filter(([, p]) => p && !p.del))
    const parent = before[id]?.parent
    if (gone.includes(pageId)) navigate(parent && !gone.includes(parent) ? `${BASE}/${parent}` : BASE, { replace: true })
    setToast({
      text: `Deleted “${titleOf(before[id])}”${gone.length > 1 ? ` and ${gone.length - 1} page${gone.length > 2 ? 's' : ''} inside it` : ''}`,
      undo: () => { restorePages(records); navigate(`${BASE}/${id}`) },
    })
  }
  const unbookmark = (key) => {
    const record = getNotes().bookmarks[key]
    removeBookmark(key)
    setToast({ text: 'Bookmark removed', undo: () => setBookmark(key, record) })
  }

  return (
    <div className={`notes${drawer ? ' notes--drawer' : ''}`}>
      <aside className="notes__side" aria-label="Your pages">
        <Sidebar notes={notes} current={pageId} onNew={newPage} onDelete={removePage} />
      </aside>
      <button type="button" className="notes__scrim" aria-label="Close the page list" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} />
      <div className="notes__main">
        <div className="notes__bar">
          <button type="button" className="notes__pages-btn" onClick={() => setDrawer(true)} aria-expanded={drawer}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 6h16M4 12h16M4 18h10" /></svg>
            Pages
          </button>
          <Crumbs notes={notes} pageId={pageId} />
          <SyncNote />
        </div>
        {pageId === BOOKMARKS_PAGE ? <BookmarksView notes={notes} onRemove={unbookmark} />
          : pageId === MISTAKES_PAGE ? <MistakesView notes={notes} onRemove={(key) => {
            const old = removeMistake(key)
            setToast({ text: 'Removed from the notebook', undo: () => restoreMistake(key, old) })
          }} />
          : missing ? (
            <div className="notes__empty">
              <h1>This page is not here</h1>
              <p>It may have been deleted, here or on another device.</p>
              <Link className="btn" to={BASE}>Back to Notes</Link>
            </div>
          ) : page ? <PageView key={pageId} id={pageId} page={page} notes={notes} onNew={newPage} onDelete={removePage} />
            : <NotesHome notes={notes} onNew={newPage} />}
      </div>
      {toast && (
        <div className="notes__toast" role="status">
          <span>{toast.text}</span>
          {toast.undo && <button type="button" onClick={() => { toast.undo(); setToast(null) }}>Undo</button>}
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}>×</button>
        </div>
      )}
    </div>
  )
}

function SyncNote() {
  const status = useNotesSyncStatus()
  const { user } = useAccount()
  const text = !user ? 'Saved in this browser'
    : { local: 'Saved in this browser', syncing: 'Saving…', synced: 'Synced to your account', offline: 'Offline · saved in this browser', unavailable: 'Saved in this browser · account sync is not set up yet' }[status]
  return <span className={`notes__sync is-${user ? status : 'guest'}`} title={!user ? 'Sign in to keep your notes on every device' : undefined}>{text}</span>
}

function Crumbs({ notes, pageId }) {
  const path = pageId && pageId !== BOOKMARKS_PAGE && pageId !== MISTAKES_PAGE ? pagePath(pageId, notes) : []
  return (
    <nav className="notes__crumbs" aria-label="Page path">
      <Link to={BASE}>Notes</Link>
      {pageId === BOOKMARKS_PAGE && <><span aria-hidden>/</span><span>Bookmarks</span></>}
      {pageId === MISTAKES_PAGE && <><span aria-hidden>/</span><span>Mistakes</span></>}
      {path.map(([id, p], i) => (
        <span key={id} className="notes__crumb">
          <span aria-hidden>/</span>
          {i === path.length - 1 ? <span>{titleOf(p)}</span> : <Link to={`${BASE}/${id}`}>{titleOf(p)}</Link>}
        </span>
      ))}
    </nav>
  )
}

// ------------------------------------------------------------------ sidebar: the page tree

function Sidebar({ notes, current, onNew, onDelete }) {
  const bookmarks = liveBookmarks(notes).length
  const toRevise = liveMistakes(notes).filter(([, m]) => !m.done).length
  const [open, setOpen] = useState(() => {
    try { return JSON.parse(localStorage.getItem('upscatlas.notes.open')) || {} } catch { return {} }
  })
  const [drag, setDrag] = useState(null) // { id, over, where: before|inside|after }
  const [renaming, setRenaming] = useState(null)
  const [menu, setMenu] = useState(null) // { id, x, y }
  // the open page's parents are expanded
  useEffect(() => {
    if (!current || current === BOOKMARKS_PAGE) return
    const path = pagePath(current, getNotes()).slice(0, -1)
    if (path.some(([id]) => !open[id])) setOpen((o) => ({ ...o, ...Object.fromEntries(path.map(([id]) => [id, true])) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])
  useEffect(() => { try { localStorage.setItem('upscatlas.notes.open', JSON.stringify(open)) } catch { /* private mode */ } }, [open])
  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }))

  const drop = () => {
    if (!drag?.over || drag.over === drag.id) { setDrag(null); return }
    const target = getNotes().pages[drag.over]
    if (drag.where === 'inside') {
      movePage(drag.id, drag.over, childrenOf(drag.over).length)
      setOpen((o) => ({ ...o, [drag.over]: true }))
    } else {
      const { parent, siblings } = pagePosition(drag.over)
      const without = siblings.filter(([sid]) => sid !== drag.id)
      const at = without.findIndex(([sid]) => sid === drag.over)
      if (target) movePage(drag.id, parent, drag.where === 'before' ? at : at + 1)
    }
    setDrag(null)
  }

  const renderTree = (list, depth) => list.map(([id, p]) => {
    const kids = childrenOf(id, notes)
    const expanded = Boolean(open[id])
    const dropCls = drag && drag.over === id && drag.id !== id ? ` is-drop-${drag.where}` : ''
    return (
      <li key={id} role="treeitem" aria-expanded={kids.length ? expanded : undefined} aria-selected={current === id}>
        <div className={`nt-row${current === id ? ' is-current' : ''}${drag?.id === id ? ' is-dragging' : ''}${dropCls}`} style={{ '--depth': depth }}
          draggable={renaming !== id}
          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); setDrag({ id, over: null, where: null }) }}
          onDragOver={(e) => {
            if (!drag) return
            e.preventDefault()
            const r = e.currentTarget.getBoundingClientRect()
            const y = (e.clientY - r.top) / r.height
            const where = y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'inside'
            if (drag.over !== id || drag.where !== where) setDrag({ ...drag, over: id, where })
          }}
          onDrop={(e) => { e.preventDefault(); drop() }} onDragEnd={() => setDrag(null)}>
          <button type="button" className={`nt-caret${kids.length ? '' : ' is-leaf'}`} onClick={() => toggle(id)}
            aria-label={expanded ? `Collapse ${titleOf(p)}` : `Expand ${titleOf(p)}`} tabIndex={kids.length ? 0 : -1}>
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden><path d={expanded ? 'M2 4l4 4 4-4' : 'M4 2l4 4-4 4'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {renaming === id ? (
            <RenameInput value={p.title || ''} onDone={(title) => { if (title !== null) updatePage(id, { title }); setRenaming(null) }} />
          ) : (
            <Link className="nt-link" to={`${BASE}/${id}`} draggable={false} onDoubleClick={(e) => { e.preventDefault(); setRenaming(id) }}>
              <PageGlyph />
              <span className={p.title?.trim() ? '' : 'is-untitled'}>{titleOf(p)}</span>
            </Link>
          )}
          <span className="nt-actions">
            <button type="button" aria-label={`More for ${titleOf(p)}`} title="Rename, move, delete…"
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ id, x: r.right, y: r.bottom + 4 }) }}>⋯</button>
            <button type="button" aria-label={`Add a page inside ${titleOf(p)}`} title="Add a page inside"
              onClick={() => { setOpen((o) => ({ ...o, [id]: true })); onNew(id) }}>+</button>
          </span>
        </div>
        {kids.length > 0 && expanded && <ul role="group">{renderTree(kids, depth + 1)}</ul>}
      </li>
    )
  })

  const roots = rootPages(notes)
  return (
    <>
      <div className="nt-head">
        <span className="nt-head__t">Notes</span>
        <button type="button" className="nt-new" onClick={() => onNew(null)} title="New page">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M12 5v14M5 12h14" /></svg>
          New page
        </button>
      </div>
      <Link to={`${BASE}/${BOOKMARKS_PAGE}`} className={`nt-row nt-row--pinned${current === BOOKMARKS_PAGE ? ' is-current' : ''}`}>
        <span className="nt-bmk" aria-hidden>
          <svg viewBox="0 0 24 24" width="15" height="15"><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z" fill="currentColor" /></svg>
        </span>
        <span className="nt-link__t">Bookmarks</span>
        {bookmarks > 0 && <span className="nt-count">{bookmarks}</span>}
      </Link>
      <Link to={`${BASE}/${MISTAKES_PAGE}`} className={`nt-row nt-row--pinned${current === MISTAKES_PAGE ? ' is-current' : ''}`}>
        <span className="nt-bmk nt-bmk--mistake" aria-hidden>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></svg>
        </span>
        <span className="nt-link__t">Mistakes</span>
        {toRevise > 0 && <span className="nt-count">{toRevise}</span>}
      </Link>
      <p className="nt-label">Pages</p>
      {roots.length ? (
        <ul className="nt-tree" role="tree" aria-label="Pages"
          onDragOver={(e) => { if (drag && e.target === e.currentTarget) e.preventDefault() }}
          onDrop={(e) => { if (e.target === e.currentTarget && drag) { e.preventDefault(); movePage(drag.id, null, rootPages().length); setDrag(null) } }}>
          {renderTree(roots, 0)}
        </ul>
      ) : <p className="nt-none">No pages yet.</p>}
      <button type="button" className="nt-add" onClick={() => onNew(null)}>+ Add a page</button>
      {menu && (
        <PageMenu id={menu.id} at={menu} onClose={() => setMenu(null)}
          onRename={() => { setRenaming(menu.id); setMenu(null) }}
          onAddInside={() => { setOpen((o) => ({ ...o, [menu.id]: true })); setMenu(null); onNew(menu.id) }}
          onDelete={() => { setMenu(null); onDelete(menu.id) }}
          onMoved={(parent) => { if (parent) setOpen((o) => ({ ...o, [parent]: true })) }} />
      )}
    </>
  )
}

const PageGlyph = () => (
  <svg className="nt-glyph" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
    <path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" strokeLinecap="round" />
  </svg>
)

function RenameInput({ value, onDone }) {
  const [v, setV] = useState(value)
  const ref = useRef(null)
  useEffect(() => { ref.current?.focus(); ref.current?.select() }, [])
  return (
    <input ref={ref} className="nt-rename" value={v} maxLength={200} aria-label="Page name" onChange={(e) => setV(e.target.value)}
      onBlur={() => onDone(v)} onKeyDown={(e) => { if (e.key === 'Enter') onDone(v); if (e.key === 'Escape') onDone(null) }} />
  )
}

// Rename, nest and reorder without dragging (phones, keyboards), and delete
function PageMenu({ id, at, onClose, onRename, onAddInside, onDelete, onMoved }) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: at.x, top: at.y })
  useLayoutEffect(() => {
    const el = ref.current
    const w = el.offsetWidth
    const h = el.offsetHeight
    setPos({ left: Math.max(8, Math.min(at.x - w, window.innerWidth - w - 8)), top: Math.max(8, Math.min(at.y, window.innerHeight - h - 8)) })
  }, [at])
  useEffect(() => {
    const away = (e) => { if (!ref.current?.contains(e.target)) onClose() }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    ref.current?.querySelector('button')?.focus()
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [onClose])
  const { parent, index, siblings } = pagePosition(id)
  const prevSibling = siblings[index - 1]?.[0]
  const act = (fn) => () => { fn(); onClose() }
  return (
    <div ref={ref} className="nb-pop nt-menu" style={pos} role="menu" aria-label="Page options">
      <button type="button" role="menuitem" onClick={onRename}>Rename</button>
      <button type="button" role="menuitem" onClick={onAddInside}>Add a page inside</button>
      <button type="button" role="menuitem" disabled={index <= 0} onClick={act(() => movePage(id, parent, index - 1))}>Move up</button>
      <button type="button" role="menuitem" disabled={index >= siblings.length - 1} onClick={act(() => movePage(id, parent, index + 1))}>Move down</button>
      <button type="button" role="menuitem" disabled={!prevSibling} title="Put it inside the page above"
        onClick={act(() => { movePage(id, prevSibling, childrenOf(prevSibling).length); onMoved(prevSibling) })}>Move into page above</button>
      <button type="button" role="menuitem" disabled={!parent} title="Take it out of its parent page"
        onClick={act(() => { const up = pagePosition(parent); movePage(id, up.parent, up.index + 1) })}>Move out of “{parent ? titleOf(getNotes().pages[parent]) : ''}”</button>
      <button type="button" role="menuitem" className="is-danger" onClick={onDelete}>Delete</button>
    </div>
  )
}

// ------------------------------------------------------------------ a page

function PageView({ id, page, notes, onNew, onDelete }) {
  const titleRef = useRef(null)
  const kids = childrenOf(id, notes)
  // the title is set from the store when the page opens or changes elsewhere, not while it is being typed
  useLayoutEffect(() => {
    const el = titleRef.current
    if (el && document.activeElement !== el && el.textContent !== (page.title || '')) el.textContent = page.title || ''
  }, [page.title])
  useEffect(() => {
    if (freshPage !== id) return
    freshPage = null
    titleRef.current?.focus()
  }, [id])
  const onTitle = (e) => updatePage(id, { title: e.currentTarget.textContent.replace(/\n/g, ' ').slice(0, 200) }, { soon: true })
  const edited = page.u ? new Date(page.u) : null
  return (
    <article className="npage">
      <div ref={titleRef} className="nb-title" contentEditable suppressContentEditableWarning role="textbox" aria-label="Page title"
        data-placeholder="Untitled" onInput={onTitle}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); document.querySelector('.nb-editor .nb-text, .nb-editor .nb-rule')?.focus() }
          if (e.key === 'ArrowDown') { e.preventDefault(); document.querySelector('.nb-editor .nb-text')?.focus() }
        }}
        onPaste={(e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')) }} />
      <p className="npage__meta">
        {edited && <span>Edited {edited.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>}
        <button type="button" className="link" onClick={() => onNew(id)}>+ Page inside</button>
        <button type="button" className="link npage__del" onClick={() => onDelete(id)}>Delete page</button>
      </p>
      <Editor pageId={id} page={page} />
      {kids.length > 0 && (
        <section className="npage__kids" aria-label="Pages inside">
          <p className="nt-label">Pages inside</p>
          {kids.map(([kid, p]) => (
            <Link key={kid} className="npage__kid" to={`${BASE}/${kid}`}><PageGlyph /><span>{titleOf(p)}</span></Link>
          ))}
        </section>
      )}
    </article>
  )
}

function NotesHome({ notes, onNew }) {
  const roots = rootPages(notes)
  const recent = useMemo(() => Object.entries(notes.pages).filter(([, p]) => !p.del && !p.hidden).sort(([, a], [, b]) => b.u - a.u).slice(0, 8), [notes.pages])
  const bookmarks = liveBookmarks(notes)
  const last = (() => { try { return localStorage.getItem(LAST) } catch { return null } })()
  return (
    <div className="nhome">
      <h1 className="nhome__title">Notes</h1>
      <p className="nhome__lede">Your own pages for UPSC: write with headings, lists, to-dos, quotes and code, and put pages inside pages. Type “/” in a page for block types. Everything saves as you type.</p>
      <div className="nhome__actions">
        <button type="button" className="btn btn--primary" onClick={() => onNew(null)}>New page</button>
        {last && notes.pages[last] && !notes.pages[last].del && <Link className="btn" to={`${BASE}/${last}`}>Continue “{titleOf(notes.pages[last])}”</Link>}
      </div>
      <div className="nhome__grid">
        <Link className="nhome__card nhome__card--bmk" to={`${BASE}/${BOOKMARKS_PAGE}`}>
          <strong>Bookmarks</strong>
          <span>{bookmarks.length ? `${bookmarks.length} saved question${bookmarks.length === 1 ? '' : 's'} from PYQs and Active Recall` : 'Questions you bookmark in PYQs and Active Recall show up here'}</span>
        </Link>
        <Link className="nhome__card nhome__card--mistake" to={`${BASE}/${MISTAKES_PAGE}`}>
          <strong>Mistakes</strong>
          <span>{liveMistakes(notes).length ? `${liveMistakes(notes).filter(([, m]) => !m.done).length} to revise · every PYQ you got wrong and every Active Recall card you missed` : 'PYQs you get wrong and Active Recall cards you miss are collected here on their own'}</span>
        </Link>
        {recent.map(([id, p]) => (
          <Link key={id} className="nhome__card" to={`${BASE}/${id}`}>
            <strong className={p.title?.trim() ? '' : 'is-untitled'}>{titleOf(p)}</strong>
            <span>{snippet(p)}</span>
          </Link>
        ))}
      </div>
      {!roots.length && <p className="nhome__hint">No pages yet. Start with one for a subject, say “Polity”, and add a page inside it for each chapter.</p>}
    </div>
  )
}

const snippet = (p) => {
  const box = document.createElement('div')
  const parts = []
  for (const b of p.blocks || []) {
    if (b.t === 'hr' || !b.html) continue
    box.innerHTML = b.html
    parts.push(box.textContent)
    if (parts.join(' ').length > 120) break
  }
  const s = parts.join(' · ')
  return s ? (s.length > 120 ? `${s.slice(0, 118)}…` : s) : 'Empty page'
}

// ------------------------------------------------------------------ bookmarks

const GROUPS = [
  { kind: 'pyq', title: 'PYQs', empty: 'Bookmark a question in PYQ practice or a test and it appears here.', go: '/prelims/pyq', goLabel: 'Open PYQs' },
  { kind: 'recall', title: 'Active Recall', empty: 'Bookmark an Active Recall question and it appears here.', go: '/prelims/active-recall', goLabel: 'Open Active Recall' },
]

function BookmarksView({ notes, onRemove }) {
  const [q, setQ] = useState('')
  const all = liveBookmarks(notes).sort(([, a], [, b]) => (b.at || b.u) - (a.at || a.u))
  const query = q.trim().toLowerCase()
  const shown = query ? all.filter(([, b]) => `${b.text} ${b.meta}`.toLowerCase().includes(query)) : all
  return (
    <div className="nbm">
      <h1 className="nb-title nb-title--static">Bookmarks</h1>
      <p className="npage__meta"><span>Questions you bookmarked in PYQs and Active Recall. This page is always here and cannot be deleted.</span></p>
      {all.length > 4 && (
        <input className="nbm__search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your bookmarks…" aria-label="Search bookmarks" />
      )}
      {GROUPS.map((g) => {
        const items = shown.filter(([, b]) => b.kind === g.kind)
        const total = all.filter(([, b]) => b.kind === g.kind).length
        return (
          <section key={g.kind} className="nbm__group" aria-label={g.title}>
            <h2>{g.title} <span className="nt-count">{total}</span></h2>
            {!total ? <p className="nbm__empty">{g.empty} <Link className="link" to={g.go}>{g.goLabel} →</Link></p>
              : !items.length ? <p className="nbm__empty">No {g.title} bookmark matches “{q.trim()}”.</p>
                : (
                  <ul className="nbm__list">
                    {items.map(([key, b]) => (
                      <li key={key} className="nbm__item">
                        <Link className="nbm__open" to={b.to || g.go}>
                          <span className="nbm__text">{b.text}</span>
                          {b.meta && <span className="nbm__meta">{b.meta}</span>}
                        </Link>
                        <button type="button" className="bmk is-on" aria-label="Remove bookmark" title="Remove from bookmarks" onClick={() => onRemove(key)}>
                          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z" fill="currentColor" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
          </section>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ mistakes notebook

const MISTAKE_FILTERS = [['todo', 'To revise'], ['fixed', 'Got right since'], ['done', 'Learnt'], ['all', 'All']]
const ago = (t) => {
  const d = Math.floor((Date.now() - t) / 86400000)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function MistakesView({ notes, onRemove }) {
  const [filter, setFilter] = useState('todo')
  const [kind, setKind] = useState('all')
  const [reason, setReason] = useState('')
  const [q, setQ] = useState('')
  const all = liveMistakes(notes).sort(([, a], [, b]) => (b.n - a.n) || (b.at - a.at))
  const query = q.trim().toLowerCase()
  const keep = ([, m]) => (filter === 'all' || (filter === 'todo' ? !m.done : filter === 'done' ? m.done : m.fixed && !m.done))
    && (kind === 'all' || m.kind === kind) && (!reason || m.reasons?.includes(reason)) && (!query || `${m.text} ${m.meta} ${m.why || ''}`.toLowerCase().includes(query))
  const shown = all.filter(keep)
  const reasons = countReasons(all.map(([, m]) => m))
  const count = (f) => all.filter(([, m]) => (f === 'all' || (f === 'todo' ? !m.done : f === 'done' ? m.done : m.fixed && !m.done))).length
  return (
    <div className="nbm nmk">
      <h1 className="nb-title nb-title--static">Mistakes</h1>
      <p className="npage__meta"><span>Every PYQ you answer wrong and every Active Recall card you mark “Missed” lands here by itself. Write why you got it wrong, revise it, and mark it learnt. Questions you keep getting wrong come first.</span></p>
      {pile(all).due.length > 0 && <Link className="btn btn--primary nmk__revise" to="/prelims/revise">Revise today</Link>}
      <div className="nmk__bar">
        <div className="nmk__seg" role="group" aria-label="Show">
          {MISTAKE_FILTERS.map(([f, l]) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{l} <span>{count(f)}</span></button>)}
        </div>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Source">
          <option value="all">All mistakes</option><option value="pyq">PYQs only</option><option value="recall">Active Recall only</option><option value="species">Species only</option>
        </select>
        {reasons.length > 0 && (
          <select value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Why it was wrong">
            <option value="">Any reason</option>
            {reasons.map(([id, n]) => <option key={id} value={id}>{REASONS.find(([r]) => r === id)[1]} ({n})</option>)}
          </select>
        )}
        {all.length > 4 && <input className="nbm__search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your mistakes…" aria-label="Search mistakes" />}
      </div>
      {!all.length ? (
        <p className="nbm__empty">Nothing here yet. Answer PYQs in <Link className="link" to="/prelims/pyq">PYQ practice or a test</Link>, or mark cards in <Link className="link" to="/prelims/active-recall">Active Recall</Link>: the ones you get wrong collect here.</p>
      ) : !shown.length ? <p className="nbm__empty">{filter === 'todo' ? 'Nothing left to revise here. Well done.' : 'Nothing matches.'}</p> : (
        <ul className="nbm__list nmk__list">
          {shown.map(([key, m]) => <MistakeItem key={key} id={key} m={m} onRemove={onRemove} />)}
        </ul>
      )}
    </div>
  )
}

function MistakeItem({ id, m, onRemove }) {
  const [why, setWhy] = useState(m.why || '')
  useEffect(() => {
    if (why === (m.why || '')) return
    const t = setTimeout(() => updateMistake(id, { why: why.slice(0, 600) }), 500)
    return () => clearTimeout(t)
  }, [why]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <li className={`nbm__item nmk__item${m.done ? ' is-done' : ''}`}>
      <div className="nmk__body">
        <Link className="nbm__open" to={m.to || '/prelims'}>
          <span className="nbm__text">{m.text}</span>
          <span className="nbm__meta">{{ pyq: 'PYQ', species: 'Species' }[m.kind] || 'Active Recall'}{m.meta ? ` · ${m.meta}` : ''}</span>
        </Link>
        <p className="nmk__facts">
          {m.yours && m.yours !== m.right && <span className="nmk__bad">You chose ({m.yours.toLowerCase()})</span>}
          {m.right && <span className="nmk__good">Answer ({m.right.toLowerCase()})</span>}
          {m.lucky && <span>Right, but you were not sure</span>}
          {m.n > 0 && <span className={m.n > 1 ? 'nmk__bad' : ''}>Wrong {m.n > 1 ? `${m.n} times` : 'once'}, last {ago(m.at)}</span>}
          {reasonNames(m).map((name) => <span key={name} className="nmk__reason">{name}</span>)}
          {m.fixed && <span className="nmk__good">Got it right {ago(m.fixed)}</span>}
          {!m.done && <span>{dueOf(m) <= dayNo() ? 'To revise now' : `Comes back ${dayWord(dueOf(m))}`}</span>}
        </p>
        <textarea className="nmk__why" rows={1} value={why} onChange={(e) => setWhy(e.target.value)} maxLength={600}
          placeholder="Why did I get it wrong? (confused with…, misread “only”, did not know…)" aria-label="Why I got it wrong" />
      </div>
      <div className="nmk__acts">
        <button type="button" className={`pl-btn nmk__learnt${m.done ? ' is-on' : ''}`} aria-pressed={!!m.done} onClick={() => updateMistake(id, m.done ? { done: undefined, step: 0, due: dayNo() + 1 } : { done: Date.now() })}>
          {m.done ? 'Learnt ✓' : 'Mark learnt'}
        </button>
        <button type="button" className="pl-del" aria-label="Remove from the notebook" title="Remove from the notebook" onClick={() => onRemove(id)}>×</button>
      </div>
    </li>
  )
}
