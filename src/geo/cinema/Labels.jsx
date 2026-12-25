import './labels.css'

// The names that are drawn into the picture. How they move is told in labels.js; here is only what they are made of.
export default function Labels({ title, marks, onMore }) {
  return (
    <div className="geo-cues" data-title={title}>
      {marks.map((m) => (
        <div key={m.text} style={{ '--c': m.c }}><i className="is-dot" /><i className="is-stem" /><i className="is-bar" />
          <b>{m.more ? <button type="button" title={`More about ${m.text}`} onClick={() => onMore(m)}>{m.text}</button> : <span>{m.text}</span>}{m.sub && <small>{m.sub}</small>}</b>
        </div>
      ))}
    </div>
  )
}
