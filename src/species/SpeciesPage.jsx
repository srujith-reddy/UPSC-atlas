import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { markRight, recordMistake } from '../notes/store.js'
import { useAnswerKeys } from '../practice/kit.jsx'
import { questionPath } from '../pyqLinks.js'
import { shuffle } from '../shuffle.js'
import { useQuiet } from '../support.js'
import { CREDITS } from './credits.js'
import { FOUND, GROUPS, PAIRS, PYQ, SPECIES, STATUS } from './data.js'
import { OwnDetail, SpeciesForm } from './Own.jsx'
import { call, useMySpecies } from './mine.js'
import { at, INDIA } from './outline.js'
import './species.css'

// Species (/essentials/species): ?s=gharial opens one, ?view=pairs the look-alikes, ?view=quiz the photo quiz.
// People's own species (mine.js) and the ones added for everyone (supabase/species.sql) have ids 'sp…' and 'u-…'.
const VIEWS = [['', 'Species'], ['news', 'In the news'], ['pairs', 'Look-alikes'], ['quiz', 'Photo quiz']]
const BY = Object.fromEntries(SPECIES.map((s) => [s.id, s]))
const small = (id) => `/species/s/${id}.webp` // for the cards
const src = (id) => `/species/${id}.webp`
const plain = (t) => t.toLowerCase().replace(/[’']/g, '')
const TEXT = Object.fromEntries(SPECIES.map((s) => [s.id, plain([s.name, s.sci, s.where, ...s.states, s.cites === 'none' ? '' : `cites appendix ${s.cites}`, s.sched && `schedule ${s.sched}`, s.endemic && 'endemic'].join(' '))]))

const DRAWN = ['hangul', 'sandalwood', 'blue-vanda']
const SCHEDULE = { I: 'animals with the strongest protection and the highest punishments', II: 'animals that are protected, with lower punishments', III: 'protected plants. They cannot be picked, dug up or sold without permission' }
const APPENDIX = { I: 'No trade between countries', II: 'Trade only with a permit', III: 'Listed by one country for help' }
const Status = ({ s }) => s.iucn && <span className={`spc-status is-${s.iucn}`}>{STATUS[s.iucn]}</span>

export default function SpeciesPage() {
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some(([v]) => v === params.get('view')) ? params.get('view') || '' : ''
  const open = BY[params.get('s')]
  const go = (change, replace) => setParams((old) => {
    const next = new URLSearchParams(old)
    for (const [k, v] of Object.entries(change)) v ? next.set(k, v) : next.delete(k)
    return next
  }, { replace, preventScrollReset: true })
  const [list, setList] = useState(SPECIES) // what the cards show now, so Next follows the same order
  const show = (id) => go({ s: id }, Boolean(params.get('s')))
  const mine = useMySpecies()
  const { shared, status, sent, photosFor } = useShared()
  const other = !open && (mine.find((s) => s.id === params.get('s')) || shared.find((s) => s.id === params.get('s')))
  const [form, setForm] = useState(null) // null | {} (a new one) | { edit: species }
  return (
    <div className="page spc">
      <header className="spc-head">
        <div>
          <h1 className="display">Species Atlas</h1>
          <p className="lede">Know it by sight, where it lives and how it is protected.</p>
        </div>
        <button type="button" className="btn spc-add" onClick={() => setForm({})}>+ Add a species</button>
      </header>
      <nav className="spc-tabs" aria-label="Views">
        {VIEWS.map(([v, label]) => <button key={v} type="button" aria-current={v === view ? 'page' : undefined} onClick={() => go({ view: v, s: '' })}>{label}</button>)}
      </nav>
      {view === '' && <All onOpen={show} onList={setList} mine={mine} shared={shared} photosFor={photosFor} />}
      {view === 'news' && <News onOpen={show} onList={setList} />}
      {view === 'pairs' && <Pairs onOpen={show} />}
      {view === 'quiz' && <Quiz onOpen={show} />}
      {open && <Detail s={open} list={(view === '' || view === 'news') && list.includes(open) ? list : null} onShow={show} onClose={() => go({ s: '' }, true)} />}
      {other && !form && <OwnDetail key={other.id} s={other} status={status[other.sent]} onEdit={() => setForm({ edit: other })} onClose={() => go({ s: '' }, true)} />}
      {form && <SpeciesForm edit={form.edit} status={status[form.edit?.sent]} onClose={() => setForm(null)} onSent={sent} onSaved={(id) => { setForm(null); go({ view: '', s: id }, Boolean(other)) }} />}
    </div>
  )
}

// species added for everyone: the words come at once, the photos only for the cards on show
function useShared() {
  const [got, setGot] = useState({ shared: [], mine: {} })
  const asked = useRef(new Set())
  const load = () => call('species_list').then((d) => setGot((old) => ({ mine: d?.mine || {}, shared: (d?.shared || []).map((s) => ({ id: `u-${s.id}`, key: s.id, name: s.name, text: s.text, has: s.photo, photo: old.shared.find((x) => x.key === s.id)?.photo || '', shared: true })) })), () => {})
  useEffect(() => { load() }, [])
  const photosFor = (list) => {
    const need = list.filter((s) => s.has && !s.photo && !asked.current.has(s.key)).map((s) => s.key).slice(0, 24)
    if (!need.length) return
    for (const k of need) asked.current.add(k)
    call('species_photos', { p_ids: need }).then((p) => setGot((g) => ({ ...g, shared: g.shared.map((s) => (p?.[s.key] ? { ...s, photo: p[s.key] } : s)) })), () => { for (const k of need) asked.current.delete(k) })
  }
  return { shared: got.shared, status: got.mine, photosFor, sent: (r) => { setGot((g) => ({ ...g, mine: { ...g.mine, [r.id]: r.status } })); if (r.status === 'approved') load() } }
}

const PAGE = 24
function OwnCard({ s, onOpen }) {
  return (
    <li>
      <button type="button" className="spc-card" onClick={() => onOpen(s.id)}>
        {s.photo ? <img src={s.photo} alt="" width="480" height="360" /> : <span className="spc-blank" aria-hidden>{s.name.trim()[0]}</span>}
        <b>{s.name}</b>
        {s.text && <small className="spc-two">{s.text}</small>}
        <em>{s.shared ? 'Added by an aspirant' : 'Yours'}</em>
      </button>
    </li>
  )
}

const KINDS = GROUPS.map(([g, label]) => [g, label, SPECIES.filter((s) => s.group === g).length])
const law = (s) => [s.sched && `Schedule ${s.sched}`, s.cites !== 'none' && `CITES ${s.cites}`].filter(Boolean).join(' · ')
function Card({ s, onOpen }) {
  return (
    <li>
      <button type="button" className="spc-card" onClick={() => onOpen(s.id)}>
        <img src={small(s.id)} alt="" loading="lazy" decoding="async" width="480" height="360" />
        {s.endemic && <span className="spc-only">Endemic</span>}
        <b>{s.name}</b>
        <small className="spc-two">{s.where}</small>
        <Status s={s} />
        {law(s) && <small className="spc-law">{law(s)}</small>}
      </button>
    </li>
  )
}

function Pick({ label, value, onChange, any, options }) {
  return (
    <label className={`spc-pick${value ? ' is-on' : ''}`}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{any}</option>
        {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    </label>
  )
}

function All({ onOpen, onList, mine, shared, photosFor }) {
  const [group, setGroup] = useState('')
  const [status, setStatus] = useState('')
  const [cites, setCites] = useState('')
  const [act, setAct] = useState('')
  const [more, setMore] = useState(false) // phones: the three menus stay folded until asked for
  const [most, setMost] = useState(PAGE)
  const [text, setText] = useState('')
  const top = useRef(null)
  const words = plain(text).split(/\s+/).filter(Boolean)
  const picked = [status, act, cites].filter(Boolean).length
  const has = (s) => !picked && words.every((w) => plain(`${s.name} ${s.text}`).includes(w))
  const own = group === '' || group === 'mine' ? mine.filter(has) : []
  const theirs = group === '' || group === 'shared' ? shared.filter(has) : []
  const theirsNow = theirs.slice(0, most)
  useEffect(() => { photosFor(theirsNow) }) // asks only for photos it has not asked for yet
  const shown = SPECIES.filter((s) => (!group || (group === 'endemic' ? s.endemic : s.group === group)) && (!status || s.iucn === status) && (!cites || s.cites === cites) && (!act || (s.sched || 'none') === act) && words.every((w) => TEXT[s.id].includes(w)))
  const ids = shown.map((s) => s.id).join()
  const total = SPECIES.length + mine.length + shared.length, count = shown.length + own.length + theirs.length
  useEffect(() => { onList(shown) }, [ids]) // eslint-disable-line react-hooks/exhaustive-deps
  // a new choice made far down the page starts again at the first card
  const want = [group, status, act, cites, text].join('|')
  const was = useRef(want)
  useEffect(() => {
    if (was.current === want) return
    was.current = want
    if (top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView()
  }, [want])
  const clear = () => { setGroup(''); setStatus(''); setCites(''); setAct(''); setText('') }
  const chips = [['', 'All', total], ['endemic', 'Endemic', SPECIES.filter((s) => s.endemic).length], ...KINDS, ...(mine.length ? [['mine', 'Mine', mine.length]] : []), ...(shared.length ? [['shared', 'From aspirants', shared.length]] : [])]
  const whole = count === total
  return (
    <>
      <div className="spc-top" ref={top} />
      <div className="spc-bar">
        <div className="spc-find">
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search" aria-label="Search by name, state or park" />
          <button type="button" className="spc-fold" aria-expanded={more} aria-controls="spc-picks" onClick={() => setMore(!more)}>Filters{picked ? ` (${picked})` : ''}</button>
        </div>
        <div className="spc-chips" role="group" aria-label="Kind">
          {chips.map(([g, label, n]) => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{label} <i>{n}</i></button>)}
        </div>
      </div>
      <div id="spc-picks" className={`spc-picks${more ? ' is-open' : ''}`}>
        <Pick label="IUCN status" any="Any" value={status} onChange={setStatus} options={Object.entries(STATUS).filter(([k]) => SPECIES.some((s) => s.iucn === k))} />
        <Pick label="Wildlife Protection Act" any="Any" value={act} onChange={setAct} options={[...Object.keys(SCHEDULE).map((k) => [k, `Schedule ${k}`]), ['none', 'Not in the Act']]} />
        <Pick label="CITES" any="Any" value={cites} onChange={setCites} options={[...Object.keys(APPENDIX).map((k) => [k, `Appendix ${k}`]), ['none', 'Not listed']]} />
      </div>
      {group === 'endemic' && <p className="spc-hint">Endemic: found in nature only in India. The lion, the khur and the pygmy hog are also wild only in India today, but they once lived in other countries.</p>}
      {act && <p className="spc-hint">{act === 'none' ? 'These are not named in the Schedules of the Wildlife (Protection) Act.' : `Schedule ${act}: ${SCHEDULE[act]}.`}</p>}
      {cites && cites !== 'none' && <p className="spc-hint">Appendix {cites}: {APPENDIX[cites].toLowerCase()}. CITES is about trade between countries. The Schedules of the Wildlife Act apply inside India.</p>}
      {!whole && count > 0 && <p className="spc-count" role="status">{count} of {total} species <button type="button" onClick={clear}>Clear</button></p>}
      {!count && <p className="spc-none" role="status">Nothing matches. <button type="button" onClick={clear}>Clear the filters</button></p>}
      {own.length > 0 && <section className="spc-kind">{whole && <h2>Mine</h2>}<ul className="spc-grid">{own.map((s) => <OwnCard key={s.id} s={s} onOpen={onOpen} />)}</ul></section>}
      {whole ? KINDS.map(([g, label]) => (
        <section key={g} className="spc-kind"><h2>{label}</h2><ul className="spc-grid">{shown.filter((s) => s.group === g).map((s) => <Card key={s.id} s={s} onOpen={onOpen} />)}</ul></section>
      )) : shown.length > 0 && <ul className="spc-grid">{shown.map((s) => <Card key={s.id} s={s} onOpen={onOpen} />)}</ul>}
      {theirs.length > 0 && <section className="spc-kind">{whole && <h2>From aspirants</h2>}<ul className="spc-grid">{theirsNow.map((s) => <OwnCard key={s.id} s={s} onOpen={onOpen} />)}</ul></section>}
      {theirs.length > most && <button type="button" className="btn spc-moreown" onClick={() => setMost(most + PAGE)}>Show more</button>}
    </>
  )
}

const IN_NEWS = SPECIES.filter((s) => s.news)
function News({ onOpen, onList }) {
  useEffect(() => { onList(IN_NEWS) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <ul className="spc-stories">
        {IN_NEWS.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => onOpen(s.id)}>
              <img src={small(s.id)} alt="" loading="lazy" decoding="async" width="480" height="360" />
              <span><b>{s.name}</b><span>{s.news}</span></span>
            </button>
          </li>
        ))}
      </ul>
      <section className="spc-found">
        <h2>New or found again in 2026</h2>
        <ul>{FOUND.map(([name, what, month]) => <li key={name}><i>{name}</i><span>{what}</span><small>{month}</small></li>)}</ul>
      </section>
    </>
  )
}

function Pairs({ onOpen }) {
  return (
    <div className="spc-pairs">
      {PAIRS.map((p) => (
        <section key={p.name}>
          <h2>{p.name}</h2>
          <ul style={{ '--n': p.items.length }}>
            {p.items.map(([id, tell]) => (
              <li key={id}>
                <button type="button" className="spc-card" onClick={() => onOpen(id)}>
                  <img src={small(id)} alt="" loading="lazy" decoding="async" width="480" height="360" />
                  <b>{BY[id].name}</b>
                  <span>{tell}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

const Where = ({ s }) => (
  <svg className="spc-map" viewBox="0 0 300 340" role="img" aria-label={`Map of India: ${s.where}`}>
    <path d={INDIA} />
    {s.pts.map((p) => { const [x, y] = at(p); return <g key={p.join()}><circle className="halo" cx={x} cy={y} r="11" /><circle cx={x} cy={y} r="5" /></g> })}
  </svg>
)

function Detail({ s, list, onShow, onClose }) {
  const box = useRef(null)
  useEffect(() => { const d = box.current; if (!d.open) d.showModal(); d.querySelector('.btn--primary').focus({ preventScroll: true }); return () => d.close() }, [])
  useEffect(() => { box.current.scrollTop = 0 }, [s.id])
  const i = list ? list.indexOf(s) : -1
  const step = (n) => list && list[i + n] && onShow(list[i + n].id)
  const [by, lic, page] = CREDITS[s.id]
  const pair = PAIRS.find((p) => p.items.some(([id]) => id === s.id))
  return (
    <dialog ref={box} className="spc-box" aria-labelledby="spc-name" onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === box.current) onClose() }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1) }}>
      <div className="spc-in">
        <figure>
          <img key={s.id} src={src(s.id)} alt={s.name} />
          <figcaption>{DRAWN.includes(s.id) ? 'Drawing' : 'Photo'}: <a href={page} target="_blank" rel="noreferrer">{by}</a>, {lic}</figcaption>
        </figure>
        <Where s={s} />
        <div className="spc-text">
          <h2 id="spc-name">{s.name}</h2>
          <p className="spc-sci"><i>{s.sci}</i></p>
          {s.endemic && <p className="spc-endemic"><b>Endemic to India</b> Found only in {s.endemic}.</p>}
          <dl className="spc-law3">
            <div><dt>IUCN</dt><dd>{s.iucn ? <Status s={s} /> : 'Not listed'}</dd></div>
            <div><dt>Wildlife Act</dt><dd>{s.sched ? `Schedule ${s.sched}` : 'Not named'}</dd></div>
            <div><dt>CITES</dt><dd>{s.cites === 'none' ? 'Not listed' : `Appendix ${s.cites}`}</dd></div>
          </dl>
          {s.cites !== 'none' && <p className="spc-trade">{s.citesNote ? `Appendix ${s.cites}: ${s.citesNote}.` : `${APPENDIX[s.cites]}.`}</p>}
          <dl>
            <div><dt>Where</dt><dd>{s.where}</dd></div>
            <div><dt>States</dt><dd>{s.states.join(', ')}</dd></div>
          </dl>
          <ul className="spc-facts">{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          {s.news && <p className="spc-news"><b>In the news</b>{s.news}</p>}
          {pair && (
            <p className="spc-more spc-mix"><b>Do not mix up with</b>{pair.items.filter(([id]) => id !== s.id).map(([id]) => <button key={id} type="button" onClick={() => onShow(id)}><img src={small(id)} alt="" width="480" height="360" />{BY[id].name}</button>)}</p>
          )}
          {PYQ[s.id] && <p className="spc-more"><b>Past questions</b>{PYQ[s.id].map((id) => <Link key={id} to={questionPath(id)}>Prelims {id.slice(0, 4)}</Link>)}</p>}
        </div>
      </div>
      <footer className="spc-foot">
        {list && <><button type="button" className="btn" disabled={i <= 0} onClick={() => step(-1)}>Previous</button><button type="button" className="btn" disabled={i >= list.length - 1} onClick={() => step(1)}>Next</button><span className="spc-place">{i + 1} of {list.length}</span></>}
        <button type="button" className="btn btn--primary" onClick={onClose}>Close</button>
      </footer>
    </dialog>
  )
}

// ten photos; the wrong names come from the same group, look-alikes first. The civet's photo shows its own label.
const ROUND = 10
function makeRound() {
  return shuffle(SPECIES.filter((s) => s.id !== 'civet')).slice(0, ROUND).map((s) => {
    const near = PAIRS.filter((p) => p.items.some(([id]) => id === s.id)).flatMap((p) => p.items.map(([id]) => BY[id]))
    const rest = shuffle(SPECIES.filter((x) => x.group === s.group))
    return { s, options: shuffle([s, ...new Set([...near, ...rest].filter((x) => x !== s))].slice(0, 4)) }
  })
}

function Quiz({ onOpen }) {
  const [round, setRound] = useState(makeRound)
  const [picks, setPicks] = useState([])
  const [n, setN] = useState(0)
  const top = useRef(null)
  const q = round[n], pick = picks[n]
  useQuiet(n < round.length)
  const choose = (o) => {
    if (pick || !q) return
    setPicks([...picks, o])
    const key = `species:${q.s.id}`
    if (o === q.s) markRight(key)
    else recordMistake(key, { kind: 'species', text: q.s.name, meta: q.s.where, to: `/essentials/species?s=${q.s.id}` })
  }
  const next = () => { setN(n + 1); top.current?.scrollIntoView({ block: 'nearest' }) }
  useAnswerKeys(q ? 4 : 0, (i) => choose(q.options[i]), pick ? next : null, Boolean(q))
  const wrong = useMemo(() => round.filter((x, i) => picks[i] && picks[i] !== x.s).map((x) => x.s), [round, picks])

  if (!q) return (
    <section className="spc-quiz spc-end">
      <h2><strong>{round.length - wrong.length}</strong> of {round.length} right</h2>
      <p>{wrong.length ? 'The ones you missed will come back tomorrow in Revise today.' : 'You knew every one of them.'}</p>
      {wrong.length > 0 && <ul>{wrong.map((s) => <li key={s.id}><button type="button" onClick={() => onOpen(s.id)}><img src={small(s.id)} alt="" />{s.name}</button></li>)}</ul>}
      <div className="spc-acts"><button type="button" className="btn btn--primary" onClick={() => { setRound(makeRound()); setPicks([]); setN(0) }}>Play again</button><Link className="btn" to="/prelims/revise">Revise today</Link></div>
    </section>
  )
  return (
    <section className="spc-quiz" ref={top}>
      <p className="spc-count">{n + 1} of {round.length}</p>
      <h2>Which species is this?</h2>
      <img key={q.s.id} src={src(q.s.id)} alt="The species to name" />
      <div className="spc-opts">
        {q.options.map((o) => <button key={o.id} type="button" disabled={Boolean(pick)} className={pick ? (o === q.s ? 'is-right' : o === pick ? 'is-wrong' : '') : ''} onClick={() => choose(o)}>{o.name}</button>)}
      </div>
      {pick && (
        <div className="spc-after">
          <p role="status"><b className={pick === q.s ? 'is-right' : 'is-wrong'}>{pick === q.s ? 'Right.' : `Answer: ${q.s.name}.`}</b> {q.s.facts[0]}</p>
          <button type="button" className="btn btn--primary" autoFocus onClick={next}>{n + 1 === round.length ? 'See the result' : 'Next'}</button>
        </div>
      )}
    </section>
  )
}
