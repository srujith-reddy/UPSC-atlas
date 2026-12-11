// Block text is kept as a small subset of HTML: bold, italic, underline, strike, inline code, links and line breaks.
// Anything else the browser or a paste puts in an editable block is reduced to its text before it is saved or shown.

const KEEP = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', CODE: 'code', A: 'a', BR: 'br' }

export function safeHref(href) {
  const h = String(href || '').trim()
  if (/^https?:\/\//i.test(h) || /^mailto:/i.test(h)) return h
  if (/^\/(?!\/)/.test(h)) return h // a page of this site
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(h)) return `https://${h}` // "example.com/page"
  return ''
}

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escAttr = (t) => esc(t).replace(/"/g, '&quot;')

function walk(node) {
  let out = ''
  for (const child of node.childNodes) {
    if (child.nodeType === 3) { out += esc(child.nodeValue); continue }
    if (child.nodeType !== 1) continue
    const tag = KEEP[child.tagName]
    // a styled span from the browser's own bold/italic commands
    const st = child.tagName === 'SPAN' ? child.style : null
    const inner = walk(child)
    if (tag === 'br') out += '<br>'
    else if (tag === 'a') {
      const href = safeHref(child.getAttribute('href'))
      out += href ? `<a href="${escAttr(href)}">${inner}</a>` : inner
    } else if (tag) out += inner ? `<${tag}>${inner}</${tag}>` : ''
    else if (st && (st.fontWeight === 'bold' || Number(st.fontWeight) >= 600)) out += `<b>${inner}</b>`
    else if (st && st.fontStyle === 'italic') out += `<i>${inner}</i>`
    else if (/^(DIV|P|LI|H[1-6]|BLOCKQUOTE|PRE)$/.test(child.tagName) && out && !out.endsWith('<br>')) out += `<br>${inner}`
    else out += inner
  }
  return out
}

let doc = null
export function cleanHtml(html) {
  if (!html) return ''
  if (!/[<&]/.test(html)) return html
  doc ||= document.implementation.createHTMLDocument('')
  const box = doc.createElement('div')
  box.innerHTML = html
  // a lone trailing <br> is the browser's placeholder in an empty line
  return walk(box).replace(/<br>$/, '')
}

export function textOf(html) {
  if (!html) return ''
  doc ||= document.implementation.createHTMLDocument('')
  const box = doc.createElement('div')
  box.innerHTML = html.replace(/<br>/g, '\n')
  return box.textContent || ''
}

export const escapeText = esc
