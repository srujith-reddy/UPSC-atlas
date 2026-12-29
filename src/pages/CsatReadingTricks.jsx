import { FRESH, useData } from '../getData.js'
import { Link } from 'react-router-dom'
import { questionPath } from '../pyqLinks.js'
import { hindiQuestion, say, tr } from './csatHindi/index.js'

// CSAT reading-comprehension tricks, each checked against the answer keys since 2011.
// Numbers from scripts/analyse_csat_tricks.py (public/data/pyq/csat-tricks.json).

const VERDICT = {
  works: { label: 'Use it', tone: 'good', group: 'use' },
  tiebreak: { label: 'Tie-breaker', tone: 'ok', group: 'use' },
  hint: { label: 'Just a hint', tone: 'warn', group: 'hint' },
  'too-few': { label: 'Too few to tell', tone: 'muted', group: 'hint' },
  fails: { label: 'Doesn’t work', tone: 'bad', group: 'skip' },
}
const GROUPS = [
  { id: 'use', title: 'Use these', hint: 'They do clearly better than not using a trick at all.' },
  { id: 'hint', title: 'Just hints', hint: 'They lean the right way, but too weakly or too rarely to trust on their own.' },
  { id: 'skip', title: 'Popular, but they don’t work', hint: 'The answer keys say these are no better than a blind guess.' },
]
const ORDER = ['works', 'tiebreak', 'hint', 'too-few', 'fails']
const FORM = { statements: 'Statement questions', options: 'One-sentence options', two: 'Two-statement codes' }

function numbers(t) {
  if (t.form === 'statements') {
    const what = t.predicts === 'valid' ? 'valid' : 'not valid'
    const hiWhat = t.predicts === 'valid' ? 'मान्य' : 'अमान्य'
    return say(
      <>{what[0].toUpperCase() + what.slice(1)} in <b>{t.held} of {t.n}</b> statements ({Math.round(t.rate)}%). Any statement: {Math.round(t.base)}% {what}.</>,
      <>ऐसे <b>{t.n} में से {t.held}</b> कथन {hiWhat} थे ({Math.round(t.rate)}%)। कुल मिलाकर {Math.round(t.base)}% कथन {hiWhat} होते हैं।</>,
    )
  }
  if (t.form === 'two') return say(<>The answer in <b>{t.held} of {t.n}</b> questions ({Math.round(t.rate)}%). Each code by chance: 25%.</>, <><b>{t.n} में से {t.held}</b> प्रश्नों में यही उत्तर था ({Math.round(t.rate)}%)। बिना सोचे चुनने पर हर कूट: 25%।</>)
  if (t.predicts === 'wrong') return say(<>Wrong in <b>{t.held} of {t.n}</b> options ({Math.round(t.rate)}%). Any option: 75% wrong.</>, <>ऐसे <b>{t.n} में से {t.held}</b> विकल्प गलत थे ({Math.round(t.rate)}%)। वैसे भी 75% विकल्प गलत होते हैं।</>)
  if (t.id === 'longest-option' || t.id === 'copies-passage') return say(<>Right in <b>{t.held} of {t.n}</b> questions ({Math.round(t.rate)}%). A blind pick: 25%.</>, <><b>{t.n} में से {t.held}</b> प्रश्नों में सही निकला ({Math.round(t.rate)}%)। बिना सोचे चुनने पर: 25%।</>)
  return say(<>Right in <b>{t.held} of {t.n}</b> such options ({Math.round(t.rate)}%). A blind pick: 25%.</>, <>ऐसे <b>{t.n} में से {t.held}</b> विकल्प सही थे ({Math.round(t.rate)}%)। बिना सोचे चुनने पर: 25%।</>)
}

// the example in UPSC's Hindi: an option by its letter, a statement from guide.json
function hindiExample(ex) {
  if (ex.letter) return hindiQuestion(ex.id)?.options['abcd'.indexOf(ex.letter)] || ex.text
  return tr(ex.text)
}

function Example({ t }) {
  const ex = t.example
  if (!ex) return null
  const path = questionPath(ex.id)
  const name = say(`${ex.year} Q${ex.num}`, `${ex.year} प्रश्न ${ex.num}`)
  const where = path ? <Link to={path}>{name}</Link> : name
  const text = hindiExample(ex)
  // did the trick call this example right?
  const held = t.form === 'statements' ? ex.valid === (t.predicts === 'valid') : (ex.letter === ex.answer) === (t.predicts === 'right')
  if (t.form === 'two') return <p className="cs__trk-ex">{say(<>{where}: the answer was “{text}”.</>, <>{where}: उत्तर था “{text}”।</>)}</p>
  if (t.form === 'statements') {
    return (
      <p className="cs__trk-ex">
        {where}: “{text}” <span className={held ? 'is-hit' : 'is-miss'}>{say(<>Key: {ex.valid ? 'valid' : 'not valid'}.</>, <>उत्तर कुंजी: {ex.valid ? 'मान्य' : 'अमान्य'}।</>)}</span>
        {!held && say(<> The trick would have got this one wrong.</>, <> यहाँ यह ट्रिक गलत निकलती।</>)}
      </p>
    )
  }
  const right = ex.letter === ex.answer
  return (
    <p className="cs__trk-ex">
      {where}, {say('option', 'विकल्प')} ({ex.letter}): “{text}” <span className={held ? 'is-hit' : 'is-miss'}>{right ? say('This was the answer.', 'यही उत्तर था।') : say(`Not the answer; that was (${ex.answer}).`, `यह उत्तर नहीं था; उत्तर (${ex.answer}) था।`)}</span>
      {!held && say(<> The trick would have misled you here.</>, <> यहाँ यह ट्रिक आपको भटका देती।</>)}
    </p>
  )
}

export default function CsatReadingTricks() {
  const [d, failed] = useData('/data/pyq/csat-tricks.json', FRESH)
  if (failed) return <section className="cs__sec" id="reading-tricks"><p className="empty">{say('The reading tricks could not be loaded. Reload to try again.', 'परिच्छेद की ट्रिक लोड नहीं हो सकीं। पेज दोबारा लोड करके देखें।')}</p></section>
  if (!d) return null
  const { meta, combined, statement_kinds: kinds } = d
  const tricks = [...d.tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || b.z - a.z)
  const neither = d.tricks.find((t) => t.id === 'neither')
  return (
    <section className="cs__sec" id="reading-tricks">
      <h2 className="cs__h2">{say('Reading tricks, tested on every passage', 'परिच्छेद की ट्रिक, हर परिच्छेद पर परखी हुई')}</h2>
      <p className="cs__sub">
        {say(
          <>We checked {d.tricks.length} common reading-comprehension tricks against the answer keys for {meta.questions} questions from {meta.years[0]} to {meta.years[1]}:
            {' '}{meta.sentence_questions} where you pick one sentence, and {meta.code_questions} where you judge numbered statements ({meta.statements} statements in all).
            About half of those statements ({Math.round(meta.valid_rate)}%) were valid, so a statement trick has to beat a coin toss; an option trick has to beat a blind pick (25%).</>,
          <>हमने परिच्छेद की {d.tricks.length} प्रचलित ट्रिक को {meta.years[0]} से {meta.years[1]} तक के {meta.questions} प्रश्नों की उत्तर कुंजी से मिलाकर जाँचा।
            {' '}इनमें {meta.sentence_questions} प्रश्नों में एक वाक्य चुनना था और {meta.code_questions} में क्रमांकित कथनों को परखना था (कुल {meta.statements} कथन)।
            इनमें से लगभग आधे कथन ({Math.round(meta.valid_rate)}%) मान्य थे। इसलिए कथन वाली ट्रिक तभी काम की है जब वह सिक्का उछालने से बेहतर निकले, और विकल्प वाली ट्रिक तब, जब वह बिना सोचे चुनने (25%) से बेहतर निकले।
            ये आँकड़े अंग्रेज़ी पेपर के शब्दों पर आधारित हैं।</>,
        )}
      </p>

      {GROUPS.map((g) => {
        const list = tricks.filter((t) => VERDICT[t.verdict].group === g.id)
        if (!list.length) return null
        return (
          <div key={g.id} className={`cs__trk-group cs__trk-group--${g.id}`}>
            <h3>{tr(g.title)}</h3>
            <p className="cs__tabhint">{tr(g.hint)}</p>
            <div className="cs__trk-list">
              {list.map((t) => {
                const v = VERDICT[t.verdict]
                const faded = t.faded && g.id !== 'skip'
                return (
                  <article key={t.id} className={`cs__trk cs__trk--${v.tone}`}>
                    <header>
                      <span className={`cs__chip cs__chip--${v.tone}`}>{tr(v.label)}</span>
                      <span className="cs__trk-form">{tr(FORM[t.form])}</span>
                    </header>
                    <p className="cs__trk-claim">{tr(t.claim)}</p>
                    <p className="cs__trk-num">{numbers(t)}</p>
                    {t.recent?.rate != null && (
                      <p className="cs__trk-recent">
                        {say(
                          <>Since {meta.recent_from}: {Math.round(t.recent.rate)}% against {Math.round(t.recent.base)}%{faded ? ', no better than chance. It worked in older papers, but not lately.' : '.'}</>,
                          <>{meta.recent_from} से अब तक: {Math.round(t.recent.rate)}%, जबकि सामान्य दर {Math.round(t.recent.base)}% है{faded ? ', यानी तुक्के से बेहतर नहीं। पुराने पेपरों में यह काम करती थी, हाल में नहीं।' : '।'}</>,
                        )}
                      </p>
                    )}
                    {t.id === 'neither' && t.codes && (
                      <p className="cs__trk-recent">
                        {say(
                          <>Answers: “Neither” {t.codes.neither}, “Both” {t.codes.both}, and one statement only {t.codes.one} (split between the two “only” codes).</>,
                          <>उत्तर: “न तो 1, न ही 2” {t.codes.neither} बार, “1 और 2 दोनों” {t.codes.both} बार, और केवल एक कथन {t.codes.one} बार (यह “केवल 1” और “केवल 2” में बँटा है)।</>,
                        )}
                      </p>
                    )}
                    <Example t={t} />
                  </article>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className="cs__take">
        <span>{say('In plain words', 'सरल शब्दों में')}</span>
        <p>
          {say(
            <>The strongest signal is the wording of a statement: extreme words (“only”, “all”, “must”, “cannot”) usually mean it goes beyond the passage, and careful words
              (“may”, “some”, “often”) usually mean it stays inside it. In sentence questions, cutting every option with an extreme or negative word and picking from
              the rest would be right {Math.round(combined.random_after)}% of the time instead of 25%, but it also cut the right answer in {combined.cut_answer} of {combined.questions} questions. Read the option before you cut it.</>,
            <>सबसे मज़बूत संकेत कथन की भाषा है। अतिवादी शब्द (“केवल”, “सभी”, “अवश्य”, “नहीं हो सकता”) हों तो कथन अक्सर परिच्छेद से आगे निकल जाता है। सँभले हुए शब्द
              (“सकता है”, “कुछ”, “प्रायः”) हों तो वह अक्सर परिच्छेद की सीमा में रहता है। एक वाक्य चुनने वाले प्रश्नों में अतिवादी या नकारात्मक शब्द वाले सभी विकल्प काटकर बाकी में से
              चुनें, तो 25% की जगह {Math.round(combined.random_after)}% बार सही होंगे। लेकिन इससे {combined.questions} में से {combined.cut_answer} प्रश्नों में सही उत्तर भी कट गया। इसलिए काटने से पहले विकल्प को पढ़ें।</>,
          )}
        </p>
        {kinds?.Assumption && kinds?.Inference && (
          <p>
            {say(
              <>Assumptions are rejected more often than inferences: {Math.round(kinds.Assumption.valid)}% of assumption statements were valid, against {Math.round(kinds.Inference.valid)}% of
                inferences{kinds.Implication ? ` and ${Math.round(kinds.Implication.valid)}% of implications` : ''}. That fits “Neither” being the most common answer
                {neither ? ` (${Math.round(neither.rate)}% of two-statement questions)` : ''}: don’t feel you must accept one.</>,
              <>पूर्वधारणा वाले कथन, अनुमान वाले कथनों से ज़्यादा बार अमान्य होते हैं: पूर्वधारणा के {Math.round(kinds.Assumption.valid)}% कथन मान्य थे, जबकि अनुमान के {Math.round(kinds.Inference.valid)}%
                {kinds.Implication ? ` और निहितार्थ के ${Math.round(kinds.Implication.valid)}%` : ''}। इसीलिए सबसे आम उत्तर “न तो 1, न ही 2” है
                {neither ? ` (दो कथन वाले ${Math.round(neither.rate)}% प्रश्नों में)` : ''}। यह न मानें कि कम से कम एक कथन को सही मानना ही है।</>,
            )}
          </p>
        )}
        <p>{say('Whether an option copies the passage, how long it is, or whether it says “should” tells you nothing. Judge what it claims, not how it looks.', 'विकल्प परिच्छेद के शब्द दोहराता है या नहीं, कितना लंबा है, या उसमें “चाहिए” है या नहीं, इससे कुछ पता नहीं चलता। यह परखें कि वह कहता क्या है, न कि दिखता कैसा है।')}</p>
      </div>
      <p className="cs__note">
        {say(
          <>Only official keys are used, plus the provisional key for the latest year; {meta.skipped_editorial} older questions with editorial answers are left out.</>,
          <>केवल आधिकारिक उत्तर कुंजियाँ ली गई हैं, और सबसे नए वर्ष की अनंतिम कुंजी। जिन {meta.skipped_editorial} पुराने प्रश्नों के उत्तर आधिकारिक नहीं हैं, वे छोड़ दिए गए हैं।</>,
        )}
      </p>
    </section>
  )
}
