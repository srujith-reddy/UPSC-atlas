import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { blockId, updatePage } from './store.js'
import { cleanHtml, escapeText, safeHref, textOf } from './html.js'

// A block editor in the manner of Notion: the page is a list of blocks (text, headings, lists, to-dos, quotes,
// dividers, code), each its own editable element. "/" opens a menu of block types, markdown shortcuts at the start
// of a line ("# ", "- ", "1. ", "[] ", "> ", "```", "---") change the block's type, and selected text gets a small bar
// for bold, italic, underline, strike, code and links. Edits are saved to the notes store a moment after typing stops.

export const BLOCK_TYPES = [
  { t: 'p', label: 'Text', hint: 'Plain text', keys: 'text paragraph plain', icon: 'Aa' },
  { t: 'h1', label: 'Heading 1', hint: '#', keys: 'heading title h1 big', icon: 'H1' },
  { t: 'h2', label: 'Heading 2', hint: '##', keys: 'heading subtitle h2 medium', icon: 'H2' },
  { t: 'h3', label: 'Heading 3', hint: '###', keys: 'heading h3 small', icon: 'H3' },
  { t: 'ul', label: 'Bulleted list', hint: '-', keys: 'bullet list unordered ul', icon: '•' },
  { t: 'ol', label: 'Numbered list', hint: '1.', keys: 'numbered list ordered ol', icon: '1.' },
  { t: 'todo', label: 'To-do list', hint: '[]', keys: 'todo to-do check checkbox task', icon: '☐' },
  { t: 'quote', label: 'Quote', hint: '>', keys: 'quote blockquote callout', icon: '❝' },
  { t: 'hr', label: 'Divider', hint: '---', keys: 'divider line separator hr rule', icon: '—' },
  { t: 'code', label: 'Code', hint: '```', keys: 'code snippet pre monospace', icon: '</>' },
]
const LISTS = new Set(['ul', 'ol', 'todo'])
const PLACEHOLDER = { p: "Type '/' for commands", h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3', ul: 'List', ol: 'List', todo: 'To-do', quote: 'Quote', code: 'Code' }
const MD_PREFIX = [
  [/^#$/, 'h1'], [/^##$/, 'h2'], [/^###$/, 'h3'], [/^[-*+]$/, 'ul'], [/^\d+[.)]$/, 'ol'],
  [/^\[ ?\]$/, 'todo'], [/^\[x\]$/i, 'todo', true], [/^>$/, 'quote'], [/^```$/, 'code'],
]
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

// ------------------------------------------------------------------ caret helpers

const sel = () => window.getSelection()
function caretOffset(el) {
  const s = sel()
  if (!s.rangeCount) return 0
  const r = s.getRangeAt(0)
  if (!el.contains(r.startContainer)) return 0
  const pre = document.createRange()
  pre.selectNodeContents(el)
  pre.setEnd(r.startContainer, r.startOffset)
  return pre.toString().length
}
function placeCaret(el, offset) {
  if (!el) return
  el.focus({ preventScroll: false })
  if (!el.isContentEditable) return
  const s = sel()
  const r = document.createRange()
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let left = offset === 'end' ? Infinity : offset
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (left <= node.length) { r.setStart(node, left); r.collapse(true); s.removeAllRanges(); s.addRange(r); return }
    left -= node.length
  }
  r.selectNodeContents(el)
  r.collapse(left === 0 || offset === 0)
  s.removeAllRanges(); s.addRange(r)
}
const collapsedIn = (el) => { const s = sel(); return s.rangeCount > 0 && s.isCollapsed && el.contains(s.anchorNode) }
function caretRect() {
  const s = sel()
  if (!s.rangeCount) return null
  const r = s.getRangeAt(0).cloneRange()
  const rects = r.getClientRects()
  if (rects.length) return rects[0]
  const node = s.anchorNode?.nodeType === 1 ? s.anchorNode : s.anchorNode?.parentElement
  return node?.getBoundingClientRect() || null
}
function onFirstLine(el) {
  const c = caretRect()
  if (!c || !el.textContent) return true
  const lh = parseFloat(getComputedStyle(el).lineHeight) || 24
  return c.top - el.getBoundingClientRect().top < lh * 0.8
}
function onLastLine(el) {
  const c = caretRect()
  if (!c || !el.textContent) return true
  const lh = parseFloat(getComputedStyle(el).lineHeight) || 24
  return el.getBoundingClientRect().bottom - c.bottom < lh * 0.8
}
// splits the block at the caret: what is after the caret is cut out and returned as HTML
function cutAfterCaret(el) {
  const r = sel().getRangeAt(0)
  r.deleteContents()
  const tail = document.createRange()
  tail.setStart(r.endContainer, r.endOffset)
  tail.setEnd(el, el.childNodes.length)
  const box = document.createElement('div')
  box.appendChild(tail.extractContents())
  return cleanHtml(box.innerHTML)
}
// removes the first n characters of the block's text (a markdown prefix just typed)
function dropLeading(el, n) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node && n > 0; node = walker.nextNode()) {
    const take = Math.min(n, node.length)
    node.deleteData(0, take)
    n -= take
  }
}

// one pasted or typed markdown line → a block
function inlineMd(text) {
  return escapeText(text)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => { const h = safeHref(href); return h ? `<a href="${h}">${label}</a>` : label })
}
function blockFromLine(line) {
  const indent = Math.min(3, Math.floor((/^\s*/.exec(line)[0].replace(/\t/g, '  ').length) / 2))
  const s = line.trim()
  let m
  if (/^(-{3,}|\*{3,}|_{3,})$/.test(s)) return { id: blockId(), t: 'hr', html: '' }
  if ((m = /^(#{1,3})\s+(.*)$/.exec(s))) return { id: blockId(), t: `h${m[1].length}`, html: inlineMd(m[2]) }
  if ((m = /^[-*+]\s+\[( |x|X)?\]\s*(.*)$/.exec(s)) || (m = /^\[( |x|X)?\]\s+(.*)$/.exec(s))) {
    return { id: blockId(), t: 'todo', html: inlineMd(m[2]), checked: /x/i.test(m[1] || ''), indent }
  }
  if ((m = /^[-*+•]\s+(.*)$/.exec(s))) return { id: blockId(), t: 'ul', html: inlineMd(m[1]), indent }
  if ((m = /^\d+[.)]\s+(.*)$/.exec(s))) return { id: blockId(), t: 'ol', html: inlineMd(m[1]), indent }
  if ((m = /^>\s?(.*)$/.exec(s))) return { id: blockId(), t: 'quote', html: inlineMd(m[1]) }
  return { id: blockId(), t: 'p', html: inlineMd(s) }
}

const strip = (b) => {
  const out = { id: b.id, t: b.t, html: b.t === 'hr' ? '' : cleanHtml(b.html) }
  if (b.t === 'todo' && b.checked) out.checked = true
  if (LISTS.has(b.t) && b.indent) out.indent = b.indent
  return out
}
const withRev = (blocks) => (blocks?.length ? blocks : [{ id: blockId(), t: 'p', html: '' }]).map((b) => ({ ...b, rev: 0 }))

// ------------------------------------------------------------------ editor

export default function Editor({ pageId, page }) {
  const [blocks, setBlocks] = useState(() => withRev(page.blocks))
  const blocksRef = useRef(blocks)
  const els = useRef(new Map())
  const focusReq = useRef(null)
  const saveTimer = useRef(null)
  const dirty = useRef(false)
  const savedBlocks = useRef(page.blocks)
  const [menu, setMenu] = useState(null) // slash menu: { id, query, index, x, y }
  const menuRef = useRef(null)
  menuRef.current = menu
  const [blockMenu, setBlockMenu] = useState(null) // { id, x, y }
  const [drag, setDrag] = useState(null) // { id, over, where }
  const [focusedId, setFocusedId] = useState(null)
  const rootRef = useRef(null)

  const save = useCallback(() => {
    clearTimeout(saveTimer.current)
    saveTimer.current = null
    if (!dirty.current) return
    dirty.current = false
    savedBlocks.current = blocksRef.current.map(strip)
    updatePage(pageId, { blocks: savedBlocks.current }, { soon: true })
  }, [pageId])
  useEffect(() => () => save(), [save])

  // another tab or device changed this page while it is open, and nothing here is waiting to be saved
  useEffect(() => {
    if (page.blocks === savedBlocks.current || dirty.current) return
    savedBlocks.current = page.blocks
    const next = withRev(page.blocks).map((b) => ({ ...b, rev: Date.now() }))
    blocksRef.current = next
    setBlocks(next)
  }, [page.blocks])

  const mutate = useCallback((fn, focus) => {
    const next = fn(blocksRef.current)
    if (next === blocksRef.current) return
    blocksRef.current = next.length ? next : [{ id: blockId(), t: 'p', html: '', rev: 1 }]
    if (focus) focusReq.current = focus
    setBlocks(blocksRef.current)
    dirty.current = true
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(save, 500)
  }, [save])

  useLayoutEffect(() => {
    const req = focusReq.current
    if (!req) return
    focusReq.current = null
    placeCaret(els.current.get(req.id), req.at ?? 'end')
  })

  // ---- block operations (each reads the latest blocks)
  const indexOf = (id) => blocksRef.current.findIndex((b) => b.id === id)
  const readHtml = (id) => { const el = els.current.get(id); return el ? el.innerHTML : blocksRef.current[indexOf(id)]?.html || '' }
  const patch = (id, change, focus) => mutate((bs) => bs.map((b) => (b.id === id ? { ...b, ...change } : b)), focus)
  const insertAfter = (id, newBlocks, focus) => mutate((bs) => {
    const i = bs.findIndex((b) => b.id === id)
    return [...bs.slice(0, i + 1), ...newBlocks, ...bs.slice(i + 1)]
  }, focus)
  const remove = (id, focus) => mutate((bs) => bs.filter((b) => b.id !== id), focus)
  const move = (id, dir) => mutate((bs) => {
    const i = bs.findIndex((b) => b.id === id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= bs.length) return bs
    const out = [...bs]
    ;[out[i], out[j]] = [out[j], out[i]]
    return out
  }, { id, at: 'end' })
  const moveTo = (id, targetId, where) => mutate((bs) => {
    if (id === targetId) return bs
    const b = bs.find((x) => x.id === id)
    const rest = bs.filter((x) => x.id !== id)
    const j = rest.findIndex((x) => x.id === targetId) + (where === 'after' ? 1 : 0)
    return [...rest.slice(0, j), b, ...rest.slice(j)]
  })
  const setType = (id, t, extra = {}) => {
    const html = readHtml(id)
    if (t === 'hr') {
      const after = blocksRef.current[indexOf(id) + 1]
      const reuse = after && after.t === 'p' && !textOf(cleanHtml(readHtml(after.id))).trim()
      const p = reuse ? after : { id: blockId(), t: 'p', html: '', rev: 1 }
      const hasText = textOf(cleanHtml(html)).trim()
      mutate((bs) => {
        const i = bs.findIndex((b) => b.id === id)
        const cur = { ...bs[i], html }
        const head = hasText ? [cur, { id: blockId(), t: 'hr', html: '', rev: 1 }] : [{ ...cur, t: 'hr', html: '' }]
        return [...bs.slice(0, i), ...head, ...(reuse ? [] : [p]), ...bs.slice(i + 1)]
      }, { id: p.id, at: 0 })
      return
    }
    const cur = blocksRef.current[indexOf(id)]
    const nextHtml = t === 'code' ? escapeText(textOf(cleanHtml(html))).replace(/\n/g, '<br>') : html
    patch(id, { t, html: nextHtml, rev: (cur.rev || 0) + 1, ...extra }, { id, at: 'end' })
  }
  const duplicate = (id) => {
    const b = blocksRef.current[indexOf(id)]
    insertAfter(id, [{ ...b, id: blockId(), html: readHtml(id), rev: 1 }])
  }

  // ---- slash menu
  const matches = useMemo(() => {
    if (!menu) return []
    const q = menu.query.trim().toLowerCase()
    return BLOCK_TYPES.filter((c) => !q || c.label.toLowerCase().includes(q) || c.keys.includes(q))
  }, [menu])
  const runCommand = (cmd) => {
    const m = menuRef.current
    setMenu(null)
    if (!m) return
    const el = els.current.get(m.id)
    // take the "/query" just typed out of the block
    const s = sel()
    if (el && s.rangeCount && el.contains(s.anchorNode) && s.anchorNode.nodeType === 3) {
      const node = s.anchorNode
      const end = s.anchorOffset
      const start = node.nodeValue.lastIndexOf('/', end - 1)
      if (start >= 0) node.deleteData(start, end - start)
    }
    const html = el ? el.innerHTML : ''
    const cur = blocksRef.current[indexOf(m.id)]
    if (!cur) return
    if (!textOf(cleanHtml(html)).trim() || cmd.t === 'hr') {
      patch(m.id, { html })
      setType(m.id, cmd.t, cmd.t === 'todo' ? { checked: false } : {})
    } else {
      const b = { id: blockId(), t: cmd.t, html: '', rev: 1 }
      mutate((bs) => {
        const i = bs.findIndex((x) => x.id === m.id)
        return [...bs.slice(0, i), { ...bs[i], html }, b, ...bs.slice(i + 1)]
      }, { id: b.id, at: 0 })
    }
  }
  const updateSlash = (id, el) => {
    const s = sel()
    if (!s.rangeCount || !s.isCollapsed || s.anchorNode?.nodeType !== 3 || !el.contains(s.anchorNode)) { if (menuRef.current) setMenu(null); return }
    const before = s.anchorNode.nodeValue.slice(0, s.anchorOffset)
    const m = /(?:^|\s)\/([\w-]*(?: [\w-]*)?)$/.exec(before)
    if (!m || blocksRef.current[indexOf(id)]?.t === 'code') { if (menuRef.current) setMenu(null); return }
    const r = caretRect()
    const q = m[1].toLowerCase()
    const any = BLOCK_TYPES.some((c) => c.label.toLowerCase().includes(q.trim()) || c.keys.includes(q.trim()))
    if (!any && q.endsWith(' ')) { setMenu(null); return }
    setMenu((cur) => ({ id, query: m[1], index: cur?.id === id && cur.query === m[1] ? cur.index : 0, x: r?.left ?? 0, y: r?.bottom ?? 0, top: r?.top ?? 0 }))
  }

  // ---- input and keys
  const onInput = (id, e) => {
    const el = e.currentTarget
    const b = blocksRef.current[indexOf(id)]
    if (!b) return
    // markdown shortcuts typed at the start of a text block
    if (b.t === 'p' && collapsedIn(el)) {
      const text = el.textContent
      if (text === '---' || text === '***') { el.innerHTML = ''; patch(id, { html: '' }); setType(id, 'hr'); return }
      if (e.nativeEvent.data === ' ' || /[\s ]$/.test(text.slice(0, caretOffset(el)))) {
        const upto = text.slice(0, caretOffset(el))
        const m = /^(\S+)[\s ]$/.exec(upto)
        const hit = m && MD_PREFIX.find(([re]) => re.test(m[1]))
        if (hit) {
          dropLeading(el, upto.length)
          patch(id, { html: el.innerHTML })
          setType(id, hit[1], hit[1] === 'todo' ? { checked: Boolean(hit[2]) } : {})
          focusReq.current = { id, at: 0 }
          return
        }
      }
    }
    if (b.t === 'p' && /^```$/.test(el.textContent)) { el.innerHTML = ''; patch(id, { html: '' }); setType(id, 'code'); return }
    patch(id, { html: el.innerHTML })
    updateSlash(id, el)
  }

  const onKeyDown = (id, e) => {
    const el = e.currentTarget
    const i = indexOf(id)
    const b = blocksRef.current[i]
    const mod = isMac ? e.metaKey : e.ctrlKey
    const m = menuRef.current
    if (m && m.id === id) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = Math.max(1, matches.length)
        setMenu({ ...m, index: (m.index + (e.key === 'ArrowDown' ? 1 : n - 1)) % n })
        return
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && matches.length) { e.preventDefault(); runCommand(matches[Math.min(m.index, matches.length - 1)]); return }
      if (e.key === 'Escape') { e.preventDefault(); setMenu(null); return }
    }
    if (mod && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); patch(id, { html: el.innerHTML }); move(id, e.key === 'ArrowUp' ? -1 : 1); return }
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); window.dispatchEvent(new CustomEvent('notes:link')); return }
    if (mod && !e.shiftKey && e.key.toLowerCase() === 'e') { e.preventDefault(); toggleInlineCode(); return }

    if (e.key === 'Enter' && !e.isComposing) {
      if (b.t === 'code') {
        e.preventDefault()
        if (mod || e.shiftKey) { const p = { id: blockId(), t: 'p', html: '', rev: 1 }; patch(id, { html: el.innerHTML }); insertAfter(id, [p], { id: p.id, at: 0 }); return }
        document.execCommand('insertLineBreak')
        return
      }
      if (e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); return }
      e.preventDefault()
      const empty = !el.textContent && !el.querySelector('br + *')
      // Enter in an empty list item ends the list (or steps out one level)
      if (empty && LISTS.has(b.t)) {
        if (b.indent) patch(id, { indent: b.indent - 1 })
        else setType(id, 'p')
        return
      }
      const sameType = LISTS.has(b.t) ? b.t : 'p'
      const indent = LISTS.has(b.t) && b.indent ? { indent: b.indent } : {}
      if (collapsedIn(el) && caretOffset(el) === 0 && el.textContent) {
        // at the start of a line: an empty block goes in above
        const nb = { id: blockId(), t: sameType, html: '', rev: 1, ...indent }
        mutate((bs) => { const j = bs.findIndex((x) => x.id === id); return [...bs.slice(0, j), nb, { ...bs[j], html: el.innerHTML }, ...bs.slice(j + 1)] }, { id, at: 0 })
        return
      }
      const after = cutAfterCaret(el)
      const nb = { id: blockId(), t: sameType, html: after, rev: 1, ...indent }
      mutate((bs) => { const j = bs.findIndex((x) => x.id === id); return [...bs.slice(0, j), { ...bs[j], html: el.innerHTML }, nb, ...bs.slice(j + 1)] }, { id: nb.id, at: 0 })
      return
    }

    if (e.key === 'Backspace' && collapsedIn(el) && caretOffset(el) === 0 && !(el.firstChild?.nodeName === 'BR' && el.textContent)) {
      if (LISTS.has(b.t) && b.indent) { e.preventDefault(); patch(id, { indent: b.indent - 1 }); return }
      if (b.t !== 'p') { e.preventDefault(); setType(id, 'p'); return }
      if (i === 0) return
      e.preventDefault()
      const prev = blocksRef.current[i - 1]
      if (prev.t === 'hr') { remove(prev.id, { id, at: 0 }); return }
      const prevHtml = readHtml(prev.id)
      const at = textOf(cleanHtml(prevHtml)).length
      const merged = cleanHtml(prevHtml) + cleanHtml(el.innerHTML)
      mutate((bs) => bs.filter((x) => x.id !== id).map((x) => (x.id === prev.id ? { ...x, html: merged, rev: (x.rev || 0) + 1 } : x)), { id: prev.id, at })
      return
    }
    if (e.key === 'Delete' && collapsedIn(el) && caretOffset(el) === el.textContent.length) {
      const next = blocksRef.current[i + 1]
      if (!next) return
      e.preventDefault()
      if (next.t === 'hr') { remove(next.id, { id, at: 'end' }); return }
      const at = el.textContent.length
      const merged = cleanHtml(el.innerHTML) + cleanHtml(readHtml(next.id))
      mutate((bs) => bs.filter((x) => x.id !== next.id).map((x) => (x.id === id ? { ...x, html: merged, rev: (x.rev || 0) + 1 } : x)), { id, at })
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      if (b.t === 'code') { if (!e.shiftKey) document.execCommand('insertText', false, '  '); return }
      if (LISTS.has(b.t)) patch(id, { html: el.innerHTML, indent: Math.max(0, Math.min(3, (b.indent || 0) + (e.shiftKey ? -1 : 1))) })
      return
    }
    if ((e.key === 'ArrowUp' || (e.key === 'ArrowLeft' && collapsedIn(el) && caretOffset(el) === 0)) && i > 0 && !e.shiftKey && onFirstLine(el)) {
      if (e.key === 'ArrowUp' && !collapsedIn(el)) return
      e.preventDefault()
      placeCaret(els.current.get(blocksRef.current[i - 1].id), 'end')
      return
    }
    if ((e.key === 'ArrowDown' || (e.key === 'ArrowRight' && collapsedIn(el) && caretOffset(el) === el.textContent.length)) && i < blocksRef.current.length - 1 && !e.shiftKey && onLastLine(el)) {
      if (e.key === 'ArrowDown' && !collapsedIn(el)) return
      e.preventDefault()
      placeCaret(els.current.get(blocksRef.current[i + 1].id), e.key === 'ArrowRight' ? 0 : 'end')
    }
  }

  // a divider is selected as a whole: Backspace removes it, Enter adds text below, arrows move on
  const onRuleKey = (id, e) => {
    const i = indexOf(id)
    const bs = blocksRef.current
    if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); remove(id, bs[i - 1] ? { id: bs[i - 1].id, at: 'end' } : bs[i + 1] ? { id: bs[i + 1].id, at: 0 } : null) }
    else if (e.key === 'Enter') { e.preventDefault(); const p = { id: blockId(), t: 'p', html: '', rev: 1 }; insertAfter(id, [p], { id: p.id, at: 0 }) }
    else if (e.key === 'ArrowUp' && bs[i - 1]) { e.preventDefault(); placeCaret(els.current.get(bs[i - 1].id), 'end') }
    else if (e.key === 'ArrowDown' && bs[i + 1]) { e.preventDefault(); placeCaret(els.current.get(bs[i + 1].id), 0) }
  }

  const onPaste = (id, e) => {
    const text = e.clipboardData.getData('text/plain')
    if (!text) { e.preventDefault(); return }
    e.preventDefault()
    const el = e.currentTarget
    const b = blocksRef.current[indexOf(id)]
    const lines = text.replace(/\r\n?/g, '\n').split('\n')
    if (b.t === 'code') {
      lines.forEach((line, n) => { if (n) document.execCommand('insertLineBreak'); if (line) document.execCommand('insertText', false, line) })
      return
    }
    if (lines.length === 1) { document.execCommand('insertText', false, lines[0]); return }
    const after = cutAfterCaret(el)
    const first = lines[0]
    if (first) {
      const r = sel().getRangeAt(0)
      const box = document.createElement('span')
      box.innerHTML = inlineMd(first)
      const frag = document.createDocumentFragment()
      while (box.firstChild) frag.appendChild(box.firstChild)
      r.insertNode(frag)
    }
    const added = lines.slice(1).filter((l) => l.trim()).map((l) => ({ ...blockFromLine(l), rev: 1 }))
    const last = added[added.length - 1]
    const at = last ? textOf(last.html).length : 'end'
    if (last && after) last.html += after
    else if (after) el.insertAdjacentHTML('beforeend', after)
    const html = el.innerHTML
    mutate((bs) => { const j = bs.findIndex((x) => x.id === id); return [...bs.slice(0, j), { ...bs[j], html, rev: (bs[j].rev || 0) + 1 }, ...added, ...bs.slice(j + 1)] },
      last ? { id: last.id, at } : { id, at: 'end' })
  }

  // ---- numbering of numbered lists
  const numbers = useMemo(() => blocks.map((b, i) => {
    if (b.t !== 'ol') return 0
    const ind = b.indent || 0
    let n = 1
    for (let j = i - 1; j >= 0; j--) {
      const x = blocks[j]
      const xi = x.indent || 0
      if (LISTS.has(x.t) && xi > ind) continue
      if (x.t === 'ol' && xi === ind) { n++; continue }
      break
    }
    return n
  }), [blocks])

  const addAtEnd = () => {
    const last = blocksRef.current[blocksRef.current.length - 1]
    if (last && last.t === 'p' && !textOf(cleanHtml(readHtml(last.id))).trim()) { placeCaret(els.current.get(last.id), 0); return }
    const p = { id: blockId(), t: 'p', html: '', rev: 1 }
    mutate((bs) => [...bs, p], { id: p.id, at: 0 })
  }

  const api = { onInput, onKeyDown, onPaste, onRuleKey, patch, els, setFocusedId, setBlockMenu, setDrag, readHtml }
  const apiRef = useRef(api)
  apiRef.current = api
  const stableApi = useMemo(() => new Proxy({}, { get: (_, k) => (k === 'els' ? els : (...a) => apiRef.current[k](...a)) }), [])

  return (
    <div className="nb-editor" ref={rootRef} onDragEnd={() => setDrag(null)}>
      {blocks.map((b, i) => (
        <Block key={b.id} block={b} number={numbers[i]} api={stableApi} focused={focusedId === b.id}
          dropAt={drag && drag.over === b.id && drag.id !== b.id ? drag.where : null}
          onDropHere={(where) => { if (drag) moveTo(drag.id, b.id, where); setDrag(null) }} dragging={drag?.id === b.id} />
      ))}
      <button type="button" className="nb-editor__tail" onClick={addAtEnd} aria-label="Add a block at the end" tabIndex={-1} />
      {menu && (
        <SlashMenu menu={menu} items={matches} onPick={runCommand} onHover={(index) => setMenu((m) => m && { ...m, index })} />
      )}
      {blockMenu && (
        <BlockMenu at={blockMenu} block={blocks.find((b) => b.id === blockMenu.id)} onClose={() => setBlockMenu(null)}
          onType={(t) => { setBlockMenu(null); setType(blockMenu.id, t, t === 'todo' ? { checked: false } : {}) }}
          onMove={(dir) => { setBlockMenu(null); patch(blockMenu.id, { html: readHtml(blockMenu.id) }); move(blockMenu.id, dir) }}
          onDuplicate={() => { setBlockMenu(null); duplicate(blockMenu.id) }}
          onDelete={() => {
            setBlockMenu(null)
            const i = indexOf(blockMenu.id)
            const bs = blocksRef.current
            remove(blockMenu.id, bs[i - 1] ? { id: bs[i - 1].id, at: 'end' } : bs[i + 1] ? { id: bs[i + 1].id, at: 0 } : null)
          }} />
      )}
      <FormatBar root={rootRef} />
    </div>
  )
}

function toggleInlineCode() {
  const s = sel()
  if (!s.rangeCount || s.isCollapsed) return
  const r = s.getRangeAt(0)
  const holder = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement)
  const editable = holder?.closest('[contenteditable="true"]')
  if (!editable) return
  const inCode = holder.closest('code')
  if (inCode && editable.contains(inCode)) {
    inCode.replaceWith(document.createTextNode(inCode.textContent))
  } else {
    const code = document.createElement('code')
    code.textContent = r.toString()
    r.deleteContents()
    r.insertNode(code)
    s.removeAllRanges()
    const after = document.createRange()
    after.setStartAfter(code); after.collapse(true)
    s.addRange(after)
  }
  editable.dispatchEvent(new Event('input', { bubbles: true }))
}

// ------------------------------------------------------------------ one block

const Block = memo(function Block({ block, number, api, focused, dropAt, onDropHere, dragging }) {
  const ref = useRef(null)
  const { id, t } = block
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || t === 'hr') return
    const html = cleanHtml(block.html)
    if (el.innerHTML !== html && cleanHtml(el.innerHTML) !== html) el.innerHTML = html
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.rev, t])
  useLayoutEffect(() => {
    api.els.current.set(id, ref.current)
    return () => api.els.current.delete(id)
  }, [api, id, t])

  const onDragOver = (e) => {
    e.preventDefault()
    const r = e.currentTarget.getBoundingClientRect()
    api.setDrag((d) => d && { ...d, over: id, where: e.clientY < r.top + r.height / 2 ? 'before' : 'after' })
  }

  const cls = `nb-block nb-block--${t}${focused ? ' is-focused' : ''}${dragging ? ' is-dragging' : ''}${dropAt ? ` is-drop-${dropAt}` : ''}${t === 'todo' && block.checked ? ' is-checked' : ''}`
  const style = block.indent ? { '--nb-indent': block.indent } : undefined
  return (
    <div className={cls} style={style} data-block={id} onDragOver={onDragOver} onDrop={(e) => { e.preventDefault(); onDropHere(dropAt || 'after') }}>
      <div className="nb-block__handle">
        <button type="button" className="nb-handle" draggable aria-label="Block menu: drag to move, click for options" title="Drag to move · click for options"
          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); api.setDrag({ id, over: null, where: null }) }}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); api.setBlockMenu({ id, x: r.left, y: r.bottom + 4 }) }}>
          <svg viewBox="0 0 10 16" width="10" height="16" aria-hidden><g fill="currentColor"><circle cx="2.5" cy="3" r="1.4" /><circle cx="7.5" cy="3" r="1.4" /><circle cx="2.5" cy="8" r="1.4" /><circle cx="7.5" cy="8" r="1.4" /><circle cx="2.5" cy="13" r="1.4" /><circle cx="7.5" cy="13" r="1.4" /></g></svg>
        </button>
      </div>
      {t === 'hr' ? (
        <div className="nb-rule" ref={ref} tabIndex={0} role="separator" aria-label="Divider" onKeyDown={(e) => api.onRuleKey(id, e)}
          onFocus={() => api.setFocusedId(id)}><hr /></div>
      ) : (
        <>
          {t === 'ul' && <span className="nb-marker nb-marker--bullet" aria-hidden>{['•', '◦', '▪', '•'][block.indent || 0]}</span>}
          {t === 'ol' && <span className="nb-marker nb-marker--num" aria-hidden>{number}.</span>}
          {t === 'todo' && (
            <input type="checkbox" className="nb-check" checked={Boolean(block.checked)} aria-label="Done"
              onChange={(e) => api.patch(id, { html: api.readHtml(id), checked: e.target.checked })} />
          )}
          <div ref={ref} className={`nb-text nb-text--${t}`} contentEditable suppressContentEditableWarning spellCheck
            role="textbox" aria-multiline="true" aria-label={PLACEHOLDER[t] === "Type '/' for commands" ? 'Text' : PLACEHOLDER[t]}
            data-placeholder={PLACEHOLDER[t]}
            onInput={(e) => api.onInput(id, e)} onKeyDown={(e) => api.onKeyDown(id, e)} onPaste={(e) => api.onPaste(id, e)}
            onFocus={() => api.setFocusedId(id)} onBlur={() => api.setFocusedId((f) => (f === id ? null : f))}
            onClick={(e) => {
              const a = e.target.closest('a')
              if (a && (e.ctrlKey || e.metaKey)) { e.preventDefault(); window.open(a.href, '_blank', 'noopener') }
            }} />
        </>
      )}
    </div>
  )
})

// ------------------------------------------------------------------ menus

function useFloating(x, y, top, ref) {
  const [pos, setPos] = useState({ left: x, top: y + 6 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.max(8, Math.min(x, window.innerWidth - w - 8))
    const below = y + 6
    const t = below + h > window.innerHeight - 8 && (top ?? y) - h - 6 > 8 ? (top ?? y) - h - 6 : Math.min(below, window.innerHeight - h - 8)
    setPos({ left, top: Math.max(8, t) })
  }, [x, y, top, ref])
  return pos
}

function SlashMenu({ menu, items, onPick, onHover }) {
  const ref = useRef(null)
  const pos = useFloating(menu.x, menu.y, menu.top, ref)
  useEffect(() => { ref.current?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' }) }, [menu.index])
  return (
    <div ref={ref} className="nb-pop nb-slash" style={pos} role="listbox" aria-label="Block types">
      <p className="nb-pop__label">{items.length ? 'Basic blocks' : 'No matching block'}</p>
      {items.map((c, i) => (
        <button key={c.t} type="button" role="option" aria-selected={i === menu.index} className={i === menu.index ? 'is-active' : ''}
          onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => onHover(i)} onClick={() => onPick(c)}>
          <span className="nb-pop__icon" aria-hidden>{c.icon}</span>
          <span className="nb-pop__name">{c.label}</span>
          <span className="nb-pop__hint">{c.hint}</span>
        </button>
      ))}
    </div>
  )
}

function BlockMenu({ at, block, onClose, onType, onMove, onDuplicate, onDelete }) {
  const ref = useRef(null)
  const pos = useFloating(at.x, at.y - 6, at.y, ref)
  useEffect(() => {
    const away = (e) => { if (!ref.current?.contains(e.target)) onClose() }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    ref.current?.querySelector('button')?.focus()
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [onClose])
  if (!block) return null
  return (
    <div ref={ref} className="nb-pop nb-blockmenu" style={pos} role="menu" aria-label="Block options">
      <button type="button" role="menuitem" onClick={() => onMove(-1)}>Move up</button>
      <button type="button" role="menuitem" onClick={() => onMove(1)}>Move down</button>
      <button type="button" role="menuitem" onClick={onDuplicate}>Duplicate</button>
      <button type="button" role="menuitem" className="is-danger" onClick={onDelete}>Delete</button>
      <p className="nb-pop__label">Turn into</p>
      {BLOCK_TYPES.filter((c) => c.t !== block.t).map((c) => (
        <button key={c.t} type="button" role="menuitem" onClick={() => onType(c.t)}>
          <span className="nb-pop__icon" aria-hidden>{c.icon}</span><span className="nb-pop__name">{c.label}</span>
        </button>
      ))}
    </div>
  )
}

// The bar over selected text (bold, italic, underline, strike, code, link), and over a link the caret is in.
function FormatBar({ root }) {
  const navigate = useNavigate()
  const [bar, setBar] = useState(null) // { x, y, top, link?: href, editing? }
  const [href, setHref] = useState('')
  const saved = useRef(null)
  const ref = useRef(null)
  const editing = bar?.editing
  const editingRef = useRef(false)
  editingRef.current = Boolean(editing)

  useEffect(() => {
    const update = () => {
      if (editingRef.current) return
      const s = sel()
      if (!s.rangeCount || !root.current) { setBar(null); return }
      const r = s.getRangeAt(0)
      const holder = r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement
      const editable = holder?.closest('.nb-text')
      if (!editable || !root.current.contains(editable) || editable.classList.contains('nb-text--code')) { setBar(null); return }
      const link = holder.closest('a')
      if (s.isCollapsed && !link) { setBar(null); return }
      const rect = s.isCollapsed ? link.getBoundingClientRect() : r.getBoundingClientRect()
      setBar({ x: rect.left + rect.width / 2, y: rect.bottom, top: rect.top, link: link ? link.getAttribute('href') : null, collapsed: s.isCollapsed })
    }
    document.addEventListener('selectionchange', update)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    const onLinkKey = () => {
      const s = sel()
      if (!s.rangeCount || s.isCollapsed) return
      update() // the selection may be newer than the bar
      startLink()
    }
    window.addEventListener('notes:link', onLinkKey)
    return () => {
      document.removeEventListener('selectionchange', update)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      window.removeEventListener('notes:link', onLinkKey)
    }
  })

  const [pos, setPos] = useState(null)
  useLayoutEffect(() => {
    if (!bar || !ref.current) { setPos(null); return }
    const w = ref.current.offsetWidth
    const h = ref.current.offsetHeight
    const left = Math.max(8, Math.min(bar.x - w / 2, window.innerWidth - w - 8))
    const above = bar.top - h - 8
    // phones show their own copy/paste menu above a selection: the bar goes below it there
    const touch = window.matchMedia('(pointer: coarse)').matches
    setPos({ left, top: !touch && above > 64 ? above : bar.y + 8 })
  }, [bar])

  if (!bar) return null
  const fire = () => {
    const s = sel()
    const node = s.anchorNode
    const el = (node?.nodeType === 1 ? node : node?.parentElement)?.closest('.nb-text')
    el?.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const cmd = (name) => { document.execCommand(name); fire() }
  function startLink() {
    const s = sel()
    if (!s.rangeCount) return
    saved.current = s.getRangeAt(0).cloneRange()
    setHref(bar?.link || '')
    setBar((b) => b && { ...b, editing: true })
  }
  const restore = () => {
    const s = sel()
    if (!saved.current) return
    const holder = saved.current.commonAncestorContainer
    const el = (holder.nodeType === 1 ? holder : holder.parentElement)?.closest('.nb-text')
    el?.focus()
    s.removeAllRanges(); s.addRange(saved.current)
  }
  const applyLink = (e) => {
    e.preventDefault()
    restore()
    const h = safeHref(href)
    if (bar.collapsed && bar.link) {
      const a = (sel().anchorNode?.parentElement)?.closest('a')
      if (a) { if (h) a.setAttribute('href', h); else a.replaceWith(...a.childNodes) }
    } else if (h) document.execCommand('createLink', false, h)
    else document.execCommand('unlink')
    fire()
    setBar(null)
  }
  const open = () => {
    const h = bar.link
    if (!h) return
    if (h.startsWith('/')) navigate(h)
    else window.open(h, '_blank', 'noopener')
  }
  const unlink = () => {
    const a = (sel().anchorNode?.parentElement)?.closest('a')
    if (a) { a.replaceWith(...a.childNodes); fire() }
    else cmd('unlink')
    setBar(null)
  }
  const keep = (e) => e.preventDefault()

  return (
    <div ref={ref} className="nb-format" style={pos || { left: -9999, top: -9999 }} role="toolbar" aria-label="Text format">
      {editing ? (
        <form className="nb-format__link" onSubmit={applyLink}>
          <input autoFocus type="text" inputMode="url" placeholder="Paste a link…" value={href} onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); restore(); setBar(null) } }} aria-label="Link address" />
          <button type="submit">{href ? 'Save' : 'Remove'}</button>
        </form>
      ) : bar.collapsed ? (
        <>
          <a className="nb-format__url" href={bar.link} onMouseDown={keep} onClick={(e) => { e.preventDefault(); open() }} title={bar.link}>{bar.link?.replace(/^https?:\/\//, '')}</a>
          <button type="button" onMouseDown={keep} onClick={open}>Open</button>
          <button type="button" onMouseDown={keep} onClick={startLink}>Edit</button>
          <button type="button" onMouseDown={keep} onClick={unlink}>Remove</button>
        </>
      ) : (
        <>
          <button type="button" onMouseDown={keep} onClick={() => cmd('bold')} aria-label="Bold" title={`Bold (${isMac ? '⌘' : 'Ctrl+'}B)`}><b>B</b></button>
          <button type="button" onMouseDown={keep} onClick={() => cmd('italic')} aria-label="Italic" title={`Italic (${isMac ? '⌘' : 'Ctrl+'}I)`}><i>i</i></button>
          <button type="button" onMouseDown={keep} onClick={() => cmd('underline')} aria-label="Underline" title={`Underline (${isMac ? '⌘' : 'Ctrl+'}U)`}><u>U</u></button>
          <button type="button" onMouseDown={keep} onClick={() => cmd('strikeThrough')} aria-label="Strikethrough" title="Strikethrough"><s>S</s></button>
          <button type="button" onMouseDown={keep} onClick={toggleInlineCode} aria-label="Inline code" title={`Code (${isMac ? '⌘' : 'Ctrl+'}E)`}><code>{'<>'}</code></button>
          <button type="button" onMouseDown={keep} onClick={startLink} aria-label="Link" title={`Link (${isMac ? '⌘' : 'Ctrl+'}K)`}>Link</button>
        </>
      )}
    </div>
  )
}
