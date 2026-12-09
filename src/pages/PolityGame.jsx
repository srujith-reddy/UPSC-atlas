import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import articles from '../data/polity-game.json'
import { shuffle } from '../shuffle.js'

const ROUND_MS = 18000
const QUESTIONS_PER_GAME = 10
const CONSTITUTION = 'https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf'

export default function PolityGame() {
  const [game, setGame] = useState(null)
  const active = game?.rounds[game.index]

  function start() {
    const rounds = shuffle(articles).slice(0, QUESTIONS_PER_GAME)
      .map((article) => ({ ...article, options: shuffle(article.options) }))
    setGame({ rounds, index: 0, score: 0 })
  }

  return (
    <div className="page polity-game">
      <header className="hero hero--sm">
        <p className="eyebrow"><Link to="/essentials/games">Games</Link></p>
        <h1 className="display">Polity Recall</h1>
      </header>
      {!game && (
        <div className="polity-game__setup">
          <p>Read the constitutional excerpt and pick its article number before the bubbles reach it.</p>
          <p>18 seconds per question. Correct +10. Wrong or missed −5.</p>
          <button type="button" className="btn btn--primary" onClick={start}>Start game</button>
        </div>
      )}
      {active && (
        <PolityRound key={active.number} article={active} index={game.index} total={game.rounds.length} score={game.score}
          onNext={(points) => setGame((current) => ({
            ...current, index: current.index + 1, score: current.score + points,
          }))} />
      )}
      {game && !active && (
        <div className="polity-game__setup" role="status">
          <h2>Final score</h2>
          <p>{game.score} / {game.rounds.length * 10} points</p>
          <button type="button" className="btn btn--primary" onClick={start}>Play again</button>
        </div>
      )}
    </div>
  )
}

function PolityRound({ article, index, total, score, onNext }) {
  const deadline = useRef(0)
  const [picked, setPicked] = useState(undefined)
  const finished = picked !== undefined
  const correct = picked === article.number
  const points = correct ? 10 : -5
  const feedback = useRef(null)

  useLayoutEffect(() => {
    deadline.current = performance.now() + ROUND_MS
    const timer = setTimeout(() => setPicked((choice) => choice === undefined ? null : choice), ROUND_MS)
    return () => clearTimeout(timer)
  }, [])

  useLayoutEffect(() => {
    if (finished) feedback.current?.focus()
  }, [finished])

  function pick(number) {
    setPicked((choice) => choice !== undefined ? choice : performance.now() < deadline.current ? number : null)
  }

  return (
    <section className="polity-game__round" aria-label="Article identification" style={{ '--fall-time': `${ROUND_MS}ms` }}>
      <div className="polity-game__stats">
        <span>Question {index + 1} of {total}</span>
        <strong>Score {score + (finished ? points : 0)}</strong>
      </div>
      <div className="polity-game__meter" aria-hidden="true"><div className={finished ? 'is-finished' : ''} /></div>
      <div className={`polity-game__field${finished ? ' is-finished' : ''}`} role="group" aria-label="Article choices">
        {article.options.map((number) => (
          <div key={number} className="polity-game__lane">
            <button type="button" className="polity-game__bubble"
              data-correct={finished && number === article.number ? 'true' : undefined}
              data-wrong={finished && number === picked && !correct ? 'true' : undefined}
              disabled={finished} onClick={() => pick(number)}>
              <span>Article</span><strong>{number}</strong>
            </button>
          </div>
        ))}
      </div>
      <div className="polity-game__excerpt">
        <h2>Which article is this?</h2>
        <blockquote>{article.quote}</blockquote>
      </div>
      {finished && (
        <div className="polity-game__result">
          <p role="status" ref={feedback} tabIndex={-1}>
            <strong>{correct ? 'Correct · +10' : picked === null ? 'Time’s up · −5' : 'Incorrect · −5'}</strong>
            <span>Article {article.number} · {article.title}</span>
          </p>
          <a href={`${CONSTITUTION}#page=${article.page}`} target="_blank" rel="noreferrer" className="link">Read the official text</a>
          <button type="button" className="btn btn--primary" onClick={() => onNext(points)}>
            {index + 1 === total ? 'See score' : 'Next question'}
          </button>
        </div>
      )}
    </section>
  )
}
