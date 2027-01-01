import { useState } from 'react'

// Jokes about the exam, the chai and the builder: never about people who do not pay.
const LEAVES = [
  'You will open YouTube for one Polity lecture. You will come back after two hours, with no Polity.',
  'You will remove three options correctly. Then you will doubt the fourth one.',
  'You will change a right answer to a wrong one. Trust your first answer today.',
  'You will make a new timetable. From Monday, as always.',
  'Someone at home will ask, “How many hours did you study?” Your phone’s screen time knows the truth.',
  'A relative will ask, “Result kab hai?” Smile and pass the biscuits.',
  'You will save one more PDF. It will meet the other 400 in your downloads.',
  'You will revise Fundamental Rights again. DPSP is still waiting for its turn.',
  'You will read a full page and remember nothing. Read it once more, this happens to everyone.',
  'Today’s newspaper will join yesterday’s newspaper. Both are unread.',
  'You will sit to study at 6:00. It is 6:07 now, so you will start at 7:00.',
  'You will feel you know nothing one day before the mock. Then you will score better than last time.',
  'Your friend will say, “I have not studied anything.” Your friend has finished two revisions.',
  'You will read “consider the following statements” and your heart will beat faster. Breathe, you know this one.',
  'You will take a 10 minute nap. Good morning in advance.',
  'You will forget what you read last week. That is not failure, that is why revision exists.',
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
        <h2 id="sp-chai-title">What does your chai say today?</h2>
        <p className="sp-leaf" role="status">{now === null ? 'Your glass is ready. Tap the button to see how your study day will go.' : LEAVES[now]}</p>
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
