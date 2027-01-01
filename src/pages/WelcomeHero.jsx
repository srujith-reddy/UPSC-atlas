import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { back, isActive, summarise, toDays } from '../activity/days.js'
import { useDaily } from '../daily/useDaily.js'
import { LightFall } from '../HeroArt.jsx'
import Icon from '../icons.jsx'
import { loadMyCalendar } from '../progress.js'
import { readRecents } from '../recents.js'
import ReviseStrip from '../revise/ReviseStrip.jsx'
import { unsavedToday } from '../studyTime.js'
import './welcome-hero.css'

// Home for a signed-in learner, in place of the introduction: where they stopped, today's Daily 10 and their week.

/** The sign-in this browser remembers, as { id, name }, or null. Only for the first moment; the account is checked after. */
export function savedSignIn() {
  try {
    const key = Object.keys(localStorage).find((k) => /^sb-.+-auth-token$/.test(k))
    const user = key && JSON.parse(localStorage.getItem(key))?.user
    return user?.id ? { id: user.id, name: user.user_metadata?.name || '' } : null
  } catch { return null }
}

// "Asha Rao" → "Asha"; "K. Ramesh" stays whole; an email address is not a name
function firstName(name = '') {
  if (name.includes('@')) return ''
  const words = name.trim().split(/\s+/)
  return words[0].replace('.', '').length > 2 ? words[0] : words.join(' ')
}

function Daily() {
  const { score, done, ready } = useDaily()
  const played = score != null
  return (
    <section className="wh-card">
      <h2>Daily 10</h2>
      <p className="wh-card__big">{!ready ? '\u00a0' : played ? <>{score}<small> of 10</small></> : done ? <>{done}<small> of 10 answered</small></> : 'Not played yet'}</p>
      <p className="wh-card__text">{played ? 'A new set comes at midnight.' : done ? 'Your answers are kept until midnight.' : 'Ten questions, about five minutes.'}</p>
      <Link className="wh-card__go" to="/prelims/daily">{played ? 'Leaderboard' : done ? 'Finish the set' : 'Play today’s set'}<Icon name="arrow" size={15} /></Link>
    </section>
  )
}

function Week({ uid }) {
  const [days, setDays] = useState(null)   // false: could not be read
  useEffect(() => {
    let live = true
    loadMyCalendar(120).then((rows) => {
      if (!live) return
      const all = toDays(rows), now = all[back(0)]
      all[back(0)] = { actions: now?.actions || 0, seconds: (now?.seconds || 0) + unsavedToday(uid) }
      setDays(all)
    }).catch(() => { if (live) setDays(false) })
    return () => { live = false }
  }, [uid])
  const streak = days ? summarise(days, 120).current : 0
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const date = back(n)
    return { date, on: Boolean(days) && isActive(days[date]), name: new Date(`${date}T12:00`).toLocaleDateString('en-IN', { weekday: 'long' }) }
  })
  const count = week.filter((d) => d.on).length
  return (
    <section className="wh-card">
      <h2>Your week</h2>
      {days !== false && <ol className="wh-week" aria-label={days ? `Studied on ${count} of the last 7 days` : undefined}>
        {week.map((d, i) => <li key={d.date} className={`${d.on ? 'is-on' : ''}${i === 6 ? ' is-today' : ''}`} title={days ? `${i === 6 ? 'Today' : d.name}: ${d.on ? 'studied' : i === 6 ? 'not yet' : 'no study'}` : undefined}><i /><span aria-hidden>{d.name[0]}</span></li>)}
      </ol>}
      <p className="wh-card__text">{days === null ? '\u00a0' : days === false ? 'See your days, tests and accuracy.'
        : streak > 1 ? <><b>{streak} days in a row.</b>{week[6].on ? '' : ' Study today to keep it.'}</>
        : week[6].on ? 'You have started today. Come back tomorrow.' : 'Study today to start a new streak.'}</p>
      <Link className="wh-card__go" to="/account">My progress<Icon name="arrow" size={15} /></Link>
    </section>
  )
}

export default function WelcomeHero({ user }) {
  const [[last, ...others]] = useState(() => readRecents().slice(0, 3))
  const name = firstName(user.name)
  const atlas = [last, ...others].some((r) => r?.to.startsWith('/essentials/maps/india')) // already one of the links on the card
  return (
    <section className="hero hero--art wh">
      <LightFall />
      <h1 className="display wh__title">{last ? 'Welcome back' : 'Welcome'}{name && <>, <span>{name}</span></>}</h1>
      <div className="wh__cards">
        <section className="wh-card wh-card--main">
          <h2>{last ? 'Continue where you stopped' : 'A good first step'}</h2>
          <p className="wh-card__big">{last ? last.title : 'Previous year questions'}</p>
          <p className="wh-card__text">{last ? last.note : 'Pick a year or a subject, and check each answer as you go.'}</p>
          <div className="wh-card__actions">
            <Link className="btn btn--primary" to={last ? last.to : '/prelims/pyq'}>{last ? 'Continue' : 'Start practising'}</Link>
            {!atlas && <Link className="btn" to="/essentials/maps/india">Look at the India atlas</Link>}
          </div>
          {others.length > 0 && <p className="wh-card__more"><span>Or go back to</span>{others.map((r) => <Link key={r.key} to={r.to} title={r.note || undefined}>{r.title}</Link>)}</p>}
        </section>
        <Daily />
        <Week uid={user.id} />
      </div>
      <ReviseStrip />
    </section>
  )
}
