import { useState } from 'react'

// Jokes about the exam, the chai and the builder: never about people who do not pay.
const LEAVES = [
  'You will clear the cut-off. First, clear the NCERT you left in the middle.',
  'You will highlight a full page of Polity today. Every line will look important.',
  'A relative will ask, “Result kab hai?” Smile and pass the biscuits.',
  'You will be stuck between two options. Read the question once more.',
  'You will download one more topper’s notes. You will not open them.',
  'The word “only” is coming in statement 2. Be careful with it.',
  'You will find Lakshadweep on the map in one try.',
  'You will make a new timetable. It will be very beautiful.',
  'You need sleep. The chai and your mock score both agree.',
  'Your optional misses you. Give it ten minutes.',
  'Someone will say Prelims was easy this year. Don’t sit next to them.',
  'You will remember the article number in the shower, with no pen.',
  'You will finish answer writing in time today. Even the conclusion.',
  'You will read one editorial and say “way forward” at dinner.',
]

/** One cup, a new prediction every time, none twice until all are seen. */
export function AskTheChai() {
  const [left, setLeft] = useState([]), [now, setNow] = useState(null), [cups, setCups] = useState(0)
  function pour() {
    const pool = left.length ? left : LEAVES.map((_, i) => i).filter((i) => i !== now)
    const i = pool[Math.floor(Math.random() * pool.length)]
    setLeft(pool.filter((x) => x !== i)); setNow(i); setCups(cups + 1)
  }
  return (
    <section className="sp-chai" aria-labelledby="sp-chai-title">
      <svg key={cups} viewBox="0 0 120 120" aria-hidden="true">
        <g className="sp-steam" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M44 34c-5-6 5-10 0-17" /><path d="M60 30c-5-6 5-10 0-17" /><path d="M76 34c-5-6 5-10 0-17" /></g>
        {/* a cutting chai glass */}
        <path d="M34 44h52l-7 58a6 6 0 0 1-6 5H47a6 6 0 0 1-6-5Z" fill="#fff" fillOpacity=".16" stroke="currentColor" strokeWidth="2.5" />
        <path d="M37.5 54h45l-5.6 46a4 4 0 0 1-4 3.5H47a4 4 0 0 1-4-3.5Z" fill="#c9813f" />
        <ellipse cx="60" cy="54" rx="22.4" ry="3.6" fill="#e0a468" />
        <path d="M47 62l3.4 34M60 62v34M73 62l-3.4 34" stroke="#fff" strokeOpacity=".3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div>
        <h2 id="sp-chai-title">Ask the chai about your preparation</h2>
        <p className="sp-leaf" role="status">{now === null ? 'Your glass is ready. Think of your weakest subject and tap the button.' : LEAVES[now]}</p>
        <button type="button" className="btn" onClick={pour}>{cups === 0 ? 'Read my chai' : cups < 5 ? 'Another cup' : 'One last cup, I promise'}</button>
        {cups >= 8 && <p className="sp-small">That is {cups} cups. The chai says go and revise now.</p>}
      </div>
    </section>
  )
}

const NEWS = [
  ['Bug found at 1 am, cleared by 3 am', 'The next one is giving its first attempt at 4 am.'],
  ['“This is my last cup”', 'Kitchen calls it a statement with extreme words. Hence incorrect.'],
  ['Green chutney or red chutney?', 'Both 1 and 2, say experts.'],
  ['Weather', 'Hot, with a little ginger. Good day for revision.'],
]

export function DailyKettle() {
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <section className="sp-wide" aria-labelledby="sp-news-title">
      <div className="sp-news">
        <header><h2 id="sp-news-title">The Daily Kettle</h2><p>{today}. Useful for Prelims, Mains and tea break.</p></header>
        <div className="sp-newsgrid">
          <article className="sp-lead">
            <h3>Chai is over! Joint sitting called, one member present</h3>
            <p>I moved a bill for one more cup. I also voted for it. It passed by simple majority, one out of one.</p>
            <p>Then I went out to buy milk. That is called implementation.</p>
          </article>
          {NEWS.map(([t, d]) => <article key={t}><h3>{t}</h3><p>{d}</p></article>)}
        </div>
        <footer>Corrected answer key: “five minutes more” should be read as “two hours”.</footer>
      </div>
    </section>
  )
}
