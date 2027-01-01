import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from '../AccountContext.jsx'
import { NAME_MAX, TEXT_MAX, call, removeSpecies, saveSpecies, shrink } from './mine.js'

// The form for a species of one's own, and the card that opens one (one's own, or one added for everyone).
const SENT = { waiting: 'Sent. Everyone will see it once it is approved.', approved: 'Everyone can see this.', refused: 'This one was not added for everyone. It stays in your list.' }

export function Box({ label, onClose, children }) {
  const box = useRef(null)
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); d.querySelector('[data-first]')?.focus(); return () => d.close() }, [])
  return <dialog ref={box} className="spc-box spc-box--own" aria-label={label} onCancel={(e) => { if (e.target !== box.current) return; e.preventDefault(); onClose() }}>{children}</dialog>
}

export function SpeciesForm({ edit, status, onClose, onSaved, onSent }) {
  const { user } = useAccount()
  const [name, setName] = useState(edit?.name || ''), [text, setText] = useState(edit?.text || ''), [photo, setPhoto] = useState(edit?.photo || '')
  const [all, setAll] = useState(false), [busy, setBusy] = useState(''), [problem, setProblem] = useState('')
  const file = useRef(null)
  const saved = useRef(edit?.id) // kept between two tries, so that a failed sending does not save it twice
  const choose = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    setBusy('photo'); setProblem('')
    try { setPhoto(await shrink(f)) } catch (err) { setProblem(err.message) }
    setBusy('')
  }
  const save = async (e) => {
    e.preventDefault()
    if (busy) return
    setProblem('')
    if (name.trim().length < 2) { setProblem('Write the name of the species.'); return }
    if (all && text.trim().length < 10) { setProblem('To add it for everyone, write a few words about it.'); return }
    const now = { name, text, photo, sent: edit?.sent }
    try { saved.current = saveSpecies(saved.current, now) } catch (err) { setProblem(err.message); return }
    if (all && user) {
      setBusy('send')
      try {
        const r = await call('species_add', { p_name: name.trim(), p_text: text.trim(), p_photo: photo || null })
        saveSpecies(saved.current, { ...now, sent: r.id })
        onSent(r)
      } catch (err) { setProblem(`It is saved in your list, but not sent. ${err.message}`); setBusy(''); return }
    }
    onSaved(saved.current)
  }
  return (
    <Box label={edit ? 'Change this species' : 'Add a species'} onClose={onClose}>
      <form className="spc-form" onSubmit={save}>
        <h2>{edit ? 'Change this species' : 'Add a species'}</h2>
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} autoComplete="off" data-first={edit ? undefined : ''} /></label>
        <label>Description<textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={TEXT_MAX} rows={5} placeholder="Where it lives, its status, why it is in the news" /></label>
        <div className="spc-photo">
          {photo && <img src={photo} alt="Your photo" />}
          <div>
            <input ref={file} type="file" accept="image/*" hidden onChange={choose} />
            <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => file.current.click()}>{busy === 'photo' ? 'Making it small…' : photo ? 'Change photo' : 'Add a photo'}</button>
            {photo && <button type="button" className="spc-link" onClick={() => setPhoto('')}>Remove</button>}
            <small>Any size works. It is made small, under 10 KB.</small>
          </div>
        </div>
        {edit?.sent ? <p className="spc-sent">{SENT[status] || SENT.waiting}{status !== 'refused' && ' Changes you make here stay in your own list.'}</p> : (
          <label className="spc-all">
            <input type="checkbox" checked={all && Boolean(user)} disabled={!user} onChange={(e) => setAll(e.target.checked)} />
            <span><b>Add it for everyone</b><small>{user ? 'It is checked first. Send only a photo you took or may share.' : <><Link to="/account">Sign in</Link> to share it with other aspirants.</>}</small></span>
          </label>
        )}
        {problem && <p className="spc-problem" role="alert">{problem}</p>}
        <div className="spc-acts">
          <button type="submit" className="btn btn--primary" disabled={Boolean(busy)}>{busy === 'send' ? 'Sending…' : all && user ? 'Save and send' : 'Save'}</button>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Box>
  )
}

export function OwnDetail({ s, status, onEdit, onClose }) {
  const [sure, setSure] = useState(false)
  return (
    <Box label={s.name} onClose={onClose}>
      <div className="spc-own">
        {s.photo && <img src={s.photo} alt={s.name} />}
        <h2>{s.name}</h2>
        {s.text && <p>{s.text}</p>}
        <small>{s.shared ? 'Added by an aspirant' : s.sent ? SENT[status] || SENT.waiting : 'Only you can see this.'}</small>
      </div>
      <footer className="spc-foot">
        {!s.shared && (sure
          ? <><button type="button" className="btn spc-del" onClick={() => { removeSpecies(s.id); onClose() }}>Delete it</button><button type="button" className="btn" onClick={() => setSure(false)}>Keep it</button></>
          : <><button type="button" className="btn" onClick={onEdit}>Edit</button><button type="button" className="btn" onClick={() => setSure(true)}>Delete</button></>)}
        <button type="button" className="btn btn--primary" data-first="" onClick={onClose}>Close</button>
      </footer>
    </Box>
  )
}
