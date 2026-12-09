import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { polityModules } from '../data/polity-game-modules.js'
import { shuffle } from '../shuffle.js'

const ROUND_MS = 9000
const CONSTITUTION = 'https://cdnbbsr.s3waas.gov.in/s380537a945c7aaa788ccfcdf1b99b5d8f/uploads/2024/07/20240716890312078.pdf'

export default function PolityGame() {
  const [module, setModule] = useState(null)
  const [game, setGame] = useState(null)
  const active = game?.rounds[game.index]

  function start(chapter) {
    const rounds = shuffle(chapter.questions)
      .map((question) => ({ ...question, options: shuffle(question.options) }))
    setGame({ module, chapter, rounds, index: 0, score: 0, last: null })
  }

  function finishRound(picked) {
    setGame((current) => {
      if (current !== game) return current
      const correct = picked === active.number
      return {
        ...current, index: current.index + 1, score: current.score + (correct ? 10 : -5),
        last: { picked, correct, question: active },
      }
    })
  }

  return (
    <div className={`page polity-game${active ? ' polity-game--playing' : ''}`}>
      <header className="hero hero--sm">
        <p className="eyebrow"><Link to="/essentials/games">Games</Link></p>
        <h1 className="display">Polity Recall</h1>
      </header>
      {!module && (
        <>
          <p className="polity-game__rules">Catch the right bubble before it hits the excerpt. {ROUND_MS / 1000} seconds per question · +10 correct · −5 wrong or missed</p>
          <section className="polity-game__modules" aria-label="Polity Recall modules">
            {polityModules.map((module) => (
              <button type="button" key={module.id} className="polity-game__module" onClick={() => setModule(module)}>
                <strong>{module.name}</strong>
                <span>{module.description}</span>
              </button>
            ))}
          </section>
        </>
      )}
      {module && !game && (
        <>
          <div className="polity-game__bar">
            <h2>{module.name}</h2>
            <button className="link" type="button" onClick={() => setModule(null)}>All modules</button>
          </div>
          <section className="polity-game__modules" aria-label={`${module.name} chapters`}>
            {module.chapters.map((chapter) => (
              <button type="button" key={chapter.name} className="polity-game__module" onClick={() => start(chapter)}>
                <strong>{chapter.name}</strong>
                <span>{chapter.questions.length} questions</span>
              </button>
            ))}
          </section>
        </>
      )}
      {game && (
        <div className="polity-game__bar">
          <strong>{game.chapter.name}</strong>
          <button className="link" type="button" onClick={() => setGame(null)}>Chapters</button>
        </div>
      )}
      {active && <PolityRound key={game.index} question={active} game={game} onFinish={finishRound} />}
      {game && !active && (
        <div className="polity-game__setup">
          <h2>Final score</h2>
          <p>{game.score} / {game.rounds.length * 10} points</p>
          <RoundFeedback result={game.last} prefix={game.module.prefix} />
          <button type="button" className="btn btn--primary" onClick={() => start(game.chapter)}>Play again</button>
        </div>
      )}
    </div>
  )
}

function RoundFeedback({ result, prefix }) {
  return (
    <div className="polity-game__feedback" role="status">
      {result && (
        <>
          <strong data-result={result.correct ? 'correct' : 'wrong'}>
            {result.correct ? 'Correct · +10' : result.picked === null ? 'Time’s up · −5' : 'Incorrect · −5'}
          </strong>
          <a href={`${CONSTITUTION}#page=${result.question.page}`} target="_blank" rel="noreferrer" className="link"
            aria-label={`Official text for ${prefix} ${result.question.number}`.trim()}>
            {[prefix, result.question.number].filter(Boolean).join(' ')}
          </a>
        </>
      )}
    </div>
  )
}

function PolityRound({ question, game, onFinish }) {
  const deadline = useRef(0)
  const settled = useRef(false)
  const finish = useRef(onFinish)
  finish.current = onFinish

  useLayoutEffect(() => {
    deadline.current = performance.now() + ROUND_MS
    const timer = setTimeout(() => {
      if (settled.current) return
      settled.current = true
      finish.current(null)
    }, ROUND_MS)
    return () => clearTimeout(timer)
  }, [])

  function pick(number) {
    if (settled.current) return
    settled.current = true
    onFinish(performance.now() < deadline.current ? number : null)
  }

  return (
    <section className="polity-game__round" aria-label={game.module.name} style={{ '--fall-time': `${ROUND_MS}ms` }}>
      <div className="polity-game__stats">
        <span>Question {game.index + 1} of {game.rounds.length}</span>
        <strong>Score {game.score}</strong>
      </div>
      <RoundFeedback result={game.last} prefix={game.module.prefix} />
      <div className="polity-game__meter" aria-hidden="true"><div /></div>
      <div className="polity-game__field" role="group" aria-label="Falling choices">
        {question.options.map((number) => (
          <div key={number} className="polity-game__lane">
            <button type="button" className="polity-game__bubble" onClick={() => pick(number)}>
              {game.module.prefix && <span>{game.module.prefix}</span>}<strong>{number}</strong>
            </button>
          </div>
        ))}
      </div>
      <div className="polity-game__excerpt">
        <h2>{game.module.prompt}</h2>
        <blockquote>{question.quote}</blockquote>
      </div>
    </section>
  )
}
