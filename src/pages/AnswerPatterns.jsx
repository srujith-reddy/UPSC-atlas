import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { pyqQuestionLink } from '../pyqLinks.js'
import Spinner from '../Spinner.jsx'
import { FRESH, useData } from '../getData.js'
import { lineIn, optionIn, say, subjectIn } from './tricksHindi/index.js'

// Which option was right, how often: answer letters, statement combinations, the 2022+ "how many" options and the
// Statement-I / II format. Numbers from scripts/analyse_answers.py (public/data/pyq/answer-patterns.json).

const LETTERS = ['a', 'b', 'c', 'd']
const FORMATS = [
  ['single', 'Single answer', 'एक उत्तर'], ['statements', 'Which statements', 'कौन-से कथन'], ['pairs', 'Which pairs', 'कौन-से युग्म'],
  ['how-many', 'How many', 'कितने सही'], ['statement-i-ii', 'Assertion–Reason', 'अभिकथन–कारण'],
]
const formatsIn = () => FORMATS.map(([k, en, hi]) => [k, say(en, hi)])
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : 0)
const sum = (xs) => xs.reduce((s, x) => s + x, 0)

export default function AnswerPatterns() {
  const [d, error] = useData('/data/pyq/answer-patterns.json', FRESH)
  if (error) return <p className="empty">{say('The answer patterns could not be loaded. Reload to try again.', 'उत्तरों के आँकड़े लोड नहीं हो सके। पेज दोबारा लोड करके देखें।')}</p>
  if (!d) return <Spinner label={say('Loading answer patterns…', 'उत्तरों के आँकड़े लोड हो रहे हैं…')} />
  const { letters } = d
  const total = sum(letters.overall)
  const top = letters.overall.indexOf(Math.max(...letters.overall))
  const c3 = d.combos['3']
  const c4 = d.combos['4']
  const c2 = d.combos['2']
  const hm = d.howmany
  const si = d.statement_i_ii
  const siTotal = sum(si.two.map(([, n]) => n))
  const hm4 = hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only two')
  return (
    <div className="ap">
      <p className="tk__sub">{say(<>We sorted every answer in {d.meta.questions.toLocaleString('en-IN')} GS questions ({d.meta.years[0]}–{d.meta.years[1]}) by question type.
        These rules won’t replace knowing the answer, but when you’re stuck between two options they tip the odds your way.</>, <>हमने सामान्य अध्ययन के {d.meta.questions.toLocaleString('en-IN')} प्रश्नों ({d.meta.years[0]}–{d.meta.years[1]}) के हर उत्तर को प्रश्न के प्रकार के हिसाब से छाँटा।
        ये नियम उत्तर जानने की जगह नहीं ले सकते, पर दो विकल्पों में अटके हों, तो संभावना आपकी ओर कर देते हैं।</>)}</p>

      <div className="ap__rules">
        <Rule big={`${pct(c3.correct_count[2][1], c3.questions)}%`} title={say('Three statements? Usually two are right.', 'तीन कथन? अक्सर दो सही होते हैं।')}
          text={say(`Exactly two were correct in ${c3.correct_count[2][1]} of ${c3.questions} questions. None correct: just ${c3.correct_count[0][1]} times. But this doesn’t help you finish: once you know one statement is wrong, “the other two are right” was the answer only ${d.one_wrong.right} of ${d.one_wrong.n} times, hardly better than guessing among what is left (${Math.round(d.one_wrong.chance)}%).`, `${c3.questions} में से ${c3.correct_count[2][1]} प्रश्नों में ठीक दो कथन सही थे। एक भी सही नहीं: सिर्फ़ ${c3.correct_count[0][1]} बार। पर इससे उत्तर पूरा नहीं मिलता: एक कथन गलत पता चल जाए, तो “बाकी दो सही हैं” ${d.one_wrong.n} में से सिर्फ़ ${d.one_wrong.right} बार उत्तर था, यानी बचे हुओं में तुक्का लगाने (${Math.round(d.one_wrong.chance)}%) से बस ज़रा-सा बेहतर।`)}
          ex={d.examples?.three_two} />
        <Rule big={`${pct(c4.correct_count[2][1] + c4.correct_count[3][1], c4.questions)}%`} title={say('Four statements? Two or three are right.', 'चार कथन? दो या तीन सही होते हैं।')}
          text={say(`All four correct happened ${c4.correct_count[4][1]} times in ${c4.questions}; none correct, never. Be wary of “1 only” and “all four”: both won less often than a random pick when they were offered.`, `${c4.questions} में से ${c4.correct_count[4][1]} बार चारों सही थे; एक भी सही नहीं, ऐसा कभी नहीं हुआ। “केवल 1” और “चारों” से सँभलकर रहें: जब ये विकल्प दिए गए, तो दोनों तुक्के से भी कम बार सही निकले।`)}
          ex={d.examples?.four_mid} />
        {hm4 && <Rule big={`${hm4.rate}%`} title={say('“How many” with four items? Bet on “Only two”.', '“कितने” और चार बातें? “केवल दो” पर दाँव लगाएँ।')}
          text={say(`It was the answer ${hm4.right} times in ${hm4.offered}. “Only one” won just ${hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only one')?.right ?? 0} times.`, `${hm4.offered} में से ${hm4.right} बार यही उत्तर था। “केवल एक” सिर्फ़ ${hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only one')?.right ?? 0} बार सही था।`)}
          ex={d.examples?.hm4_two} />}
        <Rule big={`${siTotal - (si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0)}/${siTotal}`} title={say('Assertion and Reason both look right? The Reason explains it.', 'अभिकथन और कारण दोनों सही लगें? तो कारण उसकी व्याख्या करता है।')}
          text={say(`In assertion–reason questions, Statement I is the assertion and Statement II the reason. “Both correct, but the reason does not explain the assertion” was the answer only ${si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} times in ${siTotal}. The other three answers came up about equally often, so check both statements.`, `ऐसे प्रश्नों में कथन I अभिकथन (दावा) है और कथन II उसका कारण। “दोनों सही हैं, पर कारण अभिकथन की व्याख्या नहीं करता” ${siTotal} में से सिर्फ़ ${si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} बार उत्तर था। बाकी तीनों उत्तर लगभग बराबर बार आए, इसलिए दोनों कथन परखें।`)}
          ex={d.examples?.si_explains} />
        <Rule big={`${pct(c2.rows.find((r) => r.option === 'Both 1 and 2')?.right, c2.questions)}%`} title={say('Two statements? “Both” wins, slightly.', 'दो कथन? “दोनों” थोड़ा आगे है।')}
          text={say(`“Both 1 and 2” was right most often; “1 only” least (${pct(c2.rows.find((r) => r.option === '1 only')?.right, c2.questions)}%). A small lean, only for a true coin-toss.`, `“1 और 2 दोनों” सबसे ज़्यादा बार सही था; “केवल 1” सबसे कम (${pct(c2.rows.find((r) => r.option === '1 only')?.right, c2.questions)}%)। झुकाव छोटा है, इसे तभी देखें जब सचमुच सिक्का उछालने की नौबत हो।`)}
          ex={d.examples?.two_both} />
        <Rule big="25%" title={say('Don’t count letters.', 'अक्षर न गिनें।')}
          text={say(`Each letter is the answer about a quarter of the time, and a question repeats the previous answer’s letter exactly 25% of the time. Five (c)s in a row means nothing; don’t change an answer to “balance” them.`, `हर अक्षर करीब एक-चौथाई बार उत्तर होता है, और पिछले प्रश्न वाला अक्षर ठीक 25% बार दोहराया जाता है। लगातार पाँच (c) आने का कोई मतलब नहीं; “बराबरी” करने के लिए उत्तर न बदलें।`)} />
      </div>

      <details className="ap__all">
        <summary>{say('See all the charts and numbers', 'सारे चार्ट और आँकड़े देखें')}</summary>

      <nav className="ap__toc" aria-label={say('Sections', 'हिस्से')}>
        <a href="#ap-letters">{say('Answer letters', 'उत्तर के अक्षर')}</a><a href="#ap-two">{say('2 statements', '2 कथन')}</a><a href="#ap-three">{say('3 statements', '3 कथन')}</a>
        <a href="#ap-four">{say('4 statements', '4 कथन')}</a><a href="#ap-howmany">{say('How many (2022+)', 'कितने सही (2022 से)')}</a><a href="#ap-si">{say('Assertion–Reason', 'अभिकथन–कारण')}</a><a href="#ap-formats">{say('Formats by year', 'वर्षवार प्रकार')}</a>
      </nav>

      {/* ------------------------------------------------------------ letters */}
      <section className="ap__sec" id="ap-letters">
        <h2 className="tk__h2">{say('Which letter was right', 'कौन-सा अक्षर सही था')}</h2>
        <div className="ap__tiles">
          <Tile big={`(${LETTERS[top]}) ${pct(letters.overall[top], total)}%`} text={say(`(${LETTERS[top]}) was the answer most often. Each letter would get 25% if spread perfectly evenly.`, `(${LETTERS[top]}) सबसे ज़्यादा बार उत्तर था। सब बिलकुल बराबर होते, तो हर अक्षर 25% पर होता।`)} />
          <Tile big={`${letters.same_as_previous.rate}%`} text={say(`Answers that repeat the previous question’s letter: exactly what you’d expect if the letters were random (25%). The letter sequence is random.`, `जिन उत्तरों में पिछले प्रश्न वाला अक्षर दोहराया गया: ठीक उतने ही जितने संयोग से होते (25%)। अक्षरों का क्रम संयोग है।`)} />
          <Tile big={Math.max(...letters.longest_run.map((r) => r.run))} text={say('Longest run of one letter in a row (2022). Runs of 4 or 5 happen every year, so do not change an answer to break a streak.', 'एक ही अक्षर लगातार सबसे ज़्यादा इतनी बार आया (2022)। लगातार 4 या 5 हर साल आते हैं, इसलिए सिलसिला तोड़ने के लिए उत्तर न बदलें।')} />
        </div>
        <Takeaway>{say(<>Overall the letters are close to even, and the sequence follows no pattern: never pick a letter because “there have been too many (c)s”.
          The real skews come from the format, not the letter: in “how many” questions (b) wins because (b) is usually “Only two”, and
          assertion–reason (Statement I / II) answers are rarely (b), where UPSC puts “both correct, but the reason does not explain the assertion”. Read the option, not the letter.</>, <>कुल मिलाकर अक्षर लगभग बराबर हैं और क्रम में कोई ढर्रा नहीं है: कोई अक्षर इसलिए न चुनें कि “(c) बहुत आ चुके”।
          असली फ़र्क अक्षर से नहीं, प्रश्न के रूप से आता है: “कितने” वाले प्रश्नों में (b) इसलिए जीतता है कि वहाँ आमतौर पर “केवल दो” होता है, और
          अभिकथन–कारण (कथन I / II) वाले प्रश्नों में उत्तर शायद ही कभी (b) होता है, क्योंकि UPSC वहाँ “दोनों सही हैं, पर कारण व्याख्या नहीं करता” रखता है। अक्षर नहीं, विकल्प पढ़ें।</>)}</Takeaway>
        <Legend items={LETTERS.map((l, k) => [`(${l})`, `var(--ap-${k + 1})`])} />
        <h3 className="ap__h3">{say('By question format', 'प्रश्न के प्रकार के हिसाब से')}</h3>
        <StackRows rows={letters.by_format.map((r) => ({ label: formatsIn().find((f) => f[0] === r.format)?.[1] || r.format, n: r.n }))} />
        <h3 className="ap__h3">{say('Year by year', 'वर्ष-दर-वर्ष')}</h3>
        <Heatmap rows={letters.by_year.map((r) => ({ label: r.year, n: r.n }))} total={{ label: say('All years', 'सभी वर्ष'), n: letters.overall }} />
        <h3 className="ap__h3">{say('By subject', 'विषय के हिसाब से')}</h3>
        <SubjectLetters letters={letters} />
      </section>

      {/* ------------------------------------------------------------ 2 statements */}
      <section className="ap__sec" id="ap-two">
        <h2 className="tk__h2">{say('Two statements: 1 only, 2 only, both or neither', 'दो कथन: केवल 1, केवल 2, दोनों या कोई नहीं')}</h2>
        <p className="tk__sub">{say(<>{c2.questions} questions. All four options are always offered, so a random pick would be right 25% of the time.</>, <>{c2.questions} प्रश्न। चारों विकल्प हमेशा दिए जाते हैं, इसलिए तुक्का 25% बार सही होता।</>)}</p>
        <WinRows rows={c2.rows} />
        <Takeaway>{say(<>“Both 1 and 2” wins most ({pct(c2.rows.find((r) => r.option === 'Both 1 and 2')?.right, c2.questions)}%) and “1 only” least.
          The lean is mild: if you are sure one statement is correct and truly cannot judge the other, “both” is the slightly better bet.</>, <>“1 और 2 दोनों” सबसे ज़्यादा बार जीतता है ({pct(c2.rows.find((r) => r.option === 'Both 1 and 2')?.right, c2.questions)}%) और “केवल 1” सबसे कम।
          झुकाव हल्का है: एक कथन पक्का सही पता हो और दूसरे का कुछ भी अंदाज़ा न हो, तो “दोनों” थोड़ा बेहतर दाँव है।</>)}</Takeaway>
      </section>

      {/* ------------------------------------------------------------ 3 statements */}
      <section className="ap__sec" id="ap-three">
        <h2 className="tk__h2">{say('Three statements: which combination was right', 'तीन कथन: कौन-सा मेल सही था')}</h2>
        <CountDist title={say('How many of the three statements were correct', 'तीन में से कितने कथन सही थे')} rows={c3.correct_count} n={c3.questions} />
        <Takeaway>{say(<>Two of three statements were correct in {pct(c3.correct_count[2][1], c3.questions)}% of questions; none correct in only {c3.correct_count[0][1]} of {c3.questions}.
          Knowing that one is wrong doesn’t settle the other two: “the other two” was the answer {d.one_wrong.right} of {d.one_wrong.n} times, against {Math.round(d.one_wrong.chance)}% for a random pick among the options left.
          “None of them” is rarely the answer because it is rarely offered; when it is, it wins about as often as any other option, so don’t rule it out.</>, <>{pct(c3.correct_count[2][1], c3.questions)}% प्रश्नों में तीन में से दो कथन सही थे; एक भी सही नहीं, ऐसा {c3.questions} में से सिर्फ़ {c3.correct_count[0][1]} में हुआ।
          एक कथन गलत पता होने से बाकी दो तय नहीं हो जाते: “बाकी दो” {d.one_wrong.n} में से {d.one_wrong.right} बार उत्तर था, जबकि बचे हुए विकल्पों में तुक्का {Math.round(d.one_wrong.chance)}% बार लगता।
          “कोई नहीं” शायद ही कभी उत्तर होता है, क्योंकि वह विकल्प कम ही दिया जाता है; जब दिया जाता है, तो किसी भी दूसरे विकल्प जितनी बार जीतता है, इसलिए उसे यूँ ही न काटें।</>)}</Takeaway>
        <h3 className="ap__h3">{say('Each option: how often offered, how often right', 'हर विकल्प: कितनी बार दिया गया, कितनी बार सही')}</h3>
        <WinRows rows={c3.rows} />
        <p className="tk__note">{say('The win rate counts only the questions where that option was offered. “2 only” is offered less often but wins more often when it is.', 'जीत की दर सिर्फ़ उन प्रश्नों से निकाली गई है जिनमें वह विकल्प दिया गया था। “केवल 2” कम बार दिया जाता है, पर जब दिया जाता है तब ज़्यादा जीतता है।')}</p>
        <h3 className="ap__h3">{say('Where “all of them” sits, and how it did', '“सभी” वाला विकल्प कहाँ बैठता है, और कैसा रहा')}</h3>
        <div className="ap__pos">
          {d.all_position.filter((r) => r.offered >= 10).map((r) => (
            <div key={r.letter}><b>({r.letter})</b> {say(`offered ${r.offered} times, right ${r.right} times`, `${r.offered} बार दिया गया, ${r.right} बार सही`)} <strong>{r.rate}%</strong></div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ 4 statements */}
      <section className="ap__sec" id="ap-four">
        <h2 className="tk__h2">{say('Four statements', 'चार कथन')}</h2>
        <CountDist title={say('How many of the four statements were correct', 'चार में से कितने कथन सही थे')} rows={c4.correct_count} n={c4.questions} />
        <Takeaway>{say(<>With four statements, two or three are correct {pct(c4.correct_count[2][1] + c4.correct_count[3][1], c4.questions)}% of the time. All four correct happened
          {' '}{c4.correct_count[4][1]} times in {c4.questions}; none correct never.</>, <>चार कथन हों, तो {pct(c4.correct_count[2][1] + c4.correct_count[3][1], c4.questions)}% बार दो या तीन सही होते हैं। चारों सही {c4.questions} में से
          {' '}{c4.correct_count[4][1]} बार हुए; एक भी सही नहीं, ऐसा कभी नहीं।</>)}</Takeaway>
        <h3 className="ap__h3">{say('The options that came up most', 'सबसे ज़्यादा आने वाले विकल्प')}</h3>
        <WinRows rows={c4.rows.filter((r) => r.offered >= 15).slice(0, 10)} />
      </section>

      {/* ------------------------------------------------------------ how many */}
      <section className="ap__sec" id="ap-howmany">
        <h2 className="tk__h2">{say('“How many of the above are correct?” (2022 on)', '“उपर्युक्त में से कितने सही हैं?” (2022 से)')}</h2>
        <p className="tk__sub">{say(<>UPSC moved to “Only one / Only two / All / None” options in 2022 and used them heavily in 2023. {hm.questions} such questions so far.</>, <>UPSC ने 2022 में “केवल एक / केवल दो / सभी / कोई नहीं” वाले विकल्प शुरू किए और 2023 में इनका खूब इस्तेमाल किया। अब तक ऐसे {hm.questions} प्रश्न आए हैं।</>)}</p>
        {hm.by_items.filter((b) => b.questions >= 10).map((b) => (
          <div key={b.items} className="ap__block">
            <h3 className="ap__h3">{b.items} {say('statements or pairs', 'कथन या युग्म')} <small>{b.questions} {say('questions', 'प्रश्न')}</small></h3>
            <WinRows rows={b.rows} />
          </div>
        ))}
        <Takeaway>{say(<>With four items, “Only two” was right in {pct(hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only two')?.right, hm.by_items.find((b) => b.items === 4)?.questions)}%
          {' '}of questions, more than twice what a random pick gets (25%). With three items, “Only two” still leads, and “Only one” is the weakest. When stuck between two counts, the middle count is the better bet.</>, <>चार बातें हों, तो {pct(hm.by_items.find((b) => b.items === 4)?.rows.find((r) => r.option === 'Only two')?.right, hm.by_items.find((b) => b.items === 4)?.questions)}%
          {' '}प्रश्नों में “केवल दो” सही था, यानी तुक्के (25%) से दोगुने से भी ज़्यादा। तीन बातें हों, तब भी “केवल दो” आगे है और “केवल एक” सबसे पीछे। दो गिनतियों में अटकें, तो बीच वाली गिनती बेहतर दाँव है।</>)}</Takeaway>
        <p className="tk__note">{say('Five-item “how many” questions are too few to chart (5 so far; “Only three” was right in 4).', 'पाँच बातों वाले “कितने” प्रश्न चार्ट के लिए बहुत कम हैं (अब तक 5; 4 में “केवल तीन” सही था)।')}</p>
        <h3 className="ap__h3">{say('The right answer, year by year', 'सही उत्तर, वर्ष-दर-वर्ष')}</h3>
        <YearStack rows={hm.by_year} />
      </section>

      {/* ------------------------------------------------------------ statement I / II */}
      <section className="ap__sec" id="ap-si">
        <h2 className="tk__h2">{say('Assertion–Reason: Statement I / Statement II (2023 on)', 'अभिकथन–कारण: कथन I / कथन II (2023 से)')}</h2>
        <p className="tk__sub">{say(<>{siTotal} questions. UPSC calls them Statement I and Statement II, but they work like assertion and reason: Statement I is the <b>assertion</b> (a claim),
          Statement II the <b>reason</b> (offered as its explanation). You judge whether each is correct, and whether the reason explains the assertion.</>, <>{siTotal} प्रश्न। UPSC इन्हें कथन I और कथन II कहता है, पर ये अभिकथन और कारण की तरह काम करते हैं: कथन I <b>अभिकथन</b> है (एक दावा),
          और कथन II उसका <b>कारण</b> (व्याख्या के रूप में दिया गया)। आपको तय करना है कि दोनों सही हैं या नहीं, और कारण अभिकथन की व्याख्या करता है या नहीं।</>)}</p>
        <WinRows rows={si.two.map(([option, right]) => ({ option: arLabel(option), right, offered: siTotal, rate: pct(right, siTotal) }))} />
        <Takeaway>{say(<>“Both correct, but the reason does not explain the assertion” was the answer only {si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} times in {siTotal}.
          When the assertion and the reason both look correct, UPSC almost always means the reason explains the assertion. The other three answers
          came up {si.two.filter((x) => !x[0].startsWith('Both correct, II does not')).map((x) => x[1]).join(', ')} times, too close to favour one: the error is planted in the reason about as often as in the assertion.</>, <>“दोनों सही हैं, पर कारण अभिकथन की व्याख्या नहीं करता” {siTotal} में से सिर्फ़ {si.two.find((x) => x[0].startsWith('Both correct, II does not'))?.[1] ?? 0} बार उत्तर था।
          अभिकथन और कारण दोनों सही लगें, तो UPSC का मतलब लगभग हमेशा यही होता है कि कारण अभिकथन की व्याख्या करता है। बाकी तीनों उत्तर
          {' '}{si.two.filter((x) => !x[0].startsWith('Both correct, II does not')).map((x) => x[1]).join(', ')} बार आए, यानी इतने पास-पास कि किसी एक की ओर नहीं झुका जा सकता: गलती कारण में लगभग उतनी ही बार रखी जाती है जितनी अभिकथन में।</>)}</Takeaway>
        {si.three.length > 0 && (
          <>
            <h3 className="ap__h3">{say('With a Statement III: one assertion, two reasons (2024–25)', 'कथन III के साथ: एक अभिकथन, दो कारण (2024–25)')}</h3>
            <WinRows rows={si.three.map(([option, right]) => ({ option: arLabel(option), right, offered: sum(si.three.map((x) => x[1])), rate: pct(right, sum(si.three.map((x) => x[1]))) }))} />
          </>
        )}
        {si.two_by_year?.length > 1 && <SiByYear si={si} latest={d.meta.years[1]} />}
      </section>

      {/* ------------------------------------------------------------ formats */}
      <section className="ap__sec" id="ap-formats">
        <h2 className="tk__h2">{say('How the paper’s formats changed', 'पेपर में प्रश्नों के प्रकार कैसे बदले')}</h2>
        <Legend items={formatsIn().map(([, l], k) => [l, `var(--ap-${k + 1})`])} />
        <FormatColumns rows={d.formats_by_year} />
        <Takeaway>{say(<>2023 was the year of “how many” questions ({d.formats_by_year.find((r) => r.year === 2023)?.['how-many']} of 100). By 2026 the paper had swung back
          to classic “which statements” questions. Practise both formats.</>, <>2023 “कितने” वाले प्रश्नों का साल था (100 में से {d.formats_by_year.find((r) => r.year === 2023)?.['how-many']})। 2026 तक पेपर वापस पुराने “कौन-से कथन सही हैं” वाले प्रश्नों पर लौट आया। दोनों का अभ्यास करें।</>)}</Takeaway>
      </section>
      </details>
    </div>
  )
}

// assertion–reason (Statement I / II) option labels, with the assertion / reason names added
const AR = {
  'I incorrect, II correct': ['Assertion (I) wrong, reason (II) correct', 'अभिकथन (I) गलत, कारण (II) सही'],
  'I correct, II incorrect': ['Assertion (I) correct, reason (II) wrong', 'अभिकथन (I) सही, कारण (II) गलत'],
  'Both correct, II explains I': ['Both correct, reason (II) explains assertion (I)', 'दोनों सही, कारण (II) अभिकथन (I) की व्याख्या करता है'],
  'Both correct, II does not explain I': ['Both correct, reason (II) does not explain assertion (I)', 'दोनों सही, पर कारण (II) अभिकथन (I) की व्याख्या नहीं करता'],
  'II and III correct, both explain I': ['Both reasons (II, III) correct, both explain the assertion (I)', 'दोनों कारण (II, III) सही, दोनों अभिकथन (I) की व्याख्या करते हैं'],
  'Only one of II and III correct, and it explains I': ['One reason correct, and it explains the assertion (I)', 'एक कारण सही, और वह अभिकथन (I) की व्याख्या करता है'],
  'II and III correct, only one explains I': ['Both reasons correct, only one explains the assertion (I)', 'दोनों कारण सही, सिर्फ़ एक अभिकथन (I) की व्याख्या करता है'],
}
const arLabel = (o) => (AR[o] ? say(...AR[o]) : o)

// Statement I / II options are long sentences: say them briefly
function shortAnswer(a) {
  const o = a.toLowerCase().replace(/-/g, ' ')
  if (/^both statement i and statement ii are correct/.test(o)) return /not|does not/.test(o.split('correct')[1] || '') ? say('both correct, the reason (II) does not explain the assertion (I)', AR['Both correct, II does not explain I'][1]) : say('both correct, the reason (II) explains the assertion (I)', AR['Both correct, II explains I'][1])
  if (/statement i is (not correct|incorrect)/.test(o)) return say('assertion (I) wrong, reason (II) correct', AR['I incorrect, II correct'][1])
  if (/statement i is correct but/.test(o)) return say('assertion (I) correct, reason (II) wrong', AR['I correct, II incorrect'][1])
  const text = optionIn(a)
  return text.length > 60 ? `${text.slice(0, 58)}…` : text
}

const cutAt = (x, n) => (x.length > n ? `${x.slice(0, n - 2)}…` : x)
function Rule({ big, title, text, ex }) {
  return (
    <article className="ap__rule">
      <b className="ap__rule-big">{String(big).replace(/(\d+\.\d+)%/, (_, x) => `${Math.round(x)}%`)}</b>
      <h3>{title}</h3>
      <p>{text}</p>
      {ex?.length > 0 && (
        <div className="ap__rule-ex">
          <span>{say('For example', 'जैसे')}</span>
          <ul>{ex.slice(0, 2).map((e) => (
            <li key={e.q}>
              <Link to={pyqQuestionLink(e.q)}>{e.year} {say('Q', 'प्रश्न ')}{Number(e.q.split('-').pop())}</Link>{' '}
              {cutAt(lineIn(e.q, e.line), 110)} <em>{say('Answer:', 'उत्तर:')} {shortAnswer(e.answer)}</em>
            </li>
          ))}</ul>
        </div>
      )}
    </article>
  )
}

function Tile({ big, text }) {
  return <div className="ap__tile"><b>{big}</b><span>{text}</span></div>
}

function Takeaway({ children }) {
  return <p className="ap__take"><span>{say('In plain words', 'सरल शब्दों में')}</span>{children}</p>
}

function Legend({ items }) {
  return (
    <div className="ap__legend">
      {items.map(([label, color]) => <span key={label}><i style={{ background: color }} />{label}</span>)}
    </div>
  )
}

// 100% stacked rows, one per format; segment labels when wide enough
function StackRows({ rows }) {
  return (
    <div className="ap__stack">
      {rows.map((r) => {
        const t = sum(r.n)
        return (
          <div key={r.label} className="ap__stack-row">
            <span className="ap__stack-label">{r.label} <small>{t}</small></span>
            <div className="ap__stack-bar">
              {r.n.map((v, k) => (
                <span key={k} style={{ width: `${(100 * v) / t}%`, background: `var(--ap-${k + 1})` }}
                  title={`(${LETTERS[k]}): ${v} of ${t} (${pct(v, t)}%)`}>
                  {(100 * v) / t >= 11 && <em>{Math.round((100 * v) / t)}%</em>}
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// rows x letters; cell shade = share of that row (one hue, light to dark)
// subject x letter, for all questions or one kind at a time: statement questions and single-answer questions lean differently,
// and the all-questions view hides it (history statement questions lean to (b); history single-answer ones don't)
const SUBJECT_VIEWS = [['all', 'All questions', 'सभी प्रश्न'], ['statements', 'Statement questions', 'कथनों वाले प्रश्न'], ['single', 'Single answer', 'एक उत्तर वाले']]
function SubjectLetters({ letters }) {
  const [view, setView] = useState('all')
  const sf = letters.by_subject_format
  const rows = view === 'all' || !sf ? letters.by_subject : sf[view]
  const hist = sf?.statements?.find((r) => r.subject === 'History (all four)')
  const histSingle = sf?.single?.find((r) => r.subject === 'History (all four)')
  const share = (r, k) => Math.round((100 * r.n[k]) / sum(r.n))
  return (
    <>
      {sf && (
        <div className="tkl__sbs-tabs" role="tablist" aria-label={say('Which questions', 'कौन-से प्रश्न')}>
          {SUBJECT_VIEWS.map(([id, label, hindi]) => (
            <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)}>{say(label, hindi)}</button>
          ))}
        </div>
      )}
      <Heatmap rows={rows.map((r) => ({ label: `${subjectIn(r.subject)} (${sum(r.n)})`, n: r.n }))} share />
      {view === 'statements' && hist && (
        <Takeaway>{say(<>History statement questions lean hard to (b): {share(hist, 1)}% across {sum(hist.n)} questions, against {share(hist, 0)}% for (a) and {share(hist, 3)}% for (d).
          That comes from how UPSC orders the codes (the middle-sized combination usually sits at (b)), so read it as “expect a middle-sized answer”, and use the letter only as a last tie-break.
          Science &amp; Tech leans the other way, to (c) and (d), where “all of them” usually sits.</>, <>इतिहास में कथनों वाले प्रश्न साफ़ तौर पर (b) की ओर झुकते हैं: {sum(hist.n)} प्रश्नों में {share(hist, 1)}%, जबकि (a) {share(hist, 0)}% और (d) {share(hist, 3)}%।
          इसकी वजह यह है कि UPSC कूट किस क्रम में रखता है (बीच के आकार का मेल अक्सर (b) पर होता है)। इसलिए इसे “बीच के आकार का उत्तर सोचें” की तरह पढ़ें, और अक्षर को सबसे आखिर में देखें।
          विज्ञान एवं प्रौद्योगिकी उलटी ओर, (c) और (d) की तरफ़ झुकता है, जहाँ अक्सर “सभी” वाला विकल्प होता है।</>)}</Takeaway>
      )}
      {view === 'single' && histSingle && (
        <Takeaway>{say(<>Single-answer questions have no letter worth betting on in any subject: history’s (b) lean disappears here ({share(histSingle, 1)}% across {sum(histSingle.n)} questions).
          Rule out an option instead; that is worth far more than any letter.</>, <>एक उत्तर वाले प्रश्नों में किसी भी विषय में कोई अक्षर दाँव के लायक नहीं है: इतिहास का (b) वाला झुकाव यहाँ गायब हो जाता है ({sum(histSingle.n)} प्रश्नों में {share(histSingle, 1)}%)।
          इसके बजाय कोई विकल्प काटें; वह किसी भी अक्षर से कहीं ज़्यादा काम का है।</>)}</Takeaway>
      )}
    </>
  )
}

// Assertion-Reason (two statements), year by year: which answer UPSC favoured has changed
const SI_SHORT = {
  'Both correct, II explains I': ['Both right, explains', 'दोनों सही, व्याख्या करता है'], 'Both correct, II does not explain I': ['Both right, doesn’t explain', 'दोनों सही, व्याख्या नहीं'],
  'I correct, II incorrect': ['Assertion right, reason wrong', 'अभिकथन सही, कारण गलत'], 'I incorrect, II correct': ['Assertion wrong, reason right', 'अभिकथन गलत, कारण सही'],
}
const siShort = (k) => (SI_SHORT[k] ? say(...SI_SHORT[k]) : k)
function SiByYear({ si, latest }) {
  const rows = si.two_by_year
  const top = (r) => si.two_order[r.n.indexOf(Math.max(...r.n))]
  const last = rows[rows.length - 1]
  return (
    <>
      <h3 className="ap__h3">{say('Year by year (two statements)', 'वर्ष-दर-वर्ष (दो कथन)')}</h3>
      <Heatmap rows={rows.map((r) => ({ label: `${r.year} (${sum(r.n)})`, n: r.n }))} cols={si.two_order.map(siShort)} />
      <Takeaway>
        {say(<>The favourite answer has kept changing:{' '}
        {rows.map((r, k) => (
          <Fragment key={r.year}>{k > 0 && (k === rows.length - 1 ? ', then ' : ', ')}“{siShort(top(r)).toLowerCase()}” in {r.year} ({Math.max(...r.n)} of {sum(r.n)})</Fragment>
        ))}.
        The one steady pattern: “both right, but the reason doesn’t explain” has almost never been the answer. With so few questions a year, don’t bet on any one year’s favourite.
        {last.year < latest && <> There were none after {last.year}.</>}</>, <>सबसे ज़्यादा बार आने वाला उत्तर हर साल बदलता रहा है:{' '}
        {rows.map((r, k) => (
          <Fragment key={r.year}>{k > 0 && (k === rows.length - 1 ? ', फिर ' : ', ')}{r.year} में “{siShort(top(r))}” ({sum(r.n)} में से {Math.max(...r.n)})</Fragment>
        ))}।
        एक ही बात टिकी रही: “दोनों सही, पर कारण व्याख्या नहीं करता” लगभग कभी उत्तर नहीं रहा। हर साल प्रश्न इतने कम हैं कि किसी एक साल के पसंदीदा उत्तर पर दाँव न लगाएँ।
        {last.year < latest && <> {last.year} के बाद ऐसा कोई प्रश्न नहीं आया।</>}</>)}
      </Takeaway>
    </>
  )
}

function Heatmap({ rows, total, share, cols }) {
  const all = total ? [...rows, { ...total, total: true }] : rows
  return (
    <div className="ap__heat" role="table">
      <div className="ap__heat-row ap__heat-row--head" role="row">
        <span role="columnheader" />{(cols || LETTERS.map((l) => `(${l})`)).map((l) => <span key={l} role="columnheader">{l}</span>)}
      </div>
      {all.map((r) => {
        const t = sum(r.n)
        const m = Math.max(...r.n)
        return (
          <div key={r.label} className={`ap__heat-row${r.total ? ' is-total' : ''}`} role="row">
            <span role="rowheader">{r.label}</span>
            {r.n.map((v, k) => {
              const s = v / t
              // shade from 18% share (lightest) to 36% (darkest)
              const a = Math.max(0, Math.min(1, (s - 0.16) / 0.2))
              return (
                <span key={k} role="cell" className={v === m ? 'is-max' : ''} title={`${r.label}, ${cols ? cols[k] : `(${LETTERS[k]})`}: ${v} of ${t} (${pct(v, t)}%)`}
                  style={{ background: `color-mix(in srgb, var(--ap-seq) ${Math.round(12 + a * 70)}%, transparent)` }}>
                  {share ? `${Math.round(100 * s)}%` : v}
                </span>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

// horizontal win-rate bars with the 25% chance line
function WinRows({ rows: all }) {
  // options offered fewer than 5 times say nothing; one scale (0-60%) for every chart so bars compare across charts
  const rows = all.filter((r) => r.offered >= 5)
  const max = Math.max(60, ...rows.map((r) => r.rate || 0))
  const best = Math.max(...rows.map((r) => (r.offered >= 10 ? r.rate || 0 : 0)))
  return (
    <div className="ap__win">
      <div className="ap__win-axis" aria-hidden="true">
        <span style={{ left: `${(25 / max) * 100}%` }}>{say('random pick 25%', 'तुक्का 25%')}</span>
      </div>
      {rows.map((r) => (
        <div key={r.option} className={`ap__win-row${r.rate === best && r.offered >= 10 ? ' is-best' : ''}`}>
          <span className="ap__win-label">{optionIn(r.option)}</span>
          <div className="ap__win-track" title={say(`${r.option}: right ${r.right} of ${r.offered} times offered`, `${optionIn(r.option)}: ${r.offered} में से ${r.right} बार सही`)}>
            <span className="ap__win-bar" style={{ width: `${((r.rate || 0) / max) * 100}%` }} />
            <span className="ap__win-chance" style={{ left: `${(25 / max) * 100}%` }} />
          </div>
          <span className="ap__win-val"><b>{r.rate ?? 0}%</b> <small>{say(`${r.right} of ${r.offered}`, `${r.offered} में से ${r.right}`)}</small></span>
        </div>
      ))}
    </div>
  )
}

function CountDist({ title, rows, n }) {
  const max = Math.max(...rows.map(([, c]) => c))
  return (
    <div className="ap__dist">
      <h3 className="ap__h3">{title} <small>{n} {say('questions', 'प्रश्न')}</small></h3>
      <div className="ap__dist-cols">
        {rows.map(([k, c]) => (
          <div key={k} className="ap__dist-col" title={say(`${k} correct: ${c} questions (${pct(c, n)}%)`, `${k} सही: ${c} प्रश्न (${pct(c, n)}%)`)}>
            <em>{pct(c, n)}%</em>
            <span style={{ height: `${(c / max) * 100}%` }} className={c === max ? 'is-max' : ''} />
            <b>{k === rows.length - 1 ? say(`All ${k}`, `सभी ${k}`) : k === 0 ? say('None', 'कोई नहीं') : say(`${k} correct`, `${k} सही`)}</b>
          </div>
        ))}
      </div>
    </div>
  )
}

const HM_ORDER = ['None', 'Only one', 'Only two', 'Only three', 'Only four', 'All']
function YearStack({ rows }) {
  return (
    <>
      <Legend items={HM_ORDER.slice(0, 4).concat('All').filter((x, i, a) => a.indexOf(x) === i).map((l, k) => [optionIn(l), `var(--ap-${k + 1})`])} />
      <div className="ap__stack">
        {rows.map((r) => {
          const m = Object.fromEntries(r.right)
          const parts = ['None', 'Only one', 'Only two', 'Only three', 'All'].map((k) => m[k] || 0)
          const four = m['Only four'] || 0
          if (four) parts[3] += four
          return (
            <div key={r.year} className="ap__stack-row">
              <span className="ap__stack-label">{r.year} <small>{r.total}</small></span>
              <div className="ap__stack-bar">
                {parts.map((v, k) => v > 0 && (
                  <span key={k} style={{ width: `${(100 * v) / r.total}%`, background: `var(--ap-${k + 1})` }}
                    title={say(`${r.year}: ${['None', 'Only one', 'Only two', 'Only three (or four)', 'All'][k]} was right ${v} of ${r.total}`, `${r.year}: “${['कोई नहीं', 'केवल एक', 'केवल दो', 'केवल तीन (या चार)', 'सभी'][k]}” ${r.total} में से ${v} बार सही`)}>
                    {(100 * v) / r.total >= 12 && <em>{v}</em>}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <p className="tk__note">{say('“Only three” includes 3 questions in 2025 where the answer was “Only four”.', '“केवल तीन” में 2025 के वे 3 प्रश्न भी हैं जिनमें उत्तर “केवल चार” था।')}</p>
    </>
  )
}

function FormatColumns({ rows }) {
  return (
    <div className="ap__cols" role="img" aria-label={say('Question formats in each year', 'हर वर्ष में प्रश्नों के प्रकार')}>
      {rows.map((r) => {
        const t = sum(FORMATS.map(([k]) => r[k] || 0))
        return (
          <div key={r.year} className="ap__col" title={formatsIn().map(([k, l]) => `${l}: ${r[k] || 0}`).join('\n')}>
            <div className="ap__col-bar">
              {FORMATS.map(([k], i) => (r[k] ? <span key={k} style={{ height: `${(100 * r[k]) / t}%`, background: `var(--ap-${i + 1})` }} /> : null))}
            </div>
            <b>{String(r.year).slice(2)}</b>
          </div>
        )
      })}
    </div>
  )
}
