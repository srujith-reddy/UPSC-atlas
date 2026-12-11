import { toggleBookmark, useBookmarked } from './store.js'

// The bookmark mark on a PYQ or an Active Recall question. `item` is what the Bookmarks page shows for it:
// { kind: 'pyq'|'recall', text, meta, to } (to: the link back to the question).
export default function BookmarkButton({ bookmarkKey, item, className = '' }) {
  const on = useBookmarked(bookmarkKey)
  return (
    <button type="button" className={`bmk${on ? ' is-on' : ''} ${className}`} aria-pressed={on}
      aria-label={on ? 'Remove bookmark' : 'Bookmark this question'} title={on ? 'Bookmarked: click to remove' : 'Bookmark: keep it on your Bookmarks page in Notes'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleBookmark(bookmarkKey, typeof item === 'function' ? item() : item) }}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
        <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.2-6.5 4.2v-16a1 1 0 0 1 1-1Z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
