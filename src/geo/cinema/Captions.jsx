import './captions.css'

// One short line for every moment of the story, set large; it comes in word by word. The words between * are gold.
// It needs nothing but the lines: the stage gives `is-now` to whatever carries the number of the moment (data-link).
const words = (line) => { let gold = false; return line.split(' ').map((w) => { const parts = w.split('*').map((t, i) => { if (i) gold = !gold; return [t, gold] }); return parts.filter(([t]) => t) }) }
export default function Captions({ lines }) {
  return (
    <div className="geo-caps" aria-hidden data-keep>
      {lines.map((l, i) => <p key={l} data-link={i}>{words(l).flatMap((w, n) => [n ? ' ' : '', <span key={n} style={{ '--i': n }}>{w.map(([t, gold], k) => (gold ? <em key={k}>{t}</em> : t))}</span>])}</p>)}
    </div>
  )
}
