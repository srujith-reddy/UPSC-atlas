import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

// Where an open list goes: under its button, or above it when there is too little screen below and more above.
// room is the height it may take there, so all of it stays on screen and a long list scrolls inside.
const TOP_BAR = 66   // the site's top bar stays over the page
function placeList(trigger) {
  const { top, bottom } = trigger.getBoundingClientRect()
  const below = window.innerHeight - bottom - 16
  const above = top - TOP_BAR - 10
  const up = below < 260 && above > below
  return { up, room: Math.max(150, Math.floor(up ? above : below)) }
}

// A dropdown for picking a topic or sub-topic: grouped, searchable, with question counts.
// groups: [{ id, label, items: [{ id, label, count }] }]; label may be empty for a single group.
export default function TopicPicker({ label, value, onChange, groups, allLabel, placeholder, disabled, searchLabel = `Search ${label.toLowerCase()}s` }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [place, setPlace] = useState({ up: false, room: 400 })
  const root = useRef(null)
  const list = useRef(null)
  const listId = useId()
  const items = groups.flatMap((group) => group.items)
  const selected = items.find((item) => item.id === value)
  const total = items.reduce((sum, item) => sum + (item.count ?? 0), 0)
  const hasCounts = items.some((item) => item.count != null)
  const searchable = items.length > 8

  const shown = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return groups
    return groups
      .map((group) => ({
        ...group,
        items: group.label.toLowerCase().includes(term) ? group.items : group.items.filter((item) => item.label.toLowerCase().includes(term)),
      }))
      .filter((group) => group.items.length)
  }, [groups, search])

  useEffect(() => {
    if (!open) return
    const close = (event) => { if (!root.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  useLayoutEffect(() => {
    if (!open) return
    const update = () => setPlace(placeList(root.current.querySelector('.tpick__trigger')))
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [open])
  useEffect(() => { if (!open) setSearch('') }, [open])
  useEffect(() => {
    if (!open) return
    // bring the chosen option into view when the list opens
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
    if (!searchable) list.current?.querySelector('[role="option"]')?.focus()
  }, [open, searchable])

  const pick = (id) => { onChange(id); setOpen(false); root.current?.querySelector('.tpick__trigger')?.focus() }
  const moveFocus = (step) => {
    const options = [...(list.current?.querySelectorAll('[role="option"]') ?? [])]
    if (!options.length) return
    const at = options.indexOf(document.activeElement)
    options[at < 0 ? (step > 0 ? 0 : options.length - 1) : Math.max(0, Math.min(options.length - 1, at + step))].focus()
  }
  const onKeyDown = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); root.current?.querySelector('.tpick__trigger')?.focus() }
    else if (event.key === 'ArrowDown') { event.preventDefault(); moveFocus(1) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); moveFocus(-1) }
  }

  return (
    <div className={`tpick${open ? ' is-open' : ''}`} ref={root} onKeyDown={onKeyDown}>
      <span className="tpick__label">{label}</span>
      <button type="button" className="tpick__trigger" disabled={disabled} aria-haspopup="listbox" aria-expanded={open}
        aria-controls={listId} onClick={() => setOpen((x) => !x)}>
        <span className={`tpick__value${selected ? '' : ' is-empty'}`}>
          {selected ? selected.label : disabled ? placeholder : allLabel}
        </span>
        {!disabled && hasCounts && <span className="tpick__n">{(selected ? selected.count : total)?.toLocaleString('en-IN')}</span>}
        <svg className="tpick__chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
      </button>
      {open && (
        <div className={`tpick__pop${place.up ? ' tpick__pop--up' : ''}`} style={{ maxHeight: place.room }}>
          {searchable && (
            <div className="tpick__search">
              <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
              <input autoFocus type="search" value={search} placeholder={searchLabel}
                aria-label={searchLabel} onChange={(event) => setSearch(event.target.value)} />
            </div>
          )}
          <div className="tpick__list" role="listbox" id={listId} aria-label={label} ref={list}>
            {!search && (
              <button type="button" role="option" aria-selected={!value} className="tpick__opt tpick__opt--all" onClick={() => pick('')}>
                <span>{allLabel}</span>
                {hasCounts && <span className="tpick__n">{total.toLocaleString('en-IN')}</span>}
              </button>
            )}
            {shown.map((group) => (
              <div key={group.id} className="tpick__group" role="group" aria-label={group.label || undefined}>
                {group.label && <div className="tpick__head">{group.label}</div>}
                {group.items.map((item) => (
                  <button key={item.id} type="button" role="option" aria-selected={item.id === value} className="tpick__opt"
                    onClick={() => pick(item.id)}>
                    <span>{item.label}</span>
                    {item.count != null && <span className="tpick__n">{item.count.toLocaleString('en-IN')}</span>}
                  </button>
                ))}
              </div>
            ))}
            {!shown.length && <p className="tpick__none">Nothing matches “{search}”.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
