import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigationType } from 'react-router-dom'
import { pyqQuestionLink } from '../pyqLinks.js'
import { useHistoryView } from '../useRouteScroll.js'
import Spinner from '../Spinner.jsx'
import { FRESH, getData, useData } from '../getData.js'
import { QuestionTable, noteMistake } from './Pyq.jsx'
import AnswerPatterns from './AnswerPatterns.jsx'
import { hindiQuestion, inHindi, isHindi, lineIn, loadHindiQuestions, marksIn, say, setTricksLang, subjectIn, titleIn, useTricksLang } from './tricksHindi/index.js'
import './tricks.css'

// Prelims elimination tricks, each tested against every CSE Prelims GS question since 2011.
// The numbers come from scripts/analyse_tricks.py (public/data/pyq/tricks.json).

// plain-words verdicts; `group` decides which tab a trick sits in
const VERDICT = {
  strong: { hi: { label: 'इस्तेमाल करें', text: 'ज़्यादातर बार सही निकलती है।' }, label: 'Use it', tone: 'good', group: 'use', text: 'Works most of the time.' },
  useful: { hi: { label: 'दो में अटकें, तब', text: 'चूकने से ज़्यादा बार सही निकलती है। जब दो विकल्पों में अटके हों, तब लगाएँ।' }, label: 'Tie-breaker', tone: 'ok', group: 'use', text: 'Works more often than not. Use it when you’re stuck between two options.' },
  signal: { hi: { label: 'सिर्फ़ इशारा', text: 'ट्रिक न लगाने से बेहतर है, फिर भी कम से कम आधी बार चूकती है। सिर्फ़ इसके भरोसे कोई विकल्प न काटें।' }, label: 'Just a hint', tone: 'warn', group: 'careful', text: 'It beats not using a trick, but it still fails at least half the time. Don’t cut an option on this alone.' },
  weak: { hi: { label: 'आखिरी सहारा', text: 'इससे कोई असली फ़ायदा नहीं होता। इसकी वजह से विकल्प न काटें।' }, label: 'Last resort', tone: 'muted', group: 'skip', text: 'No real gain over not using it. Don’t cut an option because of this.' },
  fails: { hi: { label: 'उलटा असर', text: 'इसके बिना आप बेहतर करेंगे। इससे बचें।' }, label: 'Backfires', tone: 'bad', group: 'skip', text: 'You’d do better without it. Avoid it.' },
  'too-few': { hi: { label: 'ज़्यादा जोखिम', text: 'UPSC ने यह तरीका इतना कम इस्तेमाल किया है कि भरोसा नहीं किया जा सकता। जहाँ आँकड़े अच्छे दिखते हैं, वहाँ भी वजह दो-चार प्रश्नों का संयोग हो सकती है। इस पर टिकना जुआ है।' }, label: 'High risk', tone: 'risk', group: 'unclear', text: 'UPSC has used this pattern too rarely to trust. Even where the numbers look good, a few lucky questions could explain them, so leaning on it is a gamble.' },
}
const verdictOf = (v) => { const d = VERDICT[v] || VERDICT.weak; return isHindi() ? { ...d, ...d.hi } : d }
const ORDER = ['strong', 'useful', 'signal', 'weak', 'fails', 'too-few']
const TABS = [
  { id: 'use', hi: { label: 'इन्हें इस्तेमाल करें', hint: 'ये ट्रिक न लगाने की तुलना में साफ़ तौर पर बेहतर हैं।' }, label: 'Use these', hint: 'They do clearly better than not using a trick at all.' },
  { id: 'careful', hi: { label: 'सावधानी से', hint: 'ज़्यादा से ज़्यादा एक इशारा। सिर्फ़ इनके भरोसे विकल्प न काटें।' }, label: 'Be careful', hint: 'A hint at best. Don’t cut options on these alone.' },
  { id: 'skip', hi: { label: 'आखिरी सहारा', hint: 'ये मशहूर हैं, पर उत्तर कुंजियों में इनसे कोई असली फ़ायदा नहीं दिखता। कुछ ने हाल के पेपरों में काम करना बंद कर दिया है, और जिन पर “उलटा असर” लिखा है, वे ट्रिक न लगाने से भी खराब हैं।' }, label: 'Last resort', hint: 'Popular, but the answer keys show no real gain from them, some have stopped working in recent papers, and the ones marked “Backfires” do worse than not using a trick.' },
  { id: 'unclear', hi: { label: 'ज़्यादा जोखिम', hint: 'UPSC ने इन्हें इतना कम इस्तेमाल किया है कि फ़ैसला नहीं हो सकता, या ये हाल की किसी एक आदत पर टिकी हैं, या हाल में कमज़ोर पड़ी हैं। कुछ अच्छी दिखती हैं, पर वह संयोग हो सकता है। इन्हें लगाना जुआ है।' }, label: 'High risk', hint: 'UPSC has used these too rarely to judge, or they rest on one recent habit or have got weaker lately. Some look good, but that could be luck. Using them is a gamble.' },
]
const tabsIn = () => (isHindi() ? TABS.map((x) => ({ ...x, ...x.hi })) : TABS)
const groupName = (id) => tabsIn().find((x) => x.id === id).label
const SOURCE = (t) => (t.found ? say('Found in the data', 'आँकड़ों में मिली') : say('Common trick', 'प्रचलित ट्रिक'))
const LETTER = ['a', 'b', 'c', 'd']
const qn = (n) => (n === 1 ? 'question' : 'questions')
// too few to trust: a trick that came up fewer than 20 times, or fewer than 15 times in one subject. Every section fades these the same way.
const FEW = 20
const FEW_IN_SUBJECT = 15
const isFew = (t) => t.n > 0 && t.n < FEW
const times = (n) => (n === 1 ? 'time' : 'times')

export default function Tricks() {
  const { hi, failed } = useTricksLang()
  const [data, error] = useData('/data/pyq/tricks.json', FRESH)
  // The tab and any open popup (step by step, practice) belong to this history entry, so Back from a question
  // link brings the page back exactly as it was, popup and step included (the page's scroll is restored by App).
  const [tab, setTab] = useHistoryView('tricks-tab', 'use', true)
  const [by, setBy] = useHistoryView('tricks-by', 'result', true)
  const [subject, setSubject] = useHistoryView('tricks-subject', null, true)
  // null | { kind: 'walk', id, step } | { kind: 'practice' | 'newp', id, idx, cut, shown } | { kind: 'mixed', idx, cut, shown }
  const [open, setOpen] = useHistoryView('tricks-open', null)
  const returning = useNavigationType() === 'POP' && (window.history.state?.idx ?? 0) > 0
  // a link to #trick-<id> opens the tab that trick is in
  useEffect(() => {
    if (!data) return
    const id = decodeURIComponent(window.location.hash.replace('#trick-', ''))
    const t = data.tricks.find((x) => x.id === id)
    if (t) {
      setBy('result')
      setTab(VERDICT[t.verdict].group)
      if (!returning) setTimeout(() => document.getElementById(`trick-${id}`)?.scrollIntoView({ block: 'start' }), 50)
    }
  }, [data]) // eslint-disable-line react-hooks/exhaustive-deps
  if (error) return <div className="page"><p className="empty">{say('The tricks could not be loaded. Reload to try again.', 'ट्रिक लोड नहीं हो सकीं। पेज दोबारा लोड करके देखें।')}</p></div>
  if (!data) return <div className="page"><Spinner label={say('Loading the tricks…', 'ट्रिक लोड हो रही हैं…')} /></div>
  const { meta } = data
  const tricks = data.tricks.map(inHindi)
  const sorted = [...tricks].sort((a, b) => ORDER.indexOf(a.verdict) - ORDER.indexOf(b.verdict) || (b.rate ?? 0) - (a.rate ?? 0))
  const inTab = (id) => sorted.filter((t) => VERDICT[t.verdict].group === id)
  const shown = inTab(tab)
  const guessWrong = Math.round(100 - meta.base_true)
  const ext = tricks.find((t) => t.id === 'extremes')
  const rng = tricks.find((t) => t.id === 'range-data')
  const practiceTrick = open?.kind === 'practice' ? tricks.find((t) => t.id === open.id) : null
  const practiceNew = open?.kind === 'newp' ? data.new.find((x) => x.id === open.id) : null
  const cardProps = (t) => ({
    t, tricks, onPractise: () => setOpen({ kind: 'practice', id: t.id, idx: 0 }),
    walk: open?.kind === 'walk' && open.id === t.id ? open : null,
    setWalk: (w) => setOpen(w ? { kind: 'walk', id: t.id, step: 0, ...w } : null),
  })
  return (
    <div className="page tk tk--lite" lang={hi ? 'hi' : undefined}>
      <section className="hero hero--sm">
        <div className="tkl__lang"><p className="eyebrow"><Link to="/prelims">{say('Prelims', 'प्रारंभिक परीक्षा')}</Link> · {say('Elimination tricks', 'विकल्प काटने की ट्रिक')}</p>
          <button type="button" className="lang-btn" lang={hi ? 'en' : 'hi'} onClick={() => setTricksLang(hi ? 'en' : 'hi')}
            title={hi ? 'Show this page in English' : 'यह पेज हिंदी में देखें'}>{hi ? 'English' : 'हिंदी'}</button></div>
        {failed && <p className="auth__msg auth__msg--error" role="alert">The Hindi version could not be loaded. Check your connection and try again. हिंदी लोड नहीं हो सकी, दोबारा कोशिश करें।</p>}
        <h1 className="display">{say('Which Prelims tricks actually work?', 'प्रीलिम्स की कौन-सी ट्रिक सच में काम करती हैं?')}</h1>
        <p className="lede">{say(<>We took {tricks.length} popular guessing tricks and checked each one against every UPSC answer key from {meta.years[0]} to {meta.years[1]}.
          Here’s what holds up, what doesn’t, and PYQs to practise on.</>, <>हमने तुक्का लगाने की {tricks.length} मशहूर ट्रिक लीं और हर एक को {meta.years[0]} से {meta.years[1]} तक की UPSC की हर उत्तर कुंजी से मिलाकर जाँचा।
          यहाँ देखें कि कौन-सी टिकती है, कौन-सी नहीं, और अभ्यास के लिए PYQ।</>)}</p>
        <div className="tkl__stats">
          <span><b>{meta.questions.toLocaleString('en-IN')}</b> {say('PYQs checked', 'PYQ जाँचे')}</span>
          <span><b>{inTab('use').length}</b> {say('tricks that work', 'काम करती हैं')}</span>
          <span><b>{inTab('careful').length}</b> {say(inTab('careful').length === 1 ? 'just a hint' : 'just hints', 'सिर्फ़ इशारा')}</span>
          <span><b>{inTab('skip').length}</b> {say('last resorts', 'आखिरी सहारा')}</span>
          <span><b>{inTab('unclear').length}</b> {say('high risk', 'ज़्यादा जोखिम')}</span>
        </div>
      </section>

      <section className="tkl__know" aria-label={say('How to read the scores', 'स्कोर कैसे पढ़ें')}>
        <h2>{say('How to read the scores', 'स्कोर कैसे पढ़ें')}</h2>
        <div className="tkl__hundred">
          <div className="tkl__dots" role="img" aria-label={say(`100 statements: ${Math.round(meta.base_true)} true, ${guessWrong} false`, `100 कथन: ${Math.round(meta.base_true)} सही, ${guessWrong} गलत`)}>
            {Array.from({ length: 100 }, (_, k) => <i key={k} className={k < Math.round(meta.base_true) ? 'is-t' : 'is-f'} />)}
          </div>
          <div>
            <p>{say(<>We checked {meta.statements.toLocaleString('en-IN')} statements in UPSC Prelims papers from 2011 to 2026, every one whose answer key tells you if it is true or false, and found
              that <b className="is-t">{Math.round(meta.base_true)}% are true</b> and <b className="is-f">{guessWrong}% are false</b>. Picture it as 100 statements:
              about {Math.round(meta.base_true)} true, {guessWrong} false.</>, <>हमने 2011 से 2026 तक के UPSC प्रीलिम्स के {meta.statements.toLocaleString('en-IN')} कथन जाँचे, यानी वे सभी जिनके सही या गलत होने का पता उत्तर कुंजी से चलता है। इनमें से
              {' '}<b className="is-t">{Math.round(meta.base_true)}% सही</b> और <b className="is-f">{guessWrong}% गलत</b> निकले। इसे 100 कथनों की तरह सोचें: करीब {Math.round(meta.base_true)} सही, {guessWrong} गलत।</>)}</p>
            <p>{say(<>Now say you knew nothing and simply called <i>every</i> statement false. You’d be right on the {guessWrong} false ones: <b>{guessWrong}%</b>.
              That’s the number to beat. A “this is false” trick is only useful if it’s right <b>more than {guessWrong}%</b> of the time.</>, <>अब मान लें कि आपको कुछ नहीं आता और आप <i>हर</i> कथन को गलत कह देते हैं। तब आप उन {guessWrong} गलत कथनों पर सही होंगे, यानी <b>{guessWrong}%</b>।
              यही वह संख्या है जिसे हराना है। “यह गलत है” बताने वाली ट्रिक तभी काम की है जब वह <b>{guessWrong}% से ज़्यादा</b> बार सही निकले।</>)}</p>
            <p>{say(<>The same goes the other way: calling every statement true gets you {Math.round(meta.base_true)}%, so a “this is true” trick has to beat {Math.round(meta.base_true)}%.
              And for tricks that pick one option out of four, picking any option at random is right 25% of the time, so they have to beat 25%.</>, <>उलटी तरफ़ भी यही बात है: हर कथन को सही कह दें, तो {Math.round(meta.base_true)}% बार सही होंगे। इसलिए “यह सही है” बताने वाली ट्रिक को {Math.round(meta.base_true)}% से ऊपर जाना होगा।
              और जो ट्रिक चार में से एक विकल्प चुनती है, उसे 25% से ऊपर जाना होगा, क्योंकि कोई भी विकल्प बिना सोचे चुनें तो 25% बार सही होता है।</>)}</p>
            <p className="tkl__itself">{say(<><b>This is a trick in itself.</b> When you have no idea about a statement and no other trick applies, lean towards <b>true</b>.
              You’ll be right about {Math.round(meta.base_true / 10)} times in 10. This is for judging one statement. It is not a reason to mark “all of them are correct”:
              calling every statement true picks the answer only {Math.round(data.combine?.knowledge?.fill?.by_known?.[0]?.true?.chance ?? 25)}% of the time, the same as a blind guess.</>, <><b>यह अपने आप में एक ट्रिक है।</b> किसी कथन के बारे में कुछ न पता हो और कोई दूसरी ट्रिक भी न लगे, तो <b>सही</b> की ओर झुकें।
              10 में से करीब {Math.round(meta.base_true / 10)} बार सही होंगे। यह एक अकेले कथन को परखने के लिए है। इसे “सभी सही हैं” चुनने की वजह न बनाएँ:
              हर कथन को सही मान लेने से उत्तर सिर्फ़ {Math.round(data.combine?.knowledge?.fill?.by_known?.[0]?.true?.chance ?? 25)}% बार मिलता है, यानी तुक्के जितना ही।</>)}</p>
            <p className="tkl__know-small">{say(<>On each card, <b>“without the trick”</b> is the number that trick has to beat. It changes from card to card because each trick is
              measured against its own group: “false” tricks against {guessWrong}%, “true” tricks against {Math.round(meta.base_true)}%, tricks used on one
              subject against that subject’s own share (for example, Polity statements are true a little less often), and option-picking tricks against 25%.
              Tap “Why?” on any card to see where its number comes from.</>, <>हर कार्ड पर <b>“ट्रिक के बिना”</b> वह संख्या है जिसे उस ट्रिक को हराना है। यह हर कार्ड पर अलग है, क्योंकि हर ट्रिक की तुलना उसके अपने समूह से होती है:
              “गलत” बताने वाली ट्रिक की {guessWrong}% से, “सही” बताने वाली की {Math.round(meta.base_true)}% से, किसी एक विषय की ट्रिक की उसी विषय के अनुपात से (जैसे राजव्यवस्था के कथन थोड़े कम बार सही होते हैं),
              और विकल्प चुनने वाली ट्रिक की 25% से। यह संख्या कहाँ से आई, यह देखने के लिए कार्ड पर “ट्रिक के बिना … क्यों?” दबाएँ।</>)}</p>
          </div>
        </div>
        <div className="tkl__know-ex">
          {ext && (
            <div className="is-good">
              <span className="tkl__know-mark" aria-hidden>✓</span>
              <p>{say(<><b>A trick that works:</b> “Statements that leave no room for an exception (<i>only</i>, <i>all</i>, <i>never</i>) are false.” Out of {ext.n} such statements,
                {' '}{ext.held} really were false ({Math.round(ext.rate)}%). That beats the {guessWrong}% you’d get calling everything false, so use it.</>, <><b>काम करने वाली ट्रिक:</b> “जो कथन कोई अपवाद न छोड़े (<i>केवल</i>, <i>सभी</i>, <i>कभी नहीं</i>), वह गलत होता है।” ऐसे {ext.n} कथनों में से {ext.held} सचमुच गलत थे ({Math.round(ext.rate)}%)।
                यह हर कथन को गलत कहने के {guessWrong}% से बेहतर है, इसलिए इसे लगाएँ।</>)}</p>
            </div>
          )}
          {rng && (
            <div className="is-bad">
              <span className="tkl__know-mark" aria-hidden>✗</span>
              <p>{say(<><b>A trick that doesn’t:</b> “Statements with <i>about</i> or <i>up to</i> are true.” Only {Math.round(rng.rate)}% of them were true,
                {' '}while {Math.round(meta.base_true)}% of all statements are true anyway. The trick does worse than not using it, so skip it.</>, <><b>काम न करने वाली ट्रिक:</b> “<i>लगभग</i> या <i>से अधिक</i> वाला कथन सही होता है।” ऐसे सिर्फ़ {Math.round(rng.rate)}% कथन सही थे, जबकि
                {' '}{Math.round(meta.base_true)}% कथन वैसे ही सही होते हैं। यह ट्रिक न लगाने से भी खराब है, इसलिए छोड़ दें।</>)}</p>
            </div>
          )}
        </div>
        <p className="tkl__know-small">{say('No trick is right every time. Use them only when you’re stuck between two options, never against what you actually know.', 'कोई ट्रिक हर बार सही नहीं होती। इन्हें तभी लगाएँ जब दो विकल्पों में अटके हों; जो बात आप सचमुच जानते हैं, उसके खिलाफ़ कभी नहीं।')}</p>
      </section>

      {!hi && (
        <section className="tkl__know" aria-label="Look for the idea">
          <h2>Look for the idea, not the word</h2>
          <p>“No virus can infect bacteria” has no <i>only</i>, <i>all</i> or <i>never</i> in it, but it leaves no room for an exception, so the same trick applies.
            For tricks like this one we read each full statement with the answers hidden, and scored it by what it claims. The words on a card are the usual signs of the idea, not the whole of it.</p>
        </section>
      )}

      {hi && (
        <section className="tkl__know" aria-label="हिंदी पेपर के लिए">
          <h2>हिंदी पेपर में शब्द नहीं, भाव पकड़ें</h2>
          <p>ज़्यादातर ट्रिक अंग्रेज़ी के शब्दों से पहचानी जाती हैं (only, may, steadily)। UPSC हिंदी में वही बात अलग-अलग शब्दों में लिखता है, इसलिए शब्द रटने से काम नहीं चलता।
            हर कार्ड पर पहले यह दिया है कि ट्रिक <b>क्यों</b> काम करती है, फिर यह कि वही बात <b>हिंदी पेपर में</b> कैसे दिखती है।</p>
          <ul className="tkl__rules">
            <li><b>असली सवाल एक ही है:</b> क्या इसका कोई अपवाद या दूसरा विकल्प हो सकता है? कथन अपवाद की गुंजाइश न छोड़े, तो गलत की ओर झुकें। गुंजाइश छोड़े, तो सही की ओर।</li>
            <li><b>“सकता है” से धोखा न खाएँ।</b> “कुछ लोग ऐसा कर सकते हैं” नरम है। “केवल सरकार ऐसा कर सकती है” और “ऐसा नहीं किया जा सकता” कड़े दावे हैं, जबकि तीनों में “सकता” है।</li>
            <li><b>“ही” हर बार “केवल” नहीं होता।</b> “हाल ही में” और “साथ ही” में वह कोई सीमा नहीं बाँधता।</li>
            <li><b>“सतत” के दो मतलब हैं।</b> “सतत वृद्धि” यानी लगातार बढ़ना, और वहाँ शक करें। “सतत विकास” यानी टिकाऊ विकास, और वहाँ यह ट्रिक नहीं लगती।</li>
            <li><b>विकल्प गिनने वाली ट्रिक</b> भाषा पर नहीं टिकीं, इसलिए दोनों भाषाओं में एक जैसी चलती हैं।</li>
          </ul>
          <p className="tkl__know-small"><b>स्कोर कैसे बने:</b> भाव वाली ट्रिक (जैसे “कोई अपवाद न छोड़े”, “गुंजाइश छोड़े”, “किसने बनाया”) के लिए हर पूरा कथन पढ़कर देखा गया कि वह क्या दावा करता है, और उस समय उत्तर छिपे थे।
            भाव दोनों भाषाओं में एक ही है, इसलिए कार्ड का बड़ा स्कोर भी एक ही है। “हिंदी पेपर में” के नीचे की सूची अलग चीज़ है: वह बताती है कि सिर्फ़ वह हिंदी शब्द देखकर चलें तो कितनी बार सही होंगे।</p>
        </section>
      )}

      <div className="tkl__view" role="tablist" aria-label={say('How to list the tricks', 'ट्रिक की सूची का तरीका')} id="tricks">
        <button type="button" role="tab" aria-selected={by === 'result'} onClick={() => setBy('result')}>{say('By result', 'नतीजे के हिसाब से')}</button>
        <button type="button" role="tab" aria-selected={by === 'subject'} onClick={() => setBy('subject')}>{say('By subject', 'विषय के हिसाब से')}</button>
      </div>
      {by === 'result' ? (
        <>
          <div className="tkl__tabs" role="tablist" aria-label={say('Tricks by result', 'नतीजे के हिसाब से ट्रिक')}>
            {tabsIn().map((x) => (
              <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className={`tkl__tab tkl__tab--${x.id}`} onClick={() => setTab(x.id)}>
                {x.label} <span>{inTab(x.id).length}</span>
              </button>
            ))}
          </div>
          <p className="tkl__tabhint">{tabsIn().find((x) => x.id === tab).hint}</p>
          <div className="tkl__grid" role="tabpanel">
            {shown.map((t) => <TrickCard key={t.id} {...cardProps(t)} />)}
          </div>
          {(() => {
            // at the end of a section, go straight to the next one (none after the last)
            const next = tabsIn().slice(TABS.findIndex((x) => x.id === tab) + 1).find((x) => inTab(x.id).length)
            return next && (
              <div className="tkl__nexttab">
                <button type="button" className="btn btn--primary" onClick={() => {
                  setTab(next.id)
                  document.getElementById('tricks')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}>
                  {say('Next section:', 'अगला हिस्सा:')} {next.label} <span aria-hidden="true">→</span>
                </button>
              </div>
            )
          })()}
        </>
      ) : (
        <BySubject data={data} tricks={tricks} sorted={sorted} subject={subject} setSubject={setSubject} cardProps={cardProps} />
      )}

      {data.combine && <Combine c={data.combine} tricks={tricks} />}
      {data.combine?.marks && <Marks m={data.combine.marks} sorted={sorted} />}
      {data.combine?.knowledge && <Knowledge k={data.combine.knowledge} use={data.combine.marks?.groups?.use?.cut?.per10} />}
      {data.combine?.knowledge?.feel && <Feel f={data.combine.knowledge.feel} />}
      {data.tone && <Tone t={data.tone} />}
      <IfUpscChanges ext={ext} scoreByYear={data.combine?.score_by_year} base={meta.base_true} />

      <section className="tkl__final" id="practice">
        <div>
          <h2 className="tk__h2">{say('Try them on real PYQs', 'असली PYQ पर आज़माएँ')}</h2>
          <p className="tk__sub">{say(<>{data.final.length} past questions where a working trick gets you to the answer, or close. See what the trick says, cross out options,
            then reveal the answer. If you narrow it to one option and it’s wrong, it goes to your mistakes notebook in Notes.</>, <>{data.final.length} पुराने प्रश्न, जिनमें कोई काम की ट्रिक आपको उत्तर तक या उसके पास पहुँचाती है। देखें कि ट्रिक क्या कहती है, विकल्प काटें,
            फिर उत्तर खोलें। आपने एक ही विकल्प छोड़ा और वह गलत निकला, तो प्रश्न Notes में आपकी गलतियों की कॉपी में चला जाएगा।</>)}</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setOpen({ kind: 'mixed', idx: 0 })}>{say(<>Start {data.final.length} questions</>, <>{data.final.length} प्रश्न शुरू करें</>)}</button>
      </section>

      <h2 className="tk__h2" id="answers">{say('Which option is usually right?', 'कौन-सा विकल्प अक्सर सही होता है?')}</h2>
      <AnswerPatterns />

      <details className="tkl__more">
        <summary>{say('More things the data noticed', 'आँकड़ों में दिखी कुछ और बातें')}</summary>
        <NewPatterns items={data.new.filter((x) => x.id !== 'how-many' && x.id !== 'letters')} onPractise={(id) => setOpen({ kind: 'newp', id, idx: 0 })} />
      </details>

      {open?.kind === 'practice' && practiceTrick && (
        <Practice title={practiceTrick.title} items={practiceTrick.practice} trick={practiceTrick} view={open} setView={setOpen} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'newp' && practiceNew?.practice && (
        <Practice title={newIn(practiceNew).title} items={practiceNew.practice} trick={{ id: practiceNew.id, claim: newIn(practiceNew).rule, verdict: 'signal' }}
          view={open} setView={setOpen} onClose={() => setOpen(null)} />
      )}
      {open?.kind === 'mixed' && <Practice title={say('Mixed practice', 'मिला-जुला अभ्यास')} items={data.final} mixed={tricks} view={open} setView={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}

function BySubject({ tricks, sorted, subject, setSubject, cardProps }) {
  const count = {}
  for (const t of tricks) for (const [s, n] of t.by_subject || []) if (s !== 'Misc' && n >= 3) count[s] = (count[s] || 0) + 1
  for (const t of tricks) for (const s of t.subjects || []) if (!(t.by_subject || []).some(([x]) => x === s)) count[s] = (count[s] || 0) + 1
  const subjects = Object.keys(count).sort((a, b) => count[b] - count[a])
  const cur = subjects.includes(subject) ? subject : subjects[0]
  const here = sorted.map((t) => {
    const rec = (t.by_subject || []).find(([s]) => s === cur)
    if (rec && rec[1] >= 3) return { t, sub: rec }
    if (t.subjects?.includes(cur) && !rec) return { t, sub: null }
    return null
  }).filter(Boolean)
  const groups = tabsIn().map((g) => ({ ...g, items: here.filter((x) => VERDICT[x.t.verdict].group === g.id) })).filter((g) => g.items.length)
  const best = here.filter((x) => VERDICT[x.t.verdict].group === 'use' && x.sub && x.sub[1] >= FEW_IN_SUBJECT).sort((a, b) => b.sub[2] - a.sub[2])[0]
  return (
    <div className="tkb">
      <div className="tkb__chips" role="tablist" aria-label={say('Subjects', 'विषय')}>
        {subjects.map((s) => (
          <button key={s} type="button" role="tab" aria-selected={s === cur} onClick={() => setSubject(s)}>{subjectIn(s)}<span>{count[s]}</span></button>
        ))}
      </div>

      <div className="tkb__sum">
        <h3>{subjectIn(cur)}<small>{say(<>{here.length} tricks used here</>, <>यहाँ {here.length} ट्रिक लगती हैं</>)}</small></h3>
        {best && <p className="tk__note">{say(<>Strongest here: <b>{best.t.title}</b>, right {Math.round(best.sub[2])}% of {best.sub[1]} times in {subjectIn(cur)}.</>, <>यहाँ सबसे मज़बूत: <b>{best.t.title}</b>, {subjectIn(cur)} में {best.sub[1]} बार आई, {Math.round(best.sub[2])}% सही।</>)}</p>}
      </div>

      {groups.map((g) => (
        <div key={g.id} className="tkb__group">
          <h4 className={`tkb__gh tkb__gh--${g.id}`}>{g.label} <span>{g.items.length}</span></h4>
          <div className="tkl__grid">{g.items.map(({ t, sub }) => <TrickCard key={t.id} {...cardProps(t)} sub={sub && { subject: subjectIn(cur), n: sub[1], rate: sub[2] }} />)}</div>
        </div>
      ))}
      <p className="tk__note">{say(<>The percentage on each trick is how often it was right in {subjectIn(cur)} questions alone; below {FEW_IN_SUBJECT} questions that is mostly luck.
        Tricks UPSC has not used in {subjectIn(cur)} are left out. Switch to “By result” to see all {tricks.length}.</>, <>हर ट्रिक पर दिया प्रतिशत बताता है कि सिर्फ़ {subjectIn(cur)} के प्रश्नों में वह कितनी बार सही थी; {FEW_IN_SUBJECT} से कम प्रश्न हों, तो वह ज़्यादातर संयोग है।
        जो ट्रिक UPSC ने {subjectIn(cur)} में इस्तेमाल नहीं की, वे यहाँ नहीं हैं। सभी {tricks.length} देखने के लिए “नतीजे के हिसाब से” चुनें।</>)}</p>
    </div>
  )
}

// knowledge plus gut feel: sure of some statements, and the rest marked on feel. Plus or minus?
function Feel({ f }) {
  const [p, setP] = useState(60)
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const row = (k) => f.by_known.find((r) => r.known === k)
  const k0 = row(0), k1 = row(1), k2 = row(2)
  const cards = [[k0, say('Sure of none', 'कोई पक्का नहीं'), say('everything on feel', 'सब अंदाज़े से')], [k1, say('Sure of one', 'एक पक्का'), say('the rest on feel', 'बाकी अंदाज़े से')], [k2, say('Sure of two or more', 'दो या ज़्यादा पक्के'), say('the rest on feel', 'बाकी अंदाज़े से')]].filter(([r]) => r)
  return (
    <section className="tkl__marks tkf" id="feel">
      <h2 className="tk__h2">{say('Know some, mark the rest by feel: plus or minus?', 'कुछ आता है, बाकी अंदाज़े से: फ़ायदा या नुकसान?')}</h2>
      <p className="tk__sub">{say(<>Often you are sure of one statement and only have a feeling about the others. Is going with that feeling worth it? It depends on one thing: how often your feeling
        is right. Pick a level below. We worked it out on every “which of the statements” question since 2011, marking the option that agrees with the most of your calls.</>, <>अक्सर एक कथन पक्का पता होता है और बाकी के बारे में बस अंदाज़ा होता है। क्या उस अंदाज़े पर चलना ठीक है? यह एक ही बात पर टिका है: आपका अंदाज़ा कितनी बार सही निकलता है।
        नीचे एक स्तर चुनें। हमने 2011 से अब तक के “कौन-से कथन सही हैं” वाले हर प्रश्न पर हिसाब लगाया, यह मानकर कि आप वही विकल्प चुनते हैं जो आपके सबसे ज़्यादा फ़ैसलों से मेल खाता है।</>)}</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label={say('How often your feel is right', 'आपका अंदाज़ा कितनी बार सही होता है')}>
        {f.levels.map((l) => (
          <button key={l} type="button" role="tab" aria-selected={p === l} onClick={() => setP(l)}>
            {l === 50 ? say('Coin flip (50%)', 'सिक्का उछालना (50%)') : say(`Right ${l}% of the time`, `${l}% बार सही`)}
          </button>
        ))}
      </div>
      <div className="tkf__cards">
        {cards.map(([r, h, sub]) => {
          const c = r[String(p)]
          const base = r['50']
          return (
            <div key={h} className={c.per10 > 0.3 ? 'is-p' : c.per10 < -0.3 ? 'is-m' : 'is-z'}>
              <h3>{h}<small>{sub}</small></h3>
              <b>{sign(c.per10)}</b>
              <span>{say('marks per 10 questions', 'अंक, हर 10 प्रश्नों पर')}</span>
              <i className="tkf__bar" aria-hidden="true"><em style={{ width: `${c.chance}%` }} /></i>
              <span>{say(<>right {Math.round(c.chance)}% of the time{p > 50 && <> · feel adds {sign(c.per10 - base.per10)}</>}</>, <>{Math.round(c.chance)}% बार सही{p > 50 && <> · अंदाज़े से {sign(c.per10 - base.per10)}</>}</>)}</span>
            </div>
          )
        })}
      </div>
      <div className="tkl__marks-say">
        <p>{say(<><b>With no real feel (a coin flip), you earn about nothing when you know nothing</b> ({sign(k0['50'].per10)} per 10), and adds nothing on top of what you know:
          sure of one statement, you get {sign(k1['50'].per10)} per 10 either way. All of that comes from the fact.</>, <><b>अंदाज़ा सिक्का उछालने जैसा हो, तो कुछ न आने पर लगभग कुछ नहीं मिलता</b> (हर 10 प्रश्नों पर {sign(k0['50'].per10)}), और जो आता है उसमें भी वह कुछ नहीं जोड़ता:
          एक कथन पक्का हो, तो दोनों हाल में हर 10 पर {sign(k1['50'].per10)} मिलते हैं। वह सारा फ़ायदा उस तथ्य का है।</>)}</p>
        <p>{say(<><b>A feel that is right even 60% of the time is worth having.</b> It turns a blind question into {sign(k0['60'].per10)} per 10 and lifts “sure of one” to {sign(k1['60'].per10)}.
          Every 10 points of accuracy adds roughly 3 marks per 10 questions. So the answer is: plus, <i>if</i> your feel is better than a coin flip; otherwise you are only adding risk.</>, <><b>60% बार सही निकलने वाला अंदाज़ा भी काम का है।</b> वह बिलकुल अनजान प्रश्न को हर 10 पर {sign(k0['60'].per10)} तक ले जाता है और “एक पक्का” को {sign(k1['60'].per10)} तक।
          अंदाज़ा हर 10% बेहतर होने पर हर 10 प्रश्नों में करीब 3 अंक जुड़ते हैं। यानी फ़ायदा है, <i>बशर्ते</i> आपका अंदाज़ा सिक्का उछालने से बेहतर हो; नहीं तो आप सिर्फ़ जोखिम बढ़ा रहे हैं।</>)}</p>
        <p>{say(<><b>How good is your feel?</b> A feel that comes from half-remembered reading can beat a coin flip; a pure guess is a coin flip. Test yours:
          in practice tests, mark the questions you answered on feel, and count how many were right. Anything above a coin flip is a small plus on average, but below 6 in 10 the gain is too thin to be worth the risk.</>, <><b>आपका अंदाज़ा कितना अच्छा है?</b> आधा-अधूरा पढ़ा हुआ याद आने से बना अंदाज़ा सिक्का उछालने से बेहतर हो सकता है; शुद्ध तुक्का सिक्का उछालना ही है। खुद जाँचें:
          अभ्यास टेस्ट में उन प्रश्नों पर निशान लगाएँ जो अंदाज़े से किए, और गिनें कि कितने सही निकले। आधे से ज़्यादा सही हों, तो औसतन थोड़ा फ़ायदा है, पर 10 में से 6 से कम हों, तो फ़ायदा जोखिम के लायक नहीं।</>)}</p>
        <p>{say(<><b>Isn’t “call everything true” a 62% feel?</b> For one statement, yes. But UPSC nearly always puts a wrong statement in the question, so the guesses fail together, not one by one.</>, <><b>“सबको सही कह दो” भी तो 62% वाला अंदाज़ा है?</b> एक कथन के लिए, हाँ। पर UPSC लगभग हर प्रश्न में कोई न कोई गलत कथन रखता है, इसलिए ये तुक्के अलग-अलग नहीं, एक साथ चूकते हैं।</>)}</p>
      </div>
      <p className="tk__note">{say('This assumes each of your feelings is right or wrong on its own. The pattern is the same in every subject (within half a mark), because it depends on how the options are built.', 'इसमें माना गया है कि आपका हर अंदाज़ा अपने आप में सही या गलत होता है। हर विषय में तस्वीर एक जैसी है (आधे अंक का फ़र्क), क्योंकि यह इस पर टिका है कि विकल्प कैसे बनाए जाते हैं।')}</p>
    </section>
  )
}

// one real PYQ on the card itself: where the trick worked (or, for tricks that don't work, where it slipped)
function Example({ t, tricks }) {
  const good = ['strong', 'useful', 'signal'].includes(t.verdict)
  const e = (good ? t.examples_held : t.examples_failed)?.[0] || t.examples_held?.[0]
  if (!e) return null
  const worked = t.examples_held?.includes(e)
  const text = lineIn(e.q, e.text), option = lineIn(e.q, e.option), answer = lineIn(e.q, e.answer)
  return (
    <figure className={`tkl__ex ${worked ? 'is-hit' : 'is-miss'}`}>
      <figcaption>{worked ? say('Real example: it worked', 'असली उदाहरण: ट्रिक चली') : say('Real example: it slipped', 'असली उदाहरण: ट्रिक चूकी')} · <QLink id={e.q} year={e.year} /></figcaption>
      {'option' in e ? (
        <p>{text.length > 160 ? `${text.slice(0, 158)}…` : text}<br />
          <span className="tkl__ex-out">{say(<>Trick picks “{e.option}”{worked ? ', and that was the answer.' : <>, but the answer was “{e.answer}”.</>}</>, <>ट्रिक “{option}” चुनती है{worked ? ', और वही उत्तर था।' : <>, पर उत्तर “{answer}” था।</>}</>)}</span></p>
      ) : (
        <p>“{text.length > 200 ? `${text.slice(0, 198)}…` : text}”<br />
          <span className="tkl__ex-out">{say(<>The trick says {t.predicts}. Answer key: <b>{e.true ? 'correct' : 'wrong'}</b>.</>, <>ट्रिक कहती है: {t.predicts === 'correct' ? 'सही' : 'गलत'}। उत्तर कुंजी: <b>{e.true ? 'सही' : 'गलत'}</b>।</>)}</span>
          {e.caught_by?.length > 0 && <span className="tkl__ex-save">{say(<>But “{e.caught_by[0]}” gets it right. See “When two tricks disagree” below.</>, <>पर “{titleIn(tricks, e.caught_by[0])}” इसे सही पकड़ती है। नीचे “जब दो ट्रिक आपस में टकराएँ” देखें।</>)}</span>}</p>
      )}
    </figure>
  )
}

// using several tricks on one question
// the one score of a trick: every section that names a trick shows this, word for word as on its card
const scoreText = (t) => say(`worked ${t.held} of ${t.n} ${times(t.n)}`, `${t.n} में से ${t.held} बार सही`)

function Combine({ c, tricks }) {
  const onCard = (title) => { const t = tricks.find((x) => (x.english ?? x.title) === title); return t && <small>{Math.round(t.rate)}% {say('on its card', 'अपने कार्ड पर')}</small> }
  const name = (title) => titleIn(tricks, title)
  return (
    <section className="tkl__combine" id="combine">
      <h2 className="tk__h2">{say('Using more than one trick on a question', 'एक प्रश्न पर एक से ज़्यादा ट्रिक लगाना')}</h2>
      <p className="tk__sub">{say('Some questions trigger two or three tricks at once. With one trick, cutting and scoring come to the same thing. The difference shows when two or more statements are flagged. Below the two boxes, both ways are worked through step by step on real PYQs.', 'कुछ प्रश्नों पर एक साथ दो-तीन ट्रिक लगती हैं। एक ही ट्रिक हो, तो काटना और अंक देना एक ही बात है। फ़र्क तब दिखता है जब दो या ज़्यादा कथनों पर ट्रिक लगे। दोनों बॉक्स के नीचे असली PYQ पर दोनों तरीके कदम-दर-कदम दिखाए गए हैं।')}</p>

      <div className="tkl__vs">
        <div className="tkl__way is-bad">
          <h3>{say('✗ Several flags: don’t cut with all of them', '✗ कई ट्रिक लगें: सबसे विकल्प न काटें')}</h3>
          <p>{say(<>“Cross out the options” on a card is fine when that is the only trick you are using. With two or more flagged statements, any one slip throws out the right answer.
            In {c.fair.more.n} such questions, cutting with every trick lost the answer <b>{c.fair.more.cut_lost} times</b>, and {c.fair.more.cut_none} times it crossed out all four options.</>, <>कार्ड पर लिखा “विकल्प काटें” तब ठीक है जब आप एक ही ट्रिक लगा रहे हों। दो या ज़्यादा कथनों पर ट्रिक लगे, तो एक भी चूक सही उत्तर को बाहर कर देती है।
            ऐसे {c.fair.more.n} प्रश्नों में हर ट्रिक से काटने पर उत्तर <b>{c.fair.more.cut_lost} बार</b> कट गया, और {c.fair.more.cut_none} बार चारों विकल्प कट गए।</>)}</p>
        </div>
        <div className="tkl__way is-good">
          <h3>{say('✓ Several flags: score the options', '✓ कई ट्रिक लगें: विकल्पों को अंक दें')}</h3>
          <p>{say(<>Give each option +1 for every trick it agrees with and −1 for every trick it goes against. Pick the highest score.
            In the same {c.fair.more.n} questions the answer dropped out of the top score {c.fair.more.score_lost} times, and you always have something to mark. The gain is small:
            right {Math.round(c.fair.more.score)}% of the time against {Math.round(c.fair.more.cut)}% for cutting. Where one option clearly scores highest, it was the answer
            {' '}<b>{c.score_wording.right} times out of {c.score_wording.questions} ({Math.round(c.score_wording.rate)}%)</b>, against 25% for a random pick.</>, <>हर विकल्प को उससे सहमत हर ट्रिक के लिए +1 और उसके खिलाफ़ हर ट्रिक के लिए −1 दें। सबसे ज़्यादा अंक वाला चुनें।
            उन्हीं {c.fair.more.n} प्रश्नों में उत्तर {c.fair.more.score_lost} बार सबसे ऊपर के अंक से बाहर हुआ, और आपके पास हमेशा चुनने को कुछ रहता है। फ़ायदा छोटा है:{' '}
            {Math.round(c.fair.more.score)}% बार सही, जबकि काटने से {Math.round(c.fair.more.cut)}%। जहाँ एक विकल्प साफ़ तौर पर सबसे ऊपर था, वहाँ वह
            {' '}<b>{c.score_wording.questions} में से {c.score_wording.right} बार ({Math.round(c.score_wording.rate)}%)</b> उत्तर था, जबकि तुक्का 25% बार लगता है।</>)}</p>
        </div>
      </div>

      {c.walks?.length > 0 && <StepByStep walks={c.walks} tricks={tricks} />}

      {c.overlap && <Overlap tricks={tricks} o={c.overlap} score={c.score_wording} byYear={c.score_by_year} />}

      {c.fights?.length > 0 && (
        <div className="tkl__fights" id="disagree">
          <h3>{say('When two tricks disagree', 'जब दो ट्रिक आपस में टकराएँ')}</h3>
          <p className="tk__sub">{say(<>The usual clash is a word trick calling a statement wrong while three of the four options include it.
            Such statements were true {c.word_vs_count.true} of {c.word_vs_count.n} times, close to a coin flip, so neither side wins by default, however good its own score is. The pairs that met at least 8 times:</>, <>आम टकराव यह है: भाषा वाली ट्रिक कथन को गलत कहती है, जबकि वही कथन चार में से तीन विकल्पों में है।
            ऐसे कथन {c.word_vs_count.n} में से {c.word_vs_count.true} बार सही थे, यानी लगभग सिक्का उछालने जैसा। इसलिए अपना स्कोर कितना भी अच्छा हो, कोई ट्रिक अपने आप नहीं जीतती। जो जोड़ियाँ कम से कम 8 बार टकराईं:</>)}</p>
          <div className="tkl__fight-list">
            {c.fights.map((f, k) => (
              <div key={k} className="tkl__fight">
                <p className="tkl__fight-who">
                  <span className={f.winner === 'true' ? 'is-win' : ''}>{name(f.true_trick)}{onCard(f.true_trick)}</span>
                  <em>{say('vs', 'बनाम')}</em>
                  <span className={f.winner === 'false' ? 'is-win' : ''}>{name(f.false_trick)}{onCard(f.false_trick)}</span>
                </p>
                <p className="tkl__fight-res">
                  {say(<><b>{f.winner === 'true' ? f.true_trick : f.false_trick}</b> won {f.won} of the {f.n} times they met.</>, <>{f.n} टकरावों में से {f.won} बार यह ट्रिक सही निकली: <b>{name(f.winner === 'true' ? f.true_trick : f.false_trick)}</b></>)}
                </p>
                {f.example && <p className="tkl__fight-ex"><QLink id={f.example.q} year={f.example.year} /> “{short(lineIn(f.example.q, f.example.text), 140)}” <small>{f.example.true ? say('true', 'सही') : say('false', 'गलत')}</small></p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

const short = (x, n) => (x.length > n ? `${x.slice(0, n - 2)}…` : x)
const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0)

// friendly tab names for the worked examples, in teaching order
const WALK_TABS = {
  simple: ['The basics', 'बुनियादी बात'], 'cut-fails': ['Why cutting fails', 'काटना क्यों चूकता है'], 'cut-empty': ['When cutting leaves nothing', 'जब काटने पर कुछ न बचे'], three: ['Every statement flagged', 'हर कथन पर ट्रिक'],
  clash: ['Two tricks disagree', 'दो ट्रिक टकराईं'], neg: ['“NOT correct” questions', '“सही नहीं है” वाले प्रश्न'], miss: ['When it goes wrong', 'जब यह चूके'],
}
const walkTab = (x) => (WALK_TABS[x.tag] ? say(...WALK_TABS[x.tag]) : x.head)
const ROMAN_N = ['I', 'II', 'III', 'IV', 'V']
const signed = (n) => (n > 0 ? `+${n}` : n === 0 ? '0' : `−${-n}`)

// both ways (cut with every trick, then score the options) on real PYQs, one step at a time
function StepByStep({ walks, tricks }) {
  const [at, setAt] = useState(0)
  const [step, setStep] = useState(0)
  const w = walks[at]
  const roman = w.options.some((o) => /\bI\b|\bII\b/.test(o.text))
  const name = (i) => `${say('Statement', 'कथन')} ${roman ? ROMAN_N[i] : i + 1}`
  const trickName = (x) => titleIn(tricks, x)
  const idOf = (x) => tricks.find((t) => (t.english ?? t.title) === x)?.id
  const opt = (o) => lineIn(w.q, o.text)
  const live = w.flags.filter((f) => !f.clash)
  const kept = w.options.map((o, k) => k).filter((k) => !w.options[k].cut)
  const top = Math.max(...w.options.map((o) => o.score))
  const STEPS = say(['Read the question', 'Note what each trick says', 'Way 1: cut', 'Way 2: score', 'Check the answer key'], ['प्रश्न पढ़ें', 'हर ट्रिक क्या कहती है', 'तरीका 1: काटना', 'तरीका 2: अंक देना', 'उत्तर कुंजी से मिलाएँ'])
  const pick = (k) => { setAt(k); setStep(0) }
  // why an option gets cut: the first flagged statement it disagrees with
  const why = (o) => {
    const f = live.find((x) => o.says[x.i] !== x.by[0].says)
    return f && say(`treats ${name(f.i).toLowerCase()} as ${o.says[f.i] ? 'correct' : 'wrong'}, but the trick says ${f.by[0].says ? 'correct' : 'wrong'}`, `${name(f.i)} को ${o.says[f.i] ? 'सही' : 'गलत'} मानता है, पर ट्रिक उसे ${f.by[0].says ? 'सही' : 'गलत'} कहती है`)
  }
  return (
    <div className="tkl__sbs" id="step-by-step">
      <h3>{say('See both ways, step by step', 'दोनों तरीके, कदम-दर-कदम')}</h3>
      <p className="tk__sub">{say('Real PYQs, worked out both ways. Start with “The basics”, then see what goes wrong when you cut with several tricks at once.', 'असली PYQ, दोनों तरीकों से हल किए हुए। “बुनियादी बात” से शुरू करें, फिर देखें कि एक साथ कई ट्रिक से काटने पर क्या बिगड़ता है।')}</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label={say('Worked examples', 'हल किए हुए उदाहरण')}>
        {walks.map((x, k) => (
          <button key={x.q} type="button" role="tab" aria-selected={k === at} onClick={() => pick(k)}>
            <span>{k + 1}</span>{walkTab(x)}
          </button>
        ))}
      </div>

      <div className="tkl__sbs-card">
        <ol className="tkl__sbs-steps" aria-label={say('Steps', 'कदम')}>
          {STEPS.map((s, k) => (
            <li key={s} className={k === step ? 'is-on' : k < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(k)}><b>{k + 1}</b>{s}</button>
            </li>
          ))}
        </ol>

        <div className="tkl__sbs-body">
          <p className="tkl__sbs-q"><QLink id={w.q} year={w.year} /> {lineIn(w.q, w.stem)}</p>

          {step === 0 && (
            <>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => <li key={f.i}><b>{name(f.i)}</b> “{lineIn(w.q, f.text)}”</li>)}
              </ul>
              {w.options.length === 4 && <p className="tkl__sbs-opts">{w.options.map((o, k) => <span key={k}>({LETTER[k]}) {opt(o)}</span>)}</p>}
              <p className="tkl__sbs-tip">{say(<>Only the statements a working trick flags are shown.
                {' '}Any other statement in the question gets no say in the tricks; leave it to what you know.
                {w.neg && <><br /><b>Careful: this question asks which are NOT correct.</b> Here an option that lists a statement is calling it wrong.</>}</>, <>यहाँ सिर्फ़ वे कथन दिखाए गए हैं जिन पर कोई काम की ट्रिक लगती है।
                {' '}प्रश्न के बाकी कथनों पर ट्रिक कुछ नहीं कहतीं; उन्हें अपनी जानकारी से परखें।
                {w.neg && <><br /><b>ध्यान दें: इस प्रश्न में पूछा है कि कौन-से सही नहीं हैं।</b> यहाँ विकल्प में किसी कथन का होना मतलब उसे गलत कहना है।</>}</>)}</p>
            </>
          )}

          {step === 1 && (
            <>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => (
                  <li key={f.i} className={f.clash ? 'is-clash' : ''}>
                    <b>{name(f.i)}</b>
                    <q className="tkl__sbs-text"><Marked text={lineIn(w.q, f.text)} marks={[...new Set(f.by.flatMap((b) => marksIn(idOf(b.trick), lineIn(w.q, f.text), b.clue || [])))]} /></q>
                    {f.by.map((b, k) => <span key={k} className="tkl__sbs-said"><Clue words={marksIn(idOf(b.trick), lineIn(w.q, f.text), b.clue)} />{trickName(b.trick)} → {say('says ', '')}<em className={b.says ? 'is-t' : 'is-f'}>{b.says ? say('correct', 'सही') : say('wrong', 'गलत')}</em></span>)}
                    {f.clash && <span className="tkl__sbs-note">{say('The tricks disagree, so leave this statement out. Neither wins by default.', 'ट्रिक आपस में टकरा रही हैं, इसलिए इस कथन को छोड़ दें। कोई भी अपने आप नहीं जीतती।')}</span>}
                  </li>
                ))}
              </ul>
              <p className="tkl__sbs-tip">{say('Write this down next to each statement, like “2 ✗ (only)”. It takes seconds and you use it for both ways.', 'हर कथन के आगे इसे लिख लें, जैसे “2 ✗ (केवल)”। इसमें कुछ ही सेकंड लगते हैं और यह दोनों तरीकों में काम आता है।')}</p>
            </>
          )}

          {step === 2 && (
            <>
              <p className="tkl__sbs-lead">{say('Go through the options. Cross out any option that goes against even one trick.', 'विकल्प एक-एक करके देखें। जो विकल्प एक भी ट्रिक के खिलाफ़ जाए, उसे काट दें।')}</p>
              <ul className="tkl__sbs-cut">
                {w.options.map((o, k) => (
                  <li key={k} className={o.cut ? 'is-cut' : 'is-kept'}>
                    <span className="tkl__sbs-opt">({LETTER[k]}) {opt(o)}</span>
                    <span>{o.cut ? `✗ ${why(o)}` : say('✓ agrees with every trick', '✓ हर ट्रिक से सहमत')}</span>
                  </li>
                ))}
              </ul>
              <p className="tkl__sbs-tip">{say(<>{kept.length === 0 ? 'Every option is crossed out. You are stuck, with no option left to mark.'
                  : kept.length === 1 ? `Only (${LETTER[kept[0]]}) is left, so cutting picks (${LETTER[kept[0]]}).`
                    : `${kept.length} options are left; you would guess between ${kept.map((k) => `(${LETTER[k]})`).join(' and ')}.`}
                {' '}Keep this in mind; the answer comes in step 5.</>, <>{kept.length === 0 ? 'हर विकल्प कट गया। अब चुनने को कुछ नहीं बचा, आप अटक गए।'
                  : kept.length === 1 ? `सिर्फ़ (${LETTER[kept[0]]}) बचा, इसलिए काटने से (${LETTER[kept[0]]}) चुना जाता है।`
                    : `${kept.length} विकल्प बचे हैं; आपको ${kept.map((k) => `(${LETTER[k]})`).join(' और ')} में से तुक्का लगाना होगा।`}
                {' '}इसे याद रखें; उत्तर पाँचवें कदम पर है।</>)}</p>
            </>
          )}

          {step === 3 && (
            <>
              <p className="tkl__sbs-lead">{say(<>Now score instead. For each option and each flagged statement: <b>+1</b> if the option agrees with the trick, <b>−1</b> if it goes against it. Add up each row.</>, <>अब इसके बजाय अंक दें। हर विकल्प और ट्रिक वाले हर कथन के लिए: विकल्प ट्रिक से सहमत हो तो <b>+1</b>, खिलाफ़ हो तो <b>−1</b>। हर पंक्ति जोड़ लें।</>)}</p>
              <div className="tkl__sbs-grid">
                <table>
                  <thead>
                    <tr><th scope="col">{say('Option', 'विकल्प')}</th>{w.flags.map((f) => <th key={f.i} scope="col">{roman ? ROMAN_N[f.i] : f.i + 1}<small>{f.clash ? say('left out', 'छोड़ा') : f.by[0].says ? say('trick: correct', 'ट्रिक: सही') : say('trick: wrong', 'ट्रिक: गलत')}</small></th>)}<th scope="col">{say('Score', 'अंक')}</th></tr>
                  </thead>
                  <tbody>
                    {w.options.map((o, k) => (
                      <tr key={k} className={o.score === top ? 'is-top' : ''}>
                        <th scope="row">({LETTER[k]}) {opt(o)}</th>
                        {w.flags.map((f) => {
                          const v = f.clash ? 0 : o.says[f.i] === f.by[0].says ? 1 : -1
                          return <td key={f.i} className={v > 0 ? 'is-p' : v < 0 ? 'is-m' : ''}>{f.clash ? '–' : signed(v)}</td>
                        })}
                        <td><b>{signed(o.score)}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="tkl__sbs-tip">{say(<>{w.pick != null ? <>The top score is <b>({LETTER[w.pick]}) {w.options[w.pick].text}</b> with {signed(top)}, so scoring picks ({LETTER[w.pick]}).</>
                  : 'Two options tie for the top score: the tricks can’t separate them, so use what you know.'}
                {' '}An option is never thrown out for one disagreement; it just scores lower.</>, <>{w.pick != null ? <>सबसे ज़्यादा अंक <b>({LETTER[w.pick]}) {opt(w.options[w.pick])}</b> के हैं, {signed(top)}। इसलिए अंक देने से ({LETTER[w.pick]}) चुना जाता है।</>
                  : 'दो विकल्प सबसे ऊपर बराबर हैं: ट्रिक इनमें फ़र्क नहीं कर पातीं, इसलिए अपनी जानकारी लगाएँ।'}
                {' '}एक असहमति से कोई विकल्प बाहर नहीं होता; बस उसके अंक घटते हैं।</>)}</p>
            </>
          )}

          {step === 4 && (
            <>
              <p className="tkl__sbs-key">{say(<>Answer key: <b>({LETTER[w.answer]}) {w.options[w.answer].text}</b></>, <>उत्तर कुंजी: <b>({LETTER[w.answer]}) {opt(w.options[w.answer])}</b></>)}</p>
              <ul className="tkl__sbs-flags">
                {w.flags.map((f) => <li key={f.i}>{say(<><b>{name(f.i)}</b> was <em className={f.true ? 'is-t' : 'is-f'}>{f.true ? 'correct' : 'wrong'}</em>{!f.clash && (f.by[0].says === f.true ? ': the trick was right.' : ': the trick slipped here.')}</>, <><b>{name(f.i)}</b> <em className={f.true ? 'is-t' : 'is-f'}>{f.true ? 'सही' : 'गलत'}</em> था{f.clash ? '।' : f.by[0].says === f.true ? ': ट्रिक सही निकली।' : ': ट्रिक यहाँ चूक गई।'}</>)}</li>)}
              </ul>
              <div className="tkl__sbs-result">
                <p className={kept.includes(w.answer) && kept.length === 1 ? 'is-good' : kept.includes(w.answer) ? 'is-ok' : 'is-bad'}>{say(<><b>Cutting:</b> {kept.length === 0 ? 'crossed out all four, the answer too.'
                    : !kept.includes(w.answer) ? `threw out the answer and kept (${kept.map((k) => LETTER[k]).join(', ')}).`
                      : kept.length === 1 ? 'got it.' : `kept the answer, but you had to guess among ${kept.length}.`}</>, <><b>काटना:</b> {kept.length === 0 ? 'चारों विकल्प कट गए, उत्तर भी।'
                    : !kept.includes(w.answer) ? `उत्तर ही कट गया, और (${kept.map((k) => LETTER[k]).join(', ')}) बचा।`
                      : kept.length === 1 ? 'सही उत्तर मिला।' : `उत्तर बचा रहा, पर ${kept.length} में से तुक्का लगाना पड़ा।`}</>)}</p>
                <p className={w.pick === w.answer ? 'is-good' : 'is-bad'}>{say(<><b>Scoring:</b> {w.pick === w.answer ? 'got it.' : w.pick == null ? 'tied, so no pick.' : `picked (${LETTER[w.pick]}), which was wrong.`}</>, <><b>अंक देना:</b> {w.pick === w.answer ? 'सही उत्तर मिला।' : w.pick == null ? 'बराबरी रही, कुछ नहीं चुना गया।' : `(${LETTER[w.pick]}) चुना, जो गलत था।`}</>)}</p>
              </div>
              <p className="tkl__sbs-tip">{say(...WALK_LESSON[w.tag])}</p>
            </>
          )}
        </div>

        <div className="tkl__sbs-nav">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>{say('← Back', '← पीछे')}</button>
          {step < STEPS.length - 1
            ? <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)}>{say('Next:', 'आगे:')} {STEPS[step + 1].toLowerCase()} →</button>
            : at < walks.length - 1
              ? <button type="button" className="btn btn--primary" onClick={() => pick(at + 1)}>{say('Next example:', 'अगला उदाहरण:')} {walkTab(walks[at + 1])} →</button>
              : <button type="button" className="btn" onClick={() => pick(0)}>{say('Start again', 'फिर से शुरू करें')}</button>}
        </div>
      </div>
    </div>
  )
}

const WALK_LESSON = {
  simple: ['Here both ways agree. The difference shows up when a trick slips, as in the next example.', 'यहाँ दोनों तरीके एक ही उत्तर देते हैं। फ़र्क तब दिखता है जब कोई ट्रिक चूकती है, जैसे अगले उदाहरण में।'],
  'cut-fails': ['One trick slipped, and cutting let that one slip throw out the answer. Scoring only marked the answer down by one, and the other tricks outvoted the slip.', 'एक ट्रिक चूकी, और काटने में उस एक चूक ने उत्तर को बाहर कर दिया। अंक देने में उत्तर का बस एक अंक घटा, और बाकी ट्रिक उस चूक पर भारी पड़ीं।'],
  'cut-empty': ['One trick slipped (it called the correct statement wrong), so cutting crossed out every option. Scoring still ranked the answer first, because it agreed with more tricks than it disagreed with.', 'एक ट्रिक चूकी (उसने सही कथन को गलत कहा), इसलिए काटने में हर विकल्प कट गया। अंक देने में उत्तर फिर भी सबसे ऊपर रहा, क्योंकि वह ज़्यादा ट्रिक से सहमत था।'],
  three: ['With every statement flagged, scoring gives a clear winner. Even so, read the statements: if you know one fact, it beats every trick.', 'जब हर कथन पर ट्रिक लगे, तो अंक देने से साफ़ नतीजा निकलता है। फिर भी कथन पढ़ें: एक भी तथ्य पता हो, तो वह हर ट्रिक से ऊपर है।'],
  clash: ['When two tricks say opposite things about the same statement, leave that statement out of the scores and let the other flags decide.', 'जब दो ट्रिक एक ही कथन के बारे में उलटी बात कहें, तो उस कथन को अंकों से बाहर रखें और फ़ैसला बाकी कथनों पर छोड़ें।'],
  neg: ['In a “NOT correct” question, flip it: the statements the tricks call wrong are the ones the answer should list.', '“कौन-से सही नहीं हैं” वाले प्रश्न में उलटा करें: ट्रिक जिन कथनों को गलत कहे, उत्तर में वही होने चाहिए।'],
  miss: ['The only trick that fired slipped, so both ways failed. A trick is a lean, not proof. That is why scoring is right about half the time, not every time.', 'जो एक ट्रिक लगी वही चूक गई, इसलिए दोनों तरीके चूके। ट्रिक झुकाव बताती है, सबूत नहीं। इसीलिए अंक देने का तरीका करीब आधी बार सही होता है, हर बार नहीं।'],
}

const GROUP_TABS = ['use', 'careful', 'skip', 'unclear']
const GROUP_SAY = {
  use: ['These clearly beat not using a trick. Learn “only / all / never” and “statement in 3 of the 4 options” first, because they come up most.', 'ये ट्रिक न लगाने से साफ़ तौर पर बेहतर हैं। पहले “कथन कोई अपवाद न छोड़े” और “4 में से 3 विकल्पों में हो” सीखें, क्योंकि ये सबसे ज़्यादा काम आती हैं।'],
  careful: ['Better than not using a trick, but each fails at least half the time. Use them to choose between two options you can’t separate, never to cut on their own.', 'ट्रिक न लगाने से बेहतर, पर हर एक कम से कम आधी बार चूकती है। इन्हें उन दो विकल्पों में से चुनने के लिए लगाएँ जिनमें आप फ़र्क नहीं कर पा रहे; सिर्फ़ इनके भरोसे कुछ न काटें।'],
  skip: ['No real gain over not using them, and the ones marked “Backfires” do worse.', 'इन्हें लगाने से कोई असली फ़ायदा नहीं, और जिन पर “उलटा असर” लिखा है उनसे नुकसान होता है।'],
  unclear: ['Some scores look big, but they rest on very few questions, on one recent habit, or have got weaker lately. Wait until UPSC has used them more.', 'कुछ स्कोर बड़े दिखते हैं, पर वे गिने-चुने प्रश्नों या हाल की किसी एक आदत पर टिके हैं, या हाल में कमज़ोर पड़े हैं। जब तक UPSC इन्हें और इस्तेमाल न करे, रुकें।'],
}

// can tricks alone still earn marks? +2 right, -2/3 wrong
function Marks({ m, sorted }) {
  const g = m.groups
  const rows = ['use', 'careful', 'skip'].map((k) => [k, groupName(k)]).filter(([k]) => g[k]?.cut?.questions)
  const [grp, setGrp] = useState('use')
  const inGroup = (k) => sorted.filter((t) => VERDICT[t.verdict].group === k && t.n > 0)
  const sign = marksText
  // what each trick of the picked group earns on its own, best first
  const byId = new Map(m.per_trick.map((x) => [x.id, x]))
  const list = inGroup(grp).filter((t) => byId.get(t.id)?.questions).map((t) => ({ t, x: byId.get(t.id) })).sort((a, b) => b.x.per10 - a.x.per10)
  return (
    <section className="tkl__marks" id="marks">
      <h2 className="tk__h2">{say('Can tricks alone still earn marks?', 'क्या सिर्फ़ ट्रिक से अंक मिल सकते हैं?')}</h2>
      <p className="tk__sub">{say(<>A right answer earns {m.right} marks and a wrong one costs a third of that ({m.wrong}). So a guess pays off only if it is right <b>more than 1 time in 4</b>.
        A blind guess among four options is right exactly 1 time in 4, so on average it earns nothing and loses nothing.</>, <>सही उत्तर के {m.right} अंक मिलते हैं और गलत पर उसका एक-तिहाई ({m.wrong}) कटता है। इसलिए तुक्का तभी फ़ायदे का है जब वह <b>4 में से 1 बार से ज़्यादा</b> सही हो।
        चार विकल्पों में बिना सोचे तुक्का ठीक 4 में से 1 बार लगता है, यानी औसतन न कुछ मिलता है, न कुछ जाता है।</>)}</p>

      <div className="tkl__marks-steps">
        <div><b>1</b><p>{say('Take every statement question where the tricks in a group flag something.', 'कथनों वाला हर वह प्रश्न लें जिसमें किसी समूह की कोई ट्रिक लगती हो।')}</p></div>
        <div><b>2</b><p>{say('Cross out the options those tricks rule out, then pick one of the rest at random.', 'वे ट्रिक जो विकल्प काटती हैं उन्हें काट दें, फिर बचे हुओं में से कोई एक बिना सोचे चुनें।')}</p></div>
        <div><b>3</b><p>{say(<>Add +{m.right} for each right answer and −{m.wrong} for each wrong one, and scale it to 10 questions.</>, <>हर सही पर +{m.right} और हर गलत पर −{m.wrong} जोड़ें, और इसे 10 प्रश्नों के हिसाब से निकालें।</>)}</p></div>
      </div>

      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">{say('Tricks used', 'कौन-सी ट्रिक')}</th><th scope="col">{say('Questions', 'प्रश्न')}</th><th scope="col">{say('Marks per 10 questions', 'हर 10 प्रश्नों पर अंक')}</th></tr></thead>
          <tbody>
            {rows.map(([k, label]) => (
              <tr key={k}>
                <td>{label}</td>
                <td>{g[k].cut.questions}</td>
                <td className={g[k].cut.per10 >= 1 ? 'is-p' : g[k].cut.per10 < 0 ? 'is-m' : ''}><b>{sign(g[k].cut.per10)}</b></td>
              </tr>
            ))}
            {g.unclear?.cut?.questions > 0 && <tr><td>{groupName('unclear')}</td><td>{g.unclear.cut.questions}</td><td>{say('too few to judge', 'फ़ैसले के लिए बहुत कम')}</td></tr>}
            <tr className="is-ref"><td>{say('Blind guess', 'शुद्ध तुक्का')}</td><td>–</td><td><b>0.0</b></td></tr>
          </tbody>
        </table>
      </div>
      <p className="tk__note">{say(<><b>Why not more, when a card says 74% or even 100%?</b> A card scores one statement at a time. A question has several statements, so after the trick has done its job
        you usually still have two or three options to choose from. Marks count the whole question; the score on the card stays the score of the trick.</>, <><b>कार्ड पर 74% या 100% लिखा है, फिर अंक इतने कम क्यों?</b> कार्ड एक-एक कथन का स्कोर है। प्रश्न में कई कथन होते हैं, इसलिए ट्रिक अपना काम कर दे, तब भी
        अक्सर दो-तीन विकल्प बचे रहते हैं। अंक पूरे प्रश्न के गिने जाते हैं; कार्ड का स्कोर ट्रिक का स्कोर ही रहता है।</>)}</p>

      <div className="tkl__marks-say">
        <p>{say(<><b>Last resort tricks, on statement questions:</b> about {sign(g.skip.cut.per10)} marks per 10 questions. On average that is almost exactly what a blind guess earns.
          Using them adds risk, not marks.</>, <><b>“आखिरी सहारा” वाली ट्रिक, कथनों वाले प्रश्नों पर:</b> हर 10 प्रश्नों पर करीब {sign(g.skip.cut.per10)} अंक। औसतन यह लगभग उतना ही है जितना शुद्ध तुक्का देता है।
          इन्हें लगाने से जोखिम बढ़ता है, अंक नहीं।</>)}</p>
        <p>{say(<><b>High-risk tricks:</b> only {g.unclear.cut.questions} questions in 16 years, too few to say what they earn. Treat them like last resorts until UPSC has used them more.</>, <><b>“ज़्यादा जोखिम” वाली ट्रिक:</b> 16 साल में सिर्फ़ {g.unclear.cut.questions} प्रश्न, यह बताने के लिए बहुत कम कि इनसे कितना मिलता है। जब तक UPSC इन्हें और इस्तेमाल न करे, इन्हें आखिरी सहारा ही मानें।</>)}</p>
        <p>{say(<><b>What beats both:</b> real knowledge that rules out even one option. With one option gone, a guess among three earns about +2.2 per 10 questions;
          with two gone, a guess between two earns about +6.7. Two options gone is more than any group of tricks earns.</>, <><b>इन दोनों से बेहतर:</b> असली जानकारी, जो एक भी विकल्प काट दे। एक विकल्प कट जाए, तो तीन में तुक्का हर 10 प्रश्नों पर करीब +2.2 देता है;
          दो कट जाएँ, तो दो में तुक्का करीब +6.7 देता है। दो विकल्प कटना ट्रिक के किसी भी समूह से ज़्यादा देता है।</>)}</p>
      </div>

      <h3 className="tkl__marks-h">{say('Each group, trick by trick', 'हर समूह, ट्रिक-दर-ट्रिक')}</h3>
      <p className="tk__sub">{say('The same sum for every trick on its own: marks per 10 questions if you use only that trick. Pick a group.', 'यही हिसाब हर ट्रिक का अलग-अलग: सिर्फ़ वही ट्रिक लगाएँ, तो हर 10 प्रश्नों पर कितने अंक। कोई समूह चुनें।')}</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label={say('Trick groups', 'ट्रिक के समूह')}>
        {GROUP_TABS.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={grp === k} onClick={() => setGrp(k)}>{groupName(k)}<span>{inGroup(k).length}</span></button>
        ))}
      </div>
      <div className="tkl__marks-group">
        <p className="tkl__marks-sum"><b>{groupName(grp)}:</b> {say(...GROUP_SAY[grp])}</p>
        <p className="tkl__marks-rowhead"><span>{say('Trick', 'ट्रिक')}</span><span>{say('Marks per 10 questions', 'हर 10 प्रश्नों पर अंक')}</span></p>
        <ul className="tkl__marks-rows">{list.map(({ t, x }) => (
          <li key={t.id} className={x.questions < FEW ? 'is-few' : ''}>
            <span>{t.title}<small>{x.questions} {say(qn(x.questions), 'प्रश्न')}{x.questions < FEW && say(' · too few to trust', ' · भरोसे के लिए बहुत कम')}</small></span>
            <i className="tkl__marks-bar" aria-hidden="true"><em className={earns(t, x.per10)} style={{ width: `${Math.min(100, Math.abs(x.per10) * 5)}%` }} /></i>
            <b className={earns(t, x.per10)}>{marksText(x.per10)}</b>
          </li>
        ))}</ul>
        <p className="tk__note">{say(<>All 10 right would be +20. A blind guess is 0.{list.some(({ x }) => x.questions < FEW) && <> Faded tricks rest on fewer than {FEW} questions, so a few more questions could change their marks a lot.</>}</>, <>दसों सही हों, तो +20 अंक होते हैं। शुद्ध तुक्का 0 देता है।{list.some(({ x }) => x.questions < FEW) && <> धुँधली ट्रिक {FEW} से कम प्रश्नों पर टिकी हैं, इसलिए कुछ और प्रश्न उनके अंक काफ़ी बदल सकते हैं।</>}</>)}</p>
      </div>

      <h3 className="tkl__marks-h">{say('Subject by subject', 'विषय-दर-विषय')}</h3>
      <TrickSubjects list={list} label={groupName(grp)} />
    </section>
  )
}

const marksText = (v) => { const x = v.toFixed(1); return Number(x) > 0 ? `+${x}` : Number(x) < 0 ? x.replace('-', '−') : '0.0' }
// green only for tricks the cards tell you to use; red when it loses marks
const earns = (t, per10) => (per10 < 0 ? 'is-m' : VERDICT[t.verdict].group === 'use' ? 'is-p' : '')

// the picked group, subject by subject: marks per 10 questions of each trick
function TrickSubjects({ list, label }) {
  const [pick, setPick] = useState(null)
  const count = {}
  for (const { x } of list) for (const s of x.by_subject) count[s.subject] = (count[s.subject] || 0) + 1
  const subjects = Object.keys(count).filter((s) => s !== 'Misc').sort((a, b) => count[b] - count[a])
  const rows = list.filter(({ x }) => x.by_subject.some((s) => subjects.includes(s.subject)))
  if (!rows.length) return null
  const cur = subjects.includes(pick) ? pick : subjects[0]
  const tone = (t, c, few = FEW_IN_SUBJECT) => `${c.questions < few ? 'is-few ' : ''}${earns(t, c.per10)}`
  const left = list.length - rows.length
  return (
    <>
      <p className="tk__sub">{say(<>Marks per 10 questions for each “{label}” trick, first overall, then in each subject. The small number is how many questions it rests on.
        Red loses marks. Pale numbers are too few to trust: fewer than {FEW} questions overall, or fewer than {FEW_IN_SUBJECT} in one subject. A dash means fewer than 3 questions.</>, <>“{label}” की हर ट्रिक से हर 10 प्रश्नों पर कितने अंक मिलते हैं: पहले कुल मिलाकर, फिर हर विषय में। छोटी संख्या बताती है कि यह कितने प्रश्नों पर टिका है।
        लाल का मतलब है अंक घटते हैं। धुँधली संख्याएँ भरोसे के लिए बहुत कम हैं: कुल मिलाकर {FEW} से कम प्रश्न, या किसी एक विषय में {FEW_IN_SUBJECT} से कम। डैश का मतलब है 3 से कम प्रश्न।</>)}</p>
      <div className="tkl__overlap-table tkl__marks-subj tkl__marks-tsubj">
        <table>
          <thead>
            <tr><th scope="col">{say('Trick', 'ट्रिक')}</th><th scope="col">{say('Overall', 'कुल')}</th>{subjects.map((s) => <th key={s} scope="col">{subjectIn(s)}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ t, x }) => (
              <tr key={t.id}>
                <th scope="row">{t.title}</th>
                <td className={`is-all ${tone(t, x, FEW)}`}><b>{marksText(x.per10)}</b> <small>{x.questions}</small></td>
                {subjects.map((s) => {
                  const c = x.by_subject.find((y) => y.subject === s)
                  if (!c) return <td key={s} className="is-none">–</td>
                  return <td key={s} className={tone(t, c)}><b>{marksText(c.per10)}</b> <small>{c.questions}</small></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* phones: one subject at a time instead of a wide table */}
      <div className="tkl__tsubj-m">
        <div className="tkb__chips tkl__tsubj-chips" role="tablist" aria-label={say('Subject', 'विषय')}>
          {subjects.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={cur === s}
              onClick={(e) => { setPick(s); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }}>{subjectIn(s)}</button>
          ))}
        </div>
        <p className="tkl__tsubj-head"><span>{say('Trick', 'ट्रिक')}</span><span>{say(`Marks per 10, ${cur}`, `हर 10 पर अंक, ${subjectIn(cur)}`)}</span></p>
        <ul className="tkl__tsubj-list">
          {rows.map(({ t, x }) => {
            const c = x.by_subject.find((y) => y.subject === cur)
            return (
              <li key={t.id}>
                <span className="tkl__tsubj-name">{t.title}
                  <small>{say('Overall:', 'कुल:')} <b className={tone(t, x, FEW)}>{marksText(x.per10)}</b>, {x.questions} {say(qn(x.questions), 'प्रश्न')}</small></span>
                {c ? (
                  <span className={`tkl__tsubj-val ${tone(t, c)}`}><b>{marksText(c.per10)}</b><small>{c.questions} {say(qn(c.questions), 'प्रश्न')}</small></span>
                ) : <span className="tkl__tsubj-val is-none"><b>–</b><small>{say('under 3 questions', '3 से कम प्रश्न')}</small></span>}
              </li>
            )
          })}
        </ul>
      </div>
      <p className="tk__note">
        <span className="tkl__tsubj-wide">{say('Scroll sideways for more subjects. ', 'और विषय देखने के लिए बगल में खिसकाएँ। ')}</span>
        {left > 0 && say(`${left} ${left === 1 ? 'trick in this group has' : 'tricks in this group have'} no subject split, so ${left === 1 ? 'it is' : 'they are'} left out here.`, `इस समूह की ${left} ट्रिक के विषयवार आँकड़े नहीं हैं, इसलिए ${left === 1 ? 'वह' : 'वे'} यहाँ नहीं ${left === 1 ? 'है' : 'हैं'}।`)}
      </p>
    </>
  )
}

// knowledge instead of tricks: what being sure of some statements is worth, worked out on real PYQ options
function Knowledge({ k, use }) {
  const [fmt, setFmt] = useState('which')
  const sign = (v) => (v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))
  const rows = k.rows.filter((r) => r.format === fmt && r.tries >= 20)
  const ns = [...new Set(rows.map((r) => r.n))]
  const w3 = k.rows.find((r) => r.format === 'which' && r.n === 3 && r.known === 1)
  const w32 = k.rows.find((r) => r.format === 'which' && r.n === 3 && r.known === 2)
  const h41 = k.rows.find((r) => r.format === 'howmany' && r.n === 4 && r.known === 1)
  const subj = k.by_subject_one || []
  return (
    <section className="tkl__marks tkl__know2" id="knowledge">
      <h2 className="tk__h2">{say('How knowing even one fact raises your chances', 'एक भी तथ्य पता हो, तो संभावना कितनी बढ़ती है')}</h2>
      <p className="tk__sub">{say('You rarely know every statement in a question. But being sure of just one or two, and crossing out the options that disagree with them, changes the odds far more than the tricks do.', 'प्रश्न का हर कथन शायद ही कभी पता होता है। पर एक-दो कथन पक्के पता हों और उनसे मेल न खाने वाले विकल्प काट दें, तो संभावना ट्रिक से कहीं ज़्यादा बदलती है।')}</p>

      <h3 className="tkl__marks-h">{say('Step 1: every option you rule out counts', 'कदम 1: हर कटा हुआ विकल्प काम आता है')}</h3>
      <div className="tkl__know2-ladder">
        {k.options_out.map((o) => (
          <div key={o.out} className={o.out === 3 ? 'is-top' : ''}>
            <span className="tkl__know2-dots" aria-hidden="true">{[0, 1, 2, 3].map((x) => <i key={x} className={x < o.out ? 'is-out' : ''} />)}</span>
            <b>{say(['Nothing ruled out', 'One ruled out', 'Two ruled out', 'Three ruled out'], ['कुछ नहीं कटा', 'एक कटा', 'दो कटे', 'तीन कटे'])[o.out]}</b>
            <span>{say(<>{Math.round(o.chance)}% chance</>, <>{Math.round(o.chance)}% संभावना</>)}</span>
            <em className={o.per10 > 0 ? 'is-p' : ''}>{say(<>{sign(o.per10)} per 10</>, <>हर 10 पर {sign(o.per10)}</>)}</em>
          </div>
        ))}
      </div>
      <p className="tkl__sbs-tip">{say(<>A blind guess earns nothing on average. Rule out one option and a guess is already in profit (+2.2 per 10 questions); rule out two and it earns +6.7, more than
        the {use != null ? sign(use) : '+3.6'} that all the working tricks together earn.</>, <>शुद्ध तुक्का औसतन कुछ नहीं देता। एक विकल्प काट दें, तो तुक्का फ़ायदे में आ जाता है (हर 10 प्रश्नों पर +2.2); दो काट दें, तो +6.7 देता है, यानी
        काम करने वाली सारी ट्रिक मिलकर जितना देती हैं ({use != null ? sign(use) : '+3.6'}), उससे भी ज़्यादा।</>)}</p>

      <h3 className="tkl__marks-h">{say('Step 2: how many options one sure statement removes', 'कदम 2: एक पक्का कथन कितने विकल्प काटता है')}</h3>
      <p className="tk__sub">{say('We took every statement question since 2011 and, for each statement, asked: if you knew only this one for sure, which options would be left? Then the same for two, three.', 'हमने 2011 से अब तक का कथनों वाला हर प्रश्न लिया और हर कथन के लिए पूछा: सिर्फ़ यही पक्का पता हो, तो कौन-से विकल्प बचेंगे? फिर यही दो और तीन कथनों के लिए।')}</p>
      <div className="tkl__sbs-tabs" role="tablist" aria-label={say('Question format', 'प्रश्न का प्रकार')}>
        <button type="button" role="tab" aria-selected={fmt === 'which'} onClick={() => setFmt('which')}>{say('“Which of the statements” questions', '“कौन-से कथन सही हैं” वाले प्रश्न')}</button>
        <button type="button" role="tab" aria-selected={fmt === 'howmany'} onClick={() => setFmt('howmany')}>{say('“How many are correct” questions', '“कितने सही हैं” वाले प्रश्न')}</button>
      </div>
      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">{say('Statements in the question', 'प्रश्न में कथन')}</th><th scope="col">{say('You are sure of', 'पक्के पता')}</th><th scope="col">{say('Chance of getting it right', 'सही होने की संभावना')}</th>{fmt === 'which' && <th scope="col">{say('Only the answer left', 'सिर्फ़ उत्तर बचा')}<small className="tkl__th-sub">{say('no guess needed', 'तुक्का नहीं लगाना पड़ा')}</small></th>}<th scope="col">{say('Marks per 10', 'हर 10 पर अंक')}</th></tr></thead>
          <tbody>
            {ns.map((n) => rows.filter((r) => r.n === n).map((r, j) => (
              <tr key={`${n}-${r.known}`} className={j === 0 ? 'is-first' : ''}>
                <td>{j === 0 ? say(`${n} statements`, `${n} कथन`) : ''}</td>
                <td>{r.known === 0 ? say('none', 'कोई नहीं') : say(`${r.known} of ${n}`, `${n} में से ${r.known}`)}</td>
                <td><b>{Math.round(r.chance)}%</b></td>
                {fmt === 'which' && <td>{r.known ? `${Math.round(r.outright)}%` : '–'}</td>}
                <td className={r.per10 >= 1 ? 'is-p' : ''}><b>{sign(r.per10)}</b></td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
      <p className="tk__note">{say(<>{fmt === 'which' && '“Only the answer left”: how often the statements you are sure of rule out the other three options, so you can mark the answer without guessing. '}The chance assumes you guess at random among whatever is left.</>, <>{fmt === 'which' && '“सिर्फ़ उत्तर बचा”: पक्के पता कथन कितनी बार बाकी तीनों विकल्प काट देते हैं, ताकि बिना तुक्के के उत्तर चुना जा सके। '}संभावना यह मानकर निकाली गई है कि बचे हुओं में से आप बिना सोचे चुनते हैं।</>)}</p>

      <div className="tkl__marks-say">
        {fmt === 'which' ? (
          <>
            {w3 && <p>{say(<><b>One sure statement out of three</b> lifts you from 25% to {Math.round(w3.chance)}%: {sign(w3.per10)} marks per 10 questions, more than the working tricks earn together.
              {w32 && <> Sure of two out of three, and it is {Math.round(w32.chance)}%; about half the time ({Math.round(w32.outright)}%) only the answer is left.</>}</>, <><b>तीन में से एक पक्का कथन</b> आपको 25% से {Math.round(w3.chance)}% पर ले जाता है: हर 10 प्रश्नों पर {sign(w3.per10)} अंक, काम करने वाली सारी ट्रिक से ज़्यादा।
              {w32 && <> तीन में से दो पक्के हों, तो {Math.round(w32.chance)}%; और करीब आधी बार ({Math.round(w32.outright)}%) सिर्फ़ उत्तर ही बचता है।</>}</>)}</p>}
            <p>{say(<><b>Why it works so well:</b> UPSC builds the four options from combinations like “1 only”, “1 and 2”, “2 and 3”, “1, 2 and 3”. Each statement is in some options and
              not others, so knowing it splits the options roughly in half.</>, <><b>यह इतना असरदार क्यों है:</b> UPSC चारों विकल्प “केवल 1”, “1 और 2”, “2 और 3”, “1, 2 और 3” जैसे मेलों से बनाता है। हर कथन कुछ विकल्पों में होता है और
              कुछ में नहीं, इसलिए उसे जान लेने से विकल्प करीब आधे-आधे बँट जाते हैं।</>)}</p>
          </>
        ) : (
          <>
            <p>{say(<><b>“How many” questions are different.</b> The options are just counts (only one, only two, all, none), so knowing one statement removes at most one count.
              {h41 && <> With four statements, being sure of one leaves you at {Math.round(h41.chance)}%, no better than a blind guess.</>} You need to be sure of all but one or two statements
              before it pays.</>, <><b>“कितने” वाले प्रश्न अलग हैं।</b> वहाँ विकल्प सिर्फ़ गिनती हैं (केवल एक, केवल दो, सभी, कोई नहीं), इसलिए एक कथन जानने से ज़्यादा से ज़्यादा एक गिनती कटती है।
              {h41 && <> चार कथन हों और एक पक्का हो, तो भी आप {Math.round(h41.chance)}% पर ही रहते हैं, यानी तुक्के से बेहतर नहीं।</>} फ़ायदा तभी शुरू होता है जब एक-दो को छोड़कर बाकी सारे कथन पक्के हों।</>)}</p>
            <p>{say(<><b>What to do:</b> in a “how many” question, knowing one or two statements is not enough by itself.
              The one exception is a question with four items: “Only two” was the answer about half the time (see “Which option is usually right?” below), so lean to it if what you know allows it.
              In a “which” question, one sure statement is already enough to attempt.</>, <><b>क्या करें:</b> “कितने” वाले प्रश्न में एक-दो कथन जानना अपने आप में काफ़ी नहीं है।
              एक ही अपवाद है, चार बातों वाला प्रश्न: वहाँ करीब आधी बार “केवल दो” उत्तर था (नीचे “कौन-सा विकल्प अक्सर सही होता है?” देखें)। इसलिए आपकी जानकारी इसके खिलाफ़ न हो, तो उसी ओर झुकें।
              “कौन-से” वाले प्रश्न में एक पक्का कथन भी प्रश्न करने के लिए काफ़ी है।</>)}</p>
          </>
        )}
      </div>

      <h3 className="tkl__marks-h">{say('A worked example', 'हल किया हुआ उदाहरण')}</h3>
      <div className="tkl__know2-ex">
        <p>{say(<>Three statements, and the options are <b>(a) 1 only · (b) 1 and 2 · (c) 2 and 3 · (d) 1, 2 and 3</b>.</>, <>तीन कथन हैं, और विकल्प हैं <b>(a) केवल 1 · (b) 1 और 2 · (c) 2 और 3 · (d) 1, 2 और 3</b>।</>)}</p>
        <ol>
          <li>{say(<>You are sure statement 2 is <em className="is-f">wrong</em>. Cross out every option that includes 2: (b), (c) and (d). Only <b>(a) 1 only</b> is left; the answer, without knowing 1 or 3.</>, <>आपको पक्का पता है कि कथन 2 <em className="is-f">गलत</em> है। जिन विकल्पों में 2 है उन्हें काट दें: (b), (c) और (d)। सिर्फ़ <b>(a) केवल 1</b> बचा; यही उत्तर है, 1 या 3 को जाने बिना।</>)}</li>
          <li>{say(<>Suppose instead you are sure statement 1 is <em className="is-t">correct</em>. Cross out (c), which leaves 1 out. Three options left: 33%, and the guess is now worth marks.</>, <>अब मान लें कि आपको पक्का पता है कि कथन 1 <em className="is-t">सही</em> है। (c) काट दें, क्योंकि उसमें 1 नहीं है। तीन विकल्प बचे: 33%, और अब तुक्का भी फ़ायदे का है।</>)}</li>
          <li>{say('Now add one trick. If statement 3 says “only”, the trick calls it wrong, so (d) scores lowest. You are down to (a) and (b): 50%.', 'अब एक ट्रिक जोड़ें। कथन 3 कहता है कि “केवल यही” होता है, तो ट्रिक उसे गलत कहती है, इसलिए (d) के अंक सबसे कम होते हैं। अब (a) और (b) बचे: 50%।')}</li>
        </ol>
        <p className="tk__note">{say('Knowledge first, tricks last: use what you know to cut, then use the tricks only to choose among what is left.', 'पहले जानकारी, ट्रिक आखिर में: जो पता है उससे विकल्प काटें, फिर ट्रिक सिर्फ़ बचे हुओं में से चुनने के लिए लगाएँ।')}</p>
      </div>

      {subj.length > 0 && (
        <p className="tk__note">{say(<>Subject by subject, one sure statement gives about the same lift everywhere ({Math.round(subj[subj.length - 1].chance)}–{Math.round(subj[0].chance)}%), because it depends on how
          the options are built, not on the subject. So the subjects you know best are where partial knowledge pays most often.</>, <>हर विषय में एक पक्का कथन करीब उतना ही फ़ायदा देता है ({Math.round(subj[subj.length - 1].chance)}–{Math.round(subj[0].chance)}%), क्योंकि यह इस पर टिका है कि विकल्प कैसे बनाए गए हैं,
          विषय पर नहीं। इसलिए जो विषय आपको सबसे अच्छे आते हैं, अधूरी जानकारी भी वहीं सबसे ज़्यादा बार काम आती है।</>)}</p>
      )}
    </section>
  )
}

// what happens to all of this if UPSC changes how it writes questions
function IfUpscChanges({ ext, scoreByYear, base }) {
  const late = scoreByYear?.[scoreByYear.length - 1]
  const mid = scoreByYear?.[scoreByYear.length - 2]
  return (
    <section className="tkl__change" id="if-upsc-changes">
      <h2 className="tk__h2">{say('What if UPSC reads pages like this and changes the pattern?', 'UPSC ऐसे पेज पढ़कर तरीका बदल दे, तो?')}</h2>
      <p className="tk__sub">{say('It can, and in part it already has. To see what a change would break, first ask why these tricks work at all.', 'वह बदल सकता है, और कुछ हद तक बदल भी चुका है। बदलाव से क्या बिगड़ेगा, यह समझने के लिए पहले देखें कि ये ट्रिक काम ही क्यों करती हैं।')}</p>

      <h3>{say('Why the tricks work in the first place', 'ट्रिक काम क्यों करती हैं')}</h3>
      <p>{say(<>UPSC has to make about three of every four options wrong. Usually it does that by changing a correct statement slightly.
        The easiest ways to do that leave marks behind:</>, <>UPSC को हर चार में से करीब तीन विकल्प गलत बनाने होते हैं। आमतौर पर वह किसी सही कथन को ज़रा-सा बदलकर ऐसा करता है। इसके सबसे आसान तरीके अपना निशान छोड़ जाते हैं:</>)}</p>
      <ul className="tkl__change-list">
        <li>{say(<><b>It adds a word that overreaches.</b> “Some listed companies” becomes “<i>all</i> listed companies”. That is why “only / all / never” statements are usually wrong.</>, <><b>वह ऐसा शब्द जोड़ता है जो बात को हद से आगे ले जाए।</b> “कुछ सूचीबद्ध कंपनियाँ” बन जाता है “<i>सभी</i> सूचीबद्ध कंपनियाँ”। इसीलिए अपवाद न छोड़ने वाले कथन अक्सर गलत होते हैं।</>)}</li>
        <li>{say(<><b>It swaps who does what.</b> The RBI’s job is given to SEBI, or one ministry’s scheme to another ministry.</>, <><b>वह बदल देता है कि कौन क्या करता है।</b> RBI का काम SEBI को दे दिया, या एक मंत्रालय की योजना दूसरे मंत्रालय को।</>)}</li>
        <li>{say(<><b>It adds a second fact that is wrong.</b> A correct first half, then “while…” or “but…” carrying the error.</>, <><b>वह एक दूसरा, गलत तथ्य जोड़ देता है।</b> पहला हिस्सा सही, फिर “जबकि…” या “किंतु…” के साथ गलती।</>)}</li>
        <li>{say(<><b>True statements are written carefully.</b> The key has to survive objections from lakhs of candidates, so a statement meant to be true is hedged: “may”, “can”, “generally”.</>, <><b>सही कथन सँभलकर लिखे जाते हैं।</b> उत्तर कुंजी को लाखों अभ्यर्थियों की आपत्तियाँ झेलनी होती हैं, इसलिए जिस कथन को सही रखना हो उसमें गुंजाइश छोड़ी जाती है: “हो सकता है”, “कुछ”, “सामान्यतः”।</>)}</li>
      </ul>

      <h3>{say('What UPSC could do, and what that would mean', 'UPSC क्या कर सकता है, और उसका क्या असर होगा')}</h3>
      <div className="tkl__change-grid">
        <div>
          <h4>{say('1. Put absolute words in correct statements', '1. सही कथनों में भी सीमा बाँधने वाले शब्द रखे')}</h4>
          <p>{say(<>Write true statements like “A Money Bill can be introduced <i>only</i> in the Lok Sabha”, and false ones without “only” or “all”.</>, <>“धन विधेयक <i>केवल</i> लोक सभा में पुरःस्थापित किया जा सकता है” जैसे सही कथन लिखे, और गलत कथनों में “केवल” या “सभी” न रखे।</>)}</p>
          <p className="tkl__change-so">{say(<><b>The catch:</b> this needs facts that really are absolute, and there aren’t many. It already happens sometimes, which is why
            the “only / all / never” trick is right {Math.round(ext.rate)}% of the time, not 100%.</>, <><b>दिक्कत:</b> इसके लिए ऐसे तथ्य चाहिए जिनका सचमुच कोई अपवाद न हो, और वे कम हैं। कभी-कभी ऐसा होता भी है, इसीलिए “कथन कोई अपवाद न छोड़े” वाली ट्रिक 100% नहीं, {Math.round(ext.rate)}% बार सही होती है।</>)}</p>
        </div>
        <div>
          <h4>{say('2. Hide the error in soft wording', '2. नरम भाषा में गलती छिपाए')}</h4>
          <p>{say('Write wrong statements with “may” or “can”.', '“हो सकता है” या “कर सकता है” वाले गलत कथन लिखे।')}</p>
          <p className="tkl__change-so">{say(<><b>The catch:</b> “X can do Y” is hard to prove wrong: one example makes it true. A wrong statement with “can” invites objections to the key,
            so UPSC can only do this with facts that are clearly impossible.</>, <><b>दिक्कत:</b> “यह ऐसा कर सकता है” को गलत साबित करना कठिन है: एक उदाहरण उसे सही कर देता है। ऐसे गलत कथन पर उत्तर कुंजी के खिलाफ़ आपत्तियाँ आएँगी, इसलिए UPSC यह उन्हीं बातों के साथ कर सकता है जो साफ़ तौर पर नामुमकिन हों।</>)}</p>
        </div>
        <div>
          <h4>{say('3. Change the format so options can’t be cut', '3. प्रश्न का रूप ऐसा कर दे कि विकल्प कट न सकें')}</h4>
          <p>{say(<>This has already happened. In 2023, “how many of the above are correct” took 47 of 100 questions and the new Statement I / II (assertion–reason) format took 18.
            In a “how many” question, one statement rarely rules out more than one option, so tricks help less. (In Statement I / II questions, one statement you know is wrong still settles most of it.)</>, <>यह हो चुका है। 2023 में 100 में से 47 प्रश्न “उपर्युक्त में से कितने सही हैं” वाले थे, और नए कथन I / II (अभिकथन–कारण) वाले 18।
            “कितने” वाले प्रश्न में एक कथन शायद ही एक से ज़्यादा विकल्प काटता है, इसलिए ट्रिक कम काम आती हैं। (कथन I / II वाले प्रश्नों में एक कथन गलत पता हो, तो ज़्यादातर बात तय हो जाती है।)</>)}</p>
          <p className="tkl__change-so">{say(<><b>What followed:</b> by 2026 the paper swung back to classic “which statements” questions (63 of 100). Scoring the options was right
            {' '}{late ? `${Math.round(late.rate)}% in ${late.from}–${String(late.to).slice(2)}` : 'less often'}{mid ? `, against ${Math.round(mid.rate)}% in ${mid.from}–${String(mid.to).slice(2)}` : ''},
            still well above the 25% of a blind guess.</>, <><b>फिर क्या हुआ:</b> 2026 तक पेपर वापस पुराने “कौन-से कथन सही हैं” वाले प्रश्नों पर लौट आया (100 में से 63)। विकल्पों को अंक देने का तरीका
            {' '}{late ? `${late.from}–${String(late.to).slice(2)} में ${Math.round(late.rate)}%` : 'पहले से कम'} बार सही था{mid ? `, जबकि ${mid.from}–${String(mid.to).slice(2)} में ${Math.round(mid.rate)}%` : ''}।
            यह तुक्के के 25% से अब भी काफ़ी ऊपर है।</>)}</p>
        </div>
        <div>
          <h4>{say('4. Make the correct-answer pattern random', '4. सही उत्तरों का ढर्रा ही तोड़ दे')}</h4>
          <p>{say('Use “all correct” and “none correct” as often as “two correct”, so “lean true” and “usually two are right” stop working.', '“सभी सही” और “कोई सही नहीं” को “दो सही” जितनी ही बार रखे, ताकि “सही की ओर झुकें” और “अक्सर दो सही होते हैं” काम न करें।')}</p>
          <p className="tkl__change-so">{say(<><b>The catch:</b> this is the easiest change for UPSC, and the first that would bite. Watch the “Which option is usually right?” numbers for the latest
            year; if “none correct” starts to win, the leaning rules have stopped working.</>, <><b>दिक्कत:</b> UPSC के लिए यह सबसे आसान बदलाव है, और सबसे पहले इसी का असर दिखेगा। सबसे नए वर्ष के लिए “कौन-सा विकल्प अक्सर सही होता है?” के आँकड़े देखते रहें; “कोई सही नहीं” जीतने लगे, तो झुकाव वाले नियम काम करना बंद कर चुके हैं।</>)}</p>
        </div>
      </div>

      <h3>{say('How to stay safe either way', 'दोनों हाल में सुरक्षित कैसे रहें')}</h3>
      <ul className="tkl__rules">
        <li>{say(<><b>The page re-checks every year.</b> Each card’s “See the proof” shows how the trick did in each four-year block, and new answer keys are added when they come out.
          If a trick drops to its “without the trick” number ({Math.round(base)}% for “lean true”), it has stopped working. That has already happened to
          exact years and dates and to statements packed with facts, so they are now under “Last resort”.</>, <><b>यह पेज हर साल दोबारा जाँचता है।</b> हर कार्ड का “सबूत देखें” बताता है कि चार-चार साल के हर खंड में ट्रिक कैसी रही, और नई उत्तर कुंजियाँ आते ही जोड़ी जाती हैं।
          कोई ट्रिक गिरकर अपनी “ट्रिक के बिना” वाली संख्या पर आ जाए (“सही की ओर झुकें” के लिए {Math.round(base)}%), तो उसने काम करना बंद कर दिया है। सटीक वर्ष और तारीख, और
          तथ्यों से भरे कथनों के साथ ऐसा हो चुका है, इसलिए वे अब “आखिरी सहारा” में हैं।</>)}</li>
        <li>{say(<><b>Tricks tied to how facts are written last longest.</b> Absolute words being rarely exactly true is a fact about knowledge, not a UPSC habit. Habits like letter
          patterns and option length are the first to go, and most of them already don’t work.</>, <><b>तथ्यों के स्वभाव पर टिकी ट्रिक सबसे लंबी चलती हैं।</b> बिना अपवाद वाली बात शायद ही कभी सच होती है, यह दुनिया का स्वभाव है, UPSC की आदत नहीं। अक्षरों का ढर्रा और विकल्प की लंबाई जैसी आदतें सबसे पहले बदलती हैं, और उनमें से ज़्यादातर अब भी काम नहीं करतीं।</>)}</li>
        <li>{say(<><b>Never let a trick overrule what you know.</b> If UPSC flips a pattern, the student who used tricks only as a tie-breaker loses a mark or two;
          the student who answered whole questions on tricks loses many.</>, <><b>ट्रिक को अपनी जानकारी से ऊपर न रखें।</b> UPSC कोई ढर्रा पलट दे, तो जिसने ट्रिक सिर्फ़ दो विकल्पों में से चुनने के लिए लगाई, उसके एक-दो अंक जाते हैं; जिसने पूरे प्रश्न ट्रिक से किए, उसके बहुत सारे।</>)}</li>
        <li>{say(<><b>Trust tricks less in a new format.</b> In the first year of a new format, there is no answer-key evidence yet. Answer those questions on knowledge alone.</>, <><b>नए रूप वाले प्रश्नों में ट्रिक पर कम भरोसा करें।</b> पहले साल में उत्तर कुंजी का कोई सबूत नहीं होता। ऐसे प्रश्न सिर्फ़ जानकारी से करें।</>)}</li>
      </ul>
    </section>
  )
}

// how often tricks pile up on one question, whether they agree, how that went over the years, real examples, rules of thumb
function Overlap({ tricks, o, score, byYear }) {
  const rows = o.coverage.map((cv, k) => ({ ...cv, one: o.one.by_year[k], agree: o.agree.by_year[k], score: byYear?.[k] }))
  const rates = (byYear || []).filter((r) => r.n >= 10).map((r) => Math.round(r.rate))
  return (
    <div className="tkl__overlap">
      <h3>{say('How often tricks meet on one question', 'एक ही प्रश्न पर कितनी बार कई ट्रिक लगती हैं')}</h3>
      <p className="tk__sub">{say(<>Out of {o.statement_questions} statement questions since 2011, at least one working word trick flags a statement in <b>{o.q_one} ({pc(o.q_one, o.statement_questions)}%)</b>.
        Two or more tricks flag the same question in <b>{o.q_two} ({pc(o.q_two, o.statement_questions)}%)</b>, and three or more in {o.q_three}.
        The two tricks that count options (“in 3 of the 4”, “in only 1”) are left out here, because they flag most statements and are right 75% of the time by chance alone.</>, <>2011 से अब तक कथनों वाले {o.statement_questions} प्रश्नों में से <b>{o.q_one} ({pc(o.q_one, o.statement_questions)}%)</b> में भाषा वाली कम से कम एक काम की ट्रिक किसी कथन पर लगती है।
        एक ही प्रश्न पर दो या ज़्यादा ट्रिक <b>{o.q_two} ({pc(o.q_two, o.statement_questions)}%)</b> में लगती हैं, और तीन या ज़्यादा {o.q_three} में।
        विकल्प गिनने वाली दोनों ट्रिक (“4 में से 3 में”, “सिर्फ़ 1 में”) यहाँ नहीं गिनी गईं, क्योंकि वे ज़्यादातर कथनों पर लगती हैं और संयोग से ही 75% बार सही होती हैं।</>)}</p>
      <div className="tkl__agree">
        <div className="is-ok"><b>{Math.round(o.one.rate)}%</b><span>{say(<>right when <b>one</b> working trick flags a statement<small>{o.one.n.toLocaleString('en-IN')} statements</small></>, <>सही, जब काम की <b>एक</b> ट्रिक किसी कथन पर लगे<small>{o.one.n.toLocaleString('en-IN')} कथन</small></>)}</span></div>
        <div className="is-good"><b>{Math.round(o.agree.rate)}%</b><span>{say(<>right when <b>two or more agree</b> on the same statement<small>{o.agree.n} statements</small></>, <>सही, जब एक ही कथन पर <b>दो या ज़्यादा ट्रिक सहमत</b> हों<small>{o.agree.n} कथन</small></>)}</span></div>
        <div className="is-bad"><b>{Math.round(o.clash.rate_true)}%</b><span>{say(<>true when tricks <b>disagree</b> (one says true, one false)<small>{o.clash.n} statements: too few to pick a side</small></>, <>कथन सही, जब ट्रिक <b>टकराएँ</b> (एक सही कहे, एक गलत)<small>{o.clash.n} कथन: किसी एक ओर जाने के लिए बहुत कम</small></>)}</span></div>
      </div>

      <h4>{say('Over the years', 'वर्षों के साथ')}</h4>
      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">{say('Years', 'वर्ष')}</th><th scope="col">{say('Questions with 2+ tricks', '2+ ट्रिक वाले प्रश्न')}</th><th scope="col">{say('One trick right', 'एक ट्रिक सही')}</th><th scope="col">{say('Tricks agreeing right', 'सहमत ट्रिक सही')}</th><th scope="col">{say('Scoring the options right', 'अंक देना सही')}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.from}>
                <td>{r.from}–{String(r.to).slice(2)}</td>
                <td>{say(`${r.two} of ${r.questions}`, `${r.questions} में से ${r.two}`)} ({pc(r.two, r.questions)}%)</td>
                <td>{r.one.n ? `${Math.round(r.one.rate)}%` : '–'} <small>{say('of', 'कुल')} {r.one.n}</small></td>
                <td>{r.agree.n ? `${Math.round(r.agree.rate)}%` : '–'} <small>{say('of', 'कुल')} {r.agree.n}</small></td>
                <td>{r.score?.n ? `${Math.round(r.score.rate)}%` : '–'} <small>{say('of', 'कुल')} {r.score?.n || 0}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tk__note">{say('“Scoring the options right” is how often the option with the best score (below) was the answer; a random pick gets 25%.', '“अंक देना सही” बताता है कि सबसे ज़्यादा अंक वाला विकल्प (नीचे देखें) कितनी बार उत्तर था; तुक्का 25% बार लगता है।')}</p>

      <h4>{say('Real examples', 'असली उदाहरण')}</h4>
      <div className="tkl__overlap-ex">
        {o.ex_agree_right[0] && <OverlapEx tricks={tricks} e={o.ex_agree_right[0]} tone="good" head={say('Tricks agreed, and they were right', 'ट्रिक सहमत थीं, और सही निकलीं')} />}
        {o.ex_agree_wrong[0] && <OverlapEx tricks={tricks} e={o.ex_agree_wrong[0]} tone="bad" head={say('Tricks agreed, and they were wrong', 'ट्रिक सहमत थीं, और गलत निकलीं')} />}
        {o.ex_clash[0] && <OverlapEx tricks={tricks} e={o.ex_clash[0]} tone="ok" head={say('Tricks disagreed', 'ट्रिक टकराईं')} />}
      </div>

      <h4>{say('How to combine tricks, and when to stop trusting them', 'ट्रिक को साथ कैसे लगाएँ, और कब उन पर भरोसा छोड़ें')}</h4>
      <ul className="tkl__rules">
        <li>{say(<><b>Two agreeing tricks are stronger than one.</b> One trick alone was right {Math.round(o.one.rate)}% of the time; two agreeing on the same statement, {Math.round(o.agree.rate)}%.</>, <><b>दो सहमत ट्रिक एक से मज़बूत हैं।</b> अकेली एक ट्रिक {Math.round(o.one.rate)}% बार सही थी; एक ही कथन पर दो सहमत हों, तो {Math.round(o.agree.rate)}%।</>)}</li>
        <li>{say(<><b>One flag: cut. Several flags: score.</b> With several, give +1 or −1 per trick and pick the top score. Cutting with every trick threw out the answer more often.</>, <><b>एक ट्रिक लगे: काटें। कई लगें: अंक दें।</b> कई हों, तो हर ट्रिक का +1 या −1 दें और सबसे ज़्यादा अंक वाला चुनें। हर ट्रिक से काटने पर उत्तर ज़्यादा बार बाहर हुआ।</>)}</li>
        <li>{say(<><b>When two tricks disagree, neither wins by default.</b> Leave that statement out of the score and judge the fact. “When two tricks disagree” below shows how each pair went.</>, <><b>दो ट्रिक टकराएँ, तो कोई अपने आप नहीं जीतती।</b> उस कथन को अंकों से बाहर रखें और तथ्य से परखें। हर जोड़ी का हाल नीचे “जब दो ट्रिक आपस में टकराएँ” में है।</>)}</li>
        <li>{say(<><b>Even agreeing tricks miss about 1 time in {Math.max(2, Math.round(100 / (100 - o.agree.rate)))}.</b> If you actually know the fact, the fact wins.</>, <><b>सहमत ट्रिक भी करीब {Math.max(2, Math.round(100 / (100 - o.agree.rate)))} में से 1 बार चूकती हैं।</b> तथ्य सचमुच पता हो, तो तथ्य ही जीतता है।</>)}</li>
        <li>{say(<><b>Flip it for “NOT correct” questions.</b> The statements the tricks call false are the ones the answer should include.</>, <><b>“सही नहीं है” वाले प्रश्नों में उलटा करें।</b> ट्रिक जिन कथनों को गलत कहे, उत्तर में वही होने चाहिए।</>)}</li>
        {rates.length > 1 && <li>{say(<><b>Scoring is uneven from period to period.</b> The best-scored option was right between {Math.min(...rates)}% and {Math.max(...rates)}% of the time
          in four-year blocks ({Math.round(score.rate)}% overall, against 25% for a random pick). Use it to break a tie between two options, not to answer a question you haven’t read.</>, <><b>अंक देने का तरीका हर दौर में बराबर नहीं चला।</b> चार-चार साल के खंडों में सबसे ज़्यादा अंक वाला विकल्प {Math.min(...rates)}% से {Math.max(...rates)}% बार सही था
          (कुल {Math.round(score.rate)}%, जबकि तुक्का 25%)। इसे दो विकल्पों में से चुनने के लिए लगाएँ, बिना पढ़े प्रश्न का उत्तर देने के लिए नहीं।</>)}</li>}
        <li>{say(<><b>Stop when only “Last resort” tricks fire.</b> They add nothing to the score but noise. See “Can tricks alone still earn marks?” below.</>, <><b>सिर्फ़ “आखिरी सहारा” वाली ट्रिक लगें, तो रुक जाएँ।</b> वे अंकों में शोर के सिवा कुछ नहीं जोड़तीं। नीचे “क्या सिर्फ़ ट्रिक से अंक मिल सकते हैं?” देखें।</>)}</li>
      </ul>
    </div>
  )
}

function OverlapEx({ tricks, e, tone, head }) {
  const text = lineIn(e.q, e.text)
  const idOf = (x) => tricks.find((t) => (t.english ?? t.title) === x)?.id
  return (
    <figure className={`tkl__oex is-${tone}`}>
      <figcaption>{head} · <QLink id={e.q} year={e.year} /></figcaption>
      <p>“{text}”</p>
      <ul>{e.by.map((b, k) => <li key={k}><Clue words={marksIn(idOf(b.trick), text, b.clue)} />{titleIn(tricks, b.trick)} → <b>{b.says ? say('true', 'सही') : say('false', 'गलत')}</b></li>)}</ul>
      <p className="tkl__oex-key">{say('Answer key:', 'उत्तर कुंजी:')} <b className={e.true ? 'is-t' : 'is-f'}>{e.true ? say('true', 'सही') : say('false', 'गलत')}</b></p>
    </figure>
  )
}

function Verdict({ v }) {
  const d = verdictOf(v)
  return <span className={`tk__v tk__v--${d.tone}`}>{d.label}</span>
}

function TrickCard({ t, tricks, sub, onPractise, walk, setWalk }) {
  const pr = t.practice?.length || 0
  const d = verdictOf(t.verdict)
  const thing = t.unit === 'questions' ? say('questions', 'प्रश्नों') : say('statements', 'कथनों')
  return (
    <article className={`tkl__card tkl__card--${d.tone}`} id={`trick-${t.id}`}>
      <div className="tkl__top">
        <span className="tkl__src">{SOURCE(t)}</span>
        <Verdict v={t.verdict} />
      </div>
      <h3>{t.title}</h3>
      <p className="tkl__claim">{t.tested_claim && <b>{say('The claim we tested:', 'जो दावा जाँचा गया:')} </b>}{t.claim}</p>
      {t.why && <p className="tkl__idea"><b>{say('Why it works:', d.group === 'skip' ? 'इसके पीछे की सोच:' : 'इसके पीछे का तर्क:')}</b> {t.why}</p>}
      {sub && <p className="tkl__card-sub">{say(<>In {sub.subject}: right <b>{Math.round(sub.rate)}%</b> of {sub.n} {sub.n === 1 ? 'time' : 'times'}{sub.n < FEW_IN_SUBJECT ? ' (too few to trust)' : ''}</>, <>{sub.subject} में {sub.n} बार आई: <b>{Math.round(sub.rate)}%</b> सही{sub.n < FEW_IN_SUBJECT ? ' (भरोसे के लिए बहुत कम)' : ''}</>)}</p>}

      {t.rate != null && t.n > 0 && (
        <div className={`tkl__score${isFew(t) ? ' is-few' : ''}`}>
          <b>{Math.round(t.rate)}%</b>
          <span>{scoreText(t)}{t.base != null && <><br />{say('without the trick:', 'ट्रिक के बिना:')} {Math.round(t.base)}%</>}</span>
        </div>
      )}
      {t.n > 0 && <Bar held={t.held} failed={t.failed} base={t.base} />}
      {t.base_why && (
        <details className="tkl__why">
          <summary>{say(<>Why is it {Math.round(t.base)}% without the trick?</>, <>ट्रिक के बिना {Math.round(t.base)}% क्यों?</>)}</summary>
          <p>{t.base_why}</p>
        </details>
      )}
      <p className="tkl__verdict">
        {t.verdict_note || (d.group === 'use' && isFew(t) ? say(`It leans the right way, but it came up only ${t.n} times. That is too few to trust the exact score, so use it only to break a tie.`, `झुकाव सही ओर है, पर यह सिर्फ़ ${t.n} बार आई है। इतने कम में स्कोर पर पूरा भरोसा नहीं किया जा सकता, इसलिए इसे तभी लगाएँ जब दो विकल्पों में अटके हों।`) : d.text)}
      </p>
      {t.look && (
        <div className="tkl__look" lang="hi">
          <h4>हिंदी पेपर में ऐसे दिखता है</h4>
          <p>{t.look}</p>
          {t.cues?.length > 0 && (
            <ul>{t.cues.map(([words, n, k]) => (
              <li key={words} className={n < FEW ? 'is-few' : ''}><b>{words}</b> <span>{n} में से {k} कथन {t.predicts === 'correct' ? 'सही' : 'गलत'} ({Math.round((100 * k) / n)}%){n < FEW ? ' · भरोसे के लिए बहुत कम' : ''}</span></li>
            ))}
              <li className="is-ref"><b>कोई भी कथन</b> <span>{Math.round(t.predicts === 'correct' ? t.cue_base : 100 - t.cue_base)}% {t.predicts === 'correct' ? 'सही' : 'गलत'}</span></li>
            </ul>
          )}
        </div>
      )}
      {t.how?.length > 0 && (
        <div className={`tkl__how${d.group === 'skip' ? ' is-skip' : ''}`}>
          <h4>{d.group === 'skip' ? say('What to do instead', 'इसके बजाय क्या करें') : say('How to use it', 'कैसे लगाएँ')}</h4>
          <ol>{t.how.map((x, k) => <li key={k}>{x}</li>)}</ol>
        </div>
      )}
      <Example t={t} tricks={tricks} />

      <details className="tkl__proof">
        <summary>{say('See the proof', 'सबूत देखें')}</summary>
        <div className="tkl__proof-body">
          {t.by_year && <YearBars rows={t.by_year} base={t.base} />}
          <p>{say(<>Checked on <b>{t.n}</b> {thing}{t.subjects?.length ? ` in ${t.subjects.join(' and ')}` : ''}: it was right <b>{t.held}</b> {times(t.held)} and wrong <b>{t.failed}</b>.</>, <><b>{t.n}</b> {thing} पर जाँची गई{t.subjects?.length ? ` (${t.subjects.map(subjectIn).join(' और ')})` : ''}: <b>{t.held}</b> बार सही और <b>{t.failed}</b> बार गलत निकली।</>)}</p>
          {t.note && <p className="tk__note">{t.note}</p>}
          {t.extra_line && <p className="tk__note">{t.extra_line}</p>}
          {t.compare && <p className="tk__note">{say(`${t.compare.label}: ${t.compare.rate}% (of ${t.compare.n}).`, `छोटे, सीधे कथन सही निकले: ${t.compare.rate}% (कुल ${t.compare.n})।`)}</p>}

          {t.elim && t.elim.questions > 0 && (
            <div className="tk__elim">
              <h4>{say(<>What that did to the options, in {t.elim.questions} {qn(t.elim.questions)}</>, <>इससे विकल्पों पर क्या असर हुआ, {t.elim.questions} प्रश्नों में</>)}</h4>
              <ul>
                <li className="is-good"><b>{t.elim.decisive}</b> {say(<>{times(t.elim.decisive)} it led straight to the answer</>, <>बार सीधे उत्तर तक पहुँचाया</>)}<ElimQs list={t.elim.qs?.decisive} /></li>
                <li className="is-ok"><b>{t.elim.narrowed}</b> {say(<>{times(t.elim.narrowed)} it cut some wrong options</>, <>बार कुछ गलत विकल्प काटे</>)}<ElimQs list={t.elim.qs?.narrowed} /></li>
                <li className="is-bad"><b>{t.elim.misled}</b> {say(<>{times(t.elim.misled)} it threw out the right answer</>, <>बार सही उत्तर ही काट दिया</>)}<ElimQs list={t.elim.qs?.misled} /></li>
              </ul>
            </div>
          )}

          {t.table && <PairTable rows={t.table} />}
          {t.pairs?.length > 0 && (
            <div className="tk__examples">
              <h4>{say('The opposite pairs UPSC has set', 'UPSC ने जो उलटे जोड़े दिए हैं')}</h4>
              <ul>{t.pairs.map((p, k) => (
                <li key={k}><QLink id={p.q} year={p.year} /> “{lineIn(p.q, p.a)}” / “{lineIn(p.q, p.b)}” <small>{p.both_true ? say('both correct', 'दोनों सही') : say('not both correct', 'दोनों साथ सही नहीं')}</small></li>
              ))}</ul>
            </div>
          )}

          {t.by_subject?.length > 1 && (
            <div className="tk__subjects">
              <h4>{say('By subject', 'विषय के हिसाब से')}</h4>
              <div className="tk__chips">
                {t.by_subject.map(([s, n, r]) => <span key={s} className="tk__chip">{subjectIn(s)} <b>{Math.round(r)}%</b> <small>{say(`of ${n}`, `${n} में`)}</small></span>)}
              </div>
            </div>
          )}

          {(t.examples_held?.length > 0 || t.examples_failed?.length > 0) && (
            <div className="tk__examples tk__examples--two">
              {t.examples_held?.length > 0 && <Examples title={say('Where it worked', 'जहाँ चली')} items={t.examples_held} />}
              {t.examples_failed?.length > 0 && <Examples title={say('Where it slipped', 'जहाँ चूकी')} items={t.examples_failed} />}
            </div>
          )}
        </div>
      </details>

      <div className="tkl__actions">
        {t.walk && <button type="button" className="btn btn--primary tkl__walk-btn" onClick={() => setWalk({})}>{say('▶ Show me step by step', '▶ कदम-दर-कदम दिखाएँ')}</button>}
        {pr > 0 && (
          <button type="button" className="btn tkl__try" onClick={onPractise}>
            {d.group === 'skip' ? say(`See where it fails on ${pr} PYQ${pr > 1 ? 's' : ''} →`, `${pr} PYQ पर देखें कि यह कहाँ चूकती है →`) : say(`Try it on ${pr} PYQ${pr > 1 ? 's' : ''} →`, `${pr} PYQ पर आज़माएँ →`)}
          </button>
        )}
      </div>
      {walk && <Walkthrough t={t} group={d.group} step={walk.step || 0} setStep={(f) => setWalk({ step: typeof f === 'function' ? f(walk.step || 0) : f })} onClose={() => setWalk(null)} />}
    </article>
  )
}

function Bar({ held, failed, base }) {
  const n = held + failed
  if (!n) return null
  return (
    <div className="tk__bar" aria-hidden="true">
      <span className="tk__bar-held" style={{ width: `${(100 * held) / n}%` }} />
      <span className="tk__bar-failed" style={{ width: `${(100 * failed) / n}%` }} />
      {base != null && <i className="tkl__guess" style={{ left: `${base}%` }} />}
    </div>
  )
}

function Examples({ title, items }) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((e, k) => (
          <li key={k}>
            <QLink id={e.q} year={e.year} />{' '}
            {'option' in e ? <>{lineIn(e.q, e.text)} <i>{say('Trick’s pick:', 'ट्रिक का चुनाव:')} {lineIn(e.q, e.option)}{e.answer ? `; ${say('answer', 'उत्तर')}: ${lineIn(e.q, e.answer)}` : ''}</i></>
              : <>“{lineIn(e.q, e.text)}” <small className={e.true ? 'is-true' : 'is-false'}>{e.true ? say('correct', 'सही') : say('wrong', 'गलत')}</small></>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// the words in a statement that set a trick off, before the trick's name: “every” · Extreme words…
function Clue({ words }) {
  if (!words?.length) return null
  return <><span className="tkl__clue">{words.map((w, k) => <span key={k}>{k > 0 && ', '}“{w}”</span>)}</span>{' · '}</>
}

// highlight the clue words inside a statement
function Marked({ text, marks }) {
  if (!marks?.length) return text
  const esc = marks.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(`(${esc.join('|')})`, 'g'))
  return parts.map((p, k) => (marks.includes(p) ? <mark key={k} className="tkw__mark">{p}</mark> : p))
}

const ROMAN = ['1', '2', '3', '4', '5', '6']
const LET = ['a', 'b', 'c', 'd']

// a tutorial on one real PYQ: read, spot the clue, decide, cut, check
function Walkthrough({ t, group, step, setStep, onClose }) {
  const w = t.walk
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setStep((s) => Math.min(s + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(s - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
  })
  const how = t.how || []
  const isSt = w.kind === 'statements'
  const flagged = isSt ? w.statements.map((x, i) => [x, i]).filter(([x]) => 'says' in x) : []
  const countTrick = t.id.startsWith('option-count')
  const ansCut = isSt && w.options[w.answer]?.cut != null
  const english = () => isSt
    ? [
        { title: 'Read the question', text: 'Start like you would in the exam: read the question and each statement. Don’t look at the options yet.' },
        { title: 'Spot the clue', text: countTrick
            ? 'Now look at the options and count how many of them include each statement.'
            : how[0] || 'Look for the clue words.' },
        { title: 'Decide what the trick says', text: flagged.map(([x, i]) => `Statement ${ROMAN[i]} is probably ${x.says ? 'true' : 'false'}.`).join(' ') +
            (how[1] && !countTrick ? ` ${how[1]}` : '') },
        { title: 'Cut the options', text: `Cross out every option that disagrees. ${w.left === 1 ? 'Only one option is left.' : `${w.left} options are left; pick between them with what you know.`}` },
        { title: 'Check with the answer key', text: ansCut
            ? `The answer is (${LET[w.answer]}), and the trick crossed it out. Across all PYQs it worked only ${t.held} of ${t.n} times. That’s why it is a “Last resort”: judge the facts instead.`
            : `The answer is (${LET[w.answer]}). ${w.left === 1 ? 'The trick alone got you there.' : 'The trick narrowed it down and the answer was among the options left.'}` +
            (group !== 'use' ? ` It worked here, but across all PYQs it worked only ${t.held} of ${t.n} times, so don’t lean on it.` : '') },
      ]
    : [
        { title: 'Read the question', text: 'Read the question and all four options first.' },
        { title: 'Apply the trick', text: how.slice(0, 2).join(' ') || t.claim },
        { title: 'Check with the answer key', text: `The answer is (${LET[w.answer]}). ${w.pick === w.answer ? 'The trick picked it.' : 'The trick picked the wrong option here.'}` +
            (group === 'skip' ? ` Across all PYQs it worked only ${t.held} of ${t.n} times, no better than a random pick. That’s why it is a “Last resort”.`
              : group !== 'use' ? ` Across all PYQs it worked ${t.held} of ${t.n} times, so treat it as a hint only.` : '') },
      ]
  const pickLeft = w.left === 1 ? 'सिर्फ़ एक विकल्प बचा।' : `${w.left} विकल्प बचे; इनमें से अपनी जानकारी से चुनें।`
  const hindi = () => (isSt
    ? [
        { title: 'प्रश्न पढ़ें', text: 'परीक्षा की तरह शुरू करें: प्रश्न और हर कथन पढ़ें। विकल्प अभी न देखें।' },
        { title: 'संकेत पहचानें', text: countTrick ? 'अब विकल्प देखें और गिनें कि हर कथन कितने विकल्पों में है।' : how[0] },
        { title: 'ट्रिक क्या कहती है, तय करें', text: flagged.map(([x, i]) => `कथन ${ROMAN[i]} शायद ${x.says ? 'सही' : 'गलत'} है।`).join(' ') + (how[1] && !countTrick ? ` ${how[1]}` : '') },
        { title: 'विकल्प काटें', text: `जो विकल्प इससे सहमत न हों, सबको काट दें। ${pickLeft}` },
        { title: 'उत्तर कुंजी से मिलाएँ', text: ansCut
            ? `उत्तर (${LET[w.answer]}) है, और ट्रिक ने उसी को काट दिया। सभी PYQ में यह ${t.n} में से सिर्फ़ ${t.held} बार सही थी। इसीलिए यह “आखिरी सहारा” है: तथ्य परखें।`
            : `उत्तर (${LET[w.answer]}) है। ${w.left === 1 ? 'अकेली ट्रिक ने वहाँ पहुँचा दिया।' : 'ट्रिक ने विकल्प घटाए, और उत्तर बचे हुओं में था।'}${group !== 'use' ? ` यहाँ यह चली, पर सभी PYQ में ${t.n} में से सिर्फ़ ${t.held} बार सही थी, इसलिए इस पर टिकें नहीं।` : ''}` },
      ]
    : [
        { title: 'प्रश्न पढ़ें', text: 'पहले प्रश्न और चारों विकल्प पढ़ें।' },
        { title: 'ट्रिक लगाएँ', text: how.slice(0, 2).join(' ') || t.claim },
        { title: 'उत्तर कुंजी से मिलाएँ', text: `उत्तर (${LET[w.answer]}) है। ${w.pick === w.answer ? 'ट्रिक ने यही चुना था।' : 'ट्रिक ने यहाँ गलत विकल्प चुना।'}${group === 'skip'
            ? ` सभी PYQ में यह ${t.n} में से सिर्फ़ ${t.held} बार सही थी, तुक्के से बेहतर नहीं। इसीलिए यह “आखिरी सहारा” है।`
            : group !== 'use' ? ` सभी PYQ में यह ${t.n} में से ${t.held} बार सही थी, इसलिए इसे सिर्फ़ इशारा मानें।` : ''}` },
      ])
  const steps = isHindi() ? hindi() : english()
  const last = steps.length - 1
  const S = steps[step]
  const showOptions = isSt ? step >= 1 : true
  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`${say('Step by step', 'कदम-दर-कदम')}: ${t.title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel tkw">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">{say('Step by step', 'कदम-दर-कदम')} · <QLink id={w.q} year={w.year} /></p>
            <h2>{t.title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label={say('Close', 'बंद करें')}>×</button>
        </header>

        <ol className="tkw__dots" aria-label={say('Steps', 'कदम')}>
          {steps.map((x, k) => (
            <li key={k} className={k === step ? 'is-on' : k < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(k)} aria-label={`${say('Step', 'कदम')} ${k + 1}: ${x.title}`}>{k + 1}</button>
            </li>
          ))}
        </ol>

        <div className="tkw__say" aria-live="polite">
          <b>{say(`Step ${step + 1} of ${steps.length}`, `${steps.length} में से कदम ${step + 1}`)}: {S.title}</b>
          <p>{S.text}</p>
        </div>

        <div className="tkw__q">
          <p className="tkw__stem">{lineIn(w.q, w.stem)}</p>
          {isSt && (
            <ol className="tkw__sts">
              {w.statements.map((x, i) => {
                const hit = 'says' in x
                const dim = step >= 1 && step < last && !hit
                const verdict = step === last ? (x.true ? say('true', 'सही') : say('false', 'गलत')) : null
                const text = lineIn(w.q, x.text)
                return (
                  <li key={i} className={`${hit && step >= 1 ? 'is-hit' : ''}${dim ? ' is-dim' : ''}`}>
                    <span className="tkw__n">{ROMAN[i]}</span>
                    <span className="tkw__t">
                      {step >= 1 && hit ? <Marked text={text} marks={marksIn(t.id, text, x.marks)} /> : text}
                      {step >= 1 && countTrick && x.in != null && <> <em className="tkw__chip">{say(<>in {x.in} of 4 options</>, <>4 में से {x.in} विकल्पों में</>)}</em></>}
                      {step >= 2 && hit && step < last && <em className={`tkw__chip is-${x.says ? 't' : 'f'}`}>{say(<>probably {x.says ? 'true' : 'false'}</>, <>शायद {x.says ? 'सही' : 'गलत'}</>)}</em>}
                      {verdict && <em className={`tkw__chip is-${x.true ? 't' : 'f'}`}>{say('answer key:', 'उत्तर कुंजी:')} {verdict}</em>}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
          {showOptions && (
            <ul className="tkw__opts">
              {w.options.map((o, k) => {
                const text = lineIn(w.q, typeof o === 'string' ? o : o.text)
                const cut = isSt && step >= 3 && o.cut != null
                const picked = !isSt && step >= 1 && k === w.pick
                const ans = step === last && k === w.answer
                return (
                  <li key={k} className={`${cut ? 'is-cut' : ''}${picked ? ' is-pick' : ''}${ans ? ' is-ans' : ''}`}>
                    <b>({LET[k]})</b> <span>{text}</span>
                    {cut && <small>{say(<>cut: says statement {ROMAN[o.cut]} is {w.statements[o.cut].says ? 'false' : 'true'}</>, <>कटा: कथन {ROMAN[o.cut]} को {w.statements[o.cut].says ? 'गलत' : 'सही'} मानता है</>)}</small>}
                    {picked && <small>{say('the trick picks this', 'ट्रिक यह चुनती है')}</small>}
                    {ans && <small className="is-ans">{say('answer', 'उत्तर')}</small>}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="tkw__nav">
          <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>{say('← Back', '← पीछे')}</button>
          {step < last
            ? <button type="button" className="btn btn--primary" onClick={() => setStep(step + 1)}>{say('Next →', 'आगे →')}</button>
            : <button type="button" className="btn btn--primary" onClick={onClose}>{say('Got it', 'समझ गए')}</button>}
        </div>
      </div>
    </div>
  )
}

// how the trick did in each four-year block, with the "without the trick" line
function YearBars({ rows, base }) {
  const shown = rows.filter((r) => r.n > 0)
  if (shown.length < 2) return null
  return (
    <div className="tkl__years">
      <h4>{say('How it did over the years', 'वर्षों के साथ कैसी रही')}</h4>
      {rows.map((r) => (
        <div key={r.from} className="tkl__year">
          <span className="tkl__year-l">{r.from}–{String(r.to).slice(2)}</span>
          {r.n >= 5 ? (
            <>
              <span className="tkl__year-bar">
                <i className={r.rate > (base ?? 0) ? 'is-up' : 'is-down'} style={{ width: `${r.rate}%` }} />
                {base != null && <em style={{ left: `${base}%` }} />}
              </span>
              <span className="tkl__year-v"><b>{Math.round(r.rate)}%</b> {say(`of ${r.n}`, `(${r.n} में)`)}</span>
            </>
          ) : (
            <span className="tkl__year-few">{r.n === 0 ? say('not used', 'नहीं आई') : say(`only ${r.n}, too few`, `सिर्फ़ ${r.n}, बहुत कम`)}</span>
          )}
        </div>
      ))}
      {base != null && <p className="tkl__year-key"><em /> {say(`line = without the trick (${Math.round(base)}%). Green bars beat it, red bars don’t.`, `रेखा = ट्रिक के बिना (${Math.round(base)}%)। हरी पट्टियाँ उससे ऊपर हैं, लाल नहीं।`)}</p>}
    </div>
  )
}

// up to four of the questions behind a number, so people can open and see them
function ElimQs({ list }) {
  if (!list?.length) return null
  return <span className="tk__elim-qs"><span className="tk__eg">{say('e.g.', 'जैसे')}</span>{list.map((x) => <QLink key={x.q} id={x.q} year={x.year} />)}</span>
}

// statement tone: every statement read by hand (without the key) and sorted into good news, bad news or neither
const TONE_NAME = { positive: ['Positive tone', 'अच्छी खबर वाला लहजा'], negative: ['Negative tone', 'बुरी खबर वाला लहजा'], neutral: ['Neutral', 'तटस्थ'] }
const TONE_SAYS = {
  positive: ['good news: a benefit, growth, help, protection or success', 'अच्छी बात: फ़ायदा, वृद्धि, मदद, सुरक्षा या सफलता'],
  negative: ['bad news: harm, damage, decline, failure, disease or conflict', 'बुरी बात: नुकसान, गिरावट, विफलता, रोग या संघर्ष'],
  neutral: ['a plain fact, name, number or mechanism, with no good or bad news', 'सीधा तथ्य, नाम, संख्या या प्रक्रिया, जिसमें अच्छी या बुरी कोई बात न हो'],
}
function Tone({ t }) {
  const row = Object.fromEntries(t.rows.map((r) => [r.tone, r]))
  const p = row.positive, n = row.negative, z = row.neutral
  const fmt = (v) => v.toLocaleString('en-IN')
  const share = (r) => Math.round((r.n / t.total) * 100)
  return (
    <section className="tkl__marks tkl__tone" id="tone">
      <h2 className="tk__h2">{say('Good news or bad news: does the tone give it away?', 'अच्छी खबर या बुरी खबर: क्या लहजे से पता चलता है?')}</h2>
      <p className="tk__sub">{say(<>We read all {fmt(t.total)} statements by hand, without looking at the answer key, and sorted each one by its tone. A statement has a
        <b> positive tone</b> if it says something good happens or is the aim (it helps, protects, improves, promotes, succeeds), and a
        <b> negative tone</b> if it says something bad happens (harm, damage, decline, failure, disease, conflict). Anything that isn’t clearly
        one or the other, like a name, a date, a place or how something works, is <b>neutral</b>.</>, <>हमने उत्तर कुंजी देखे बिना सभी {fmt(t.total)} कथन खुद पढ़े और हर एक को उसके लहजे के हिसाब से छाँटा। कथन कहे कि कुछ अच्छा होता है या उसका लक्ष्य है
        (मदद, सुरक्षा, सुधार, बढ़ावा, सफलता), तो <b>अच्छी खबर वाला लहजा</b>। कहे कि कुछ बुरा होता है (नुकसान, गिरावट, विफलता, रोग, संघर्ष), तो <b>बुरी खबर वाला लहजा</b>।
        जो साफ़ तौर पर दोनों में से कुछ न हो, जैसे नाम, तारीख, जगह या कोई चीज़ कैसे काम करती है, वह <b>तटस्थ</b> है।</>)}</p>

      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">{say('Statement', 'कथन')}</th><th scope="col">{say('Statement was right', 'सही निकले')}</th><th scope="col">{say('Statement was wrong', 'गलत निकले')}</th><th scope="col">{say('Right', 'सही')}</th></tr></thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.tone}>
                <td><b>{say(...TONE_NAME[r.tone])}</b><br /><small>{fmt(r.n)} {say('statements', 'कथन')} ({share(r)}%)</small></td>
                <td>{fmt(r.right)}</td>
                <td>{fmt(r.wrong)}</td>
                <td className={r.rate >= t.base + 5 ? 'is-p' : r.rate <= t.base - 5 ? 'is-m' : ''}><b>{Math.round(r.rate)}%</b></td>
              </tr>
            ))}
            <tr className="is-ref"><td>{say('All statements', 'सभी कथन')}</td><td>{fmt(t.rows.reduce((a, r) => a + r.right, 0))}</td><td>{fmt(t.rows.reduce((a, r) => a + r.wrong, 0))}</td><td><b>{Math.round(t.base)}%</b></td></tr>
          </tbody>
        </table>
      </div>

      <div className="tkl__marks-notes">
        <p>{say(<><b>Tone is not a sign that a statement is wrong.</b> Statements with a positive tone were right {Math.round(p.rate)}% of the time and those with a
          negative tone {Math.round(n.rate)}%, both above the {Math.round(t.base)}% of all statements. Plain, neutral facts were right only {Math.round(z.rate)}%.</>, <><b>लहजा कथन के गलत होने का संकेत नहीं है।</b> अच्छी खबर वाले कथन {Math.round(p.rate)}% बार सही थे और बुरी खबर वाले {Math.round(n.rate)}% बार; दोनों सभी कथनों के
          {' '}{Math.round(t.base)}% से ऊपर हैं। सीधे, तटस्थ तथ्य सिर्फ़ {Math.round(z.rate)}% बार सही थे।</>)}</p>
        <p>{say(<><b>A likely reason:</b> UPSC usually makes a statement wrong by changing a name, a number, a place or who does what, and those are neutral facts. A statement
          about what something is for, or what harm it does, is the part the examiner copies from the source, so it tends to survive.</>, <><b>संभावित वजह:</b> UPSC आमतौर पर कोई नाम, संख्या, जगह या यह बदलकर कथन गलत बनाता है कि कौन क्या करता है, और ये सब तटस्थ तथ्य हैं। कोई चीज़ किस काम आती है या
          क्या नुकसान करती है, यह हिस्सा परीक्षक स्रोत से जैसा का तैसा उतारता है, इसलिए वह अक्सर सही बचा रहता है।</>)}</p>
        <p>{say(<><b>How to use it:</b> don’t mark a statement false because it sounds too good or too gloomy. If you have nothing else to go on, a statement with a clear
          tone leans true. Spend your doubt on the plain facts inside it.</>, <><b>कैसे काम में लें:</b> कथन को इसलिए गलत न मानें कि वह बहुत अच्छा या बहुत बुरा लगता है। और कुछ पता न हो, तो साफ़ लहजे वाला कथन सही की ओर झुकता है।
          अपना शक उसके अंदर के सीधे तथ्यों पर लगाएँ। हिंदी में भी बात का भाव देखें, किसी एक शब्द को नहीं।</>)}</p>
        <p>{say(<><b>How sure is this?</b> The positive-tone lean held in every four-year block ({t.periods.find((x) => x.tone === 'positive').blocks.map((b) => `${Math.round(b.rate)}%`).join(', ')}).
          The negative-tone number rests on only {n.n} statements, so treat it as a hint. Only {Math.round(((p.n + n.n) / t.total) * 100)}% of statements have a clear tone at all; the rest are neutral.</>, <><b>यह कितना पक्का है?</b> अच्छी खबर वाले कथनों का झुकाव चार-चार साल के हर खंड में रहा ({t.periods.find((x) => x.tone === 'positive').blocks.map((b) => `${Math.round(b.rate)}%`).join(', ')})।
          बुरी खबर वाली संख्या सिर्फ़ {n.n} कथनों पर टिकी है, इसलिए उसे इशारा भर मानें। साफ़ लहजा सिर्फ़ {Math.round(((p.n + n.n) / t.total) * 100)}% कथनों में है; बाकी तटस्थ हैं।</>)}</p>
      </div>

      <div className="tkl__overlap-table">
        <table>
          <thead><tr><th scope="col">{say('Right, by years', 'सही, वर्षवार')}</th>{t.periods[0].blocks.map((b) => <th scope="col" key={b.from}>{b.from}–{String(b.to).slice(2)}</th>)}</tr></thead>
          <tbody>
            {t.periods.map((r) => (
              <tr key={r.tone}><td>{say(...TONE_NAME[r.tone])}</td>{r.blocks.map((b) => <td key={b.from}>{b.rate != null ? `${Math.round(b.rate)}%` : '–'} <small>{say(`of ${b.n}`, `${b.n} में`)}</small></td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tkl__tone-ex">
        {t.rows.map((r) => (
          <div key={r.tone} className="tkl__tone-row">
            <h4>{say(...TONE_NAME[r.tone])} <small>{say(...TONE_SAYS[r.tone])}</small></h4>
            {['right', 'wrong'].map((k) => r.examples[k].map((e) => (
              <p key={e.q + k}><QLink id={e.q} year={e.year} /> “{lineIn(e.q, e.text)}” <small className={k === 'right' ? 'is-t' : 'is-f'}>{k === 'right' ? say('right', 'सही') : say('wrong', 'गलत')}</small></p>
            )))}
          </div>
        ))}
      </div>
    </section>
  )
}

function QLink({ id, year }) {
  return <Link className="tk__q" to={pyqQuestionLink(id)}>{year} {say('Q', 'प्रश्न ')}{Number(id.split('-').pop())}</Link>
}

function PairTable({ rows }) {
  return (
    <div className="tk__pairs">
      <h4>{say('How many pairs were correct', 'कितने युग्म सही थे')}</h4>
      <table>
        <thead><tr><th scope="col">{say('Pairs in the question', 'प्रश्न में युग्म')}</th><th scope="col">{say('Questions', 'प्रश्न')}</th><th scope="col">{say('Correct pairs (how often)', 'सही युग्म (कितनी बार)')}</th><th scope="col">{say('The popular rule', 'प्रचलित नियम')}</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.pairs}>
              <td>{r.pairs}</td><td>{r.questions}</td>
              <td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k} className={k === r.mode ? 'is-mode' : ''}>{k}: {c}</span>)}</td>
              <td>{r.claim != null ? say(`${r.claim} correct: ${r.claim_hit} of ${r.questions}`, `${r.claim} सही: ${r.questions} में से ${r.claim_hit}`) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const WORDS = { india: 'भारत', member: 'सदस्य', some: 'कुछ' }
// the extra patterns; the Hindi takes its numbers from the English text, in the same order
const NEWS = {
  'mined-words': { title: 'वे शब्द जो आँकड़ों में अलग दिखे', rule: 'जिस कथन में “गलत की ओर” वाला शब्द हो वह शायद गलत है; “सही की ओर” वाला हो तो शायद सही।',
    text: '{0} या ज़्यादा कथनों में आया हर अंग्रेज़ी शब्द जाँचा गया। औसतन {1}% कथन सही होते हैं; सिर्फ़ नीचे के शब्द इससे इतने अलग हैं कि वह संयोग नहीं लगता। हिंदी पेपर में भी यही तस्वीर है: “कुछ” वाले कथन सही की ओर झुकते हैं, और “केवल” व “सभी” वाले गलत की ओर।' },
  'all-correct': { title: '“सभी सही हैं” भी उतना ही संभव है जितना कोई और विकल्प', rule: 'कोई विकल्प कहे कि सभी कथन सही हैं, तो उसे बराबर मौका दें: वह लगभग उतनी ही बार उत्तर था जितनी बार कोई और विकल्प।',
    text: 'जहाँ कोई विकल्प हर कथन को सही बताता है (“1, 2 और 3”, “सभी तीन”), वहाँ {4} में से {3} प्रश्नों में वही उत्तर था ({5}%)। जहाँ कोई विकल्प कहता है कि एक भी सही नहीं, वहाँ {7} में से {6} में ({8}%)। चार में से कोई भी विकल्प बिना सोचे चुनें, तो {9}% बार सही होता है। समय के साथ दो बातें बदलीं। चार कथनों वाले प्रश्नों में “चारों सही” {12}–{13} के {11} में से {10} प्रश्नों में उत्तर था ({14}%, पुराने संग्रह की कुंजियाँ), पर {17} से अब तक {16} में से सिर्फ़ {15} में ({18}%)। यानी “सभी सही चुन लो” वाली पुरानी सलाह अब नहीं चलती। और {19} से अब तक सबसे ज़्यादा कथनों वाला विकल्प {21} में से {20} बार उत्तर रहा है ({22}%)।' },
  superlatives: { title: 'पहला और सबसे (सबसे बड़ा, सबसे ऊँचा, प्रथम)', rule: 'पहला, सबसे बड़ा या सबसे ऊँचा बताने वाला कथन कुल मिलाकर आम कथन से थोड़ा ज़्यादा गलत निकला, पर 2023 से नहीं। देखें कि यह संकेत कितना कमज़ोर है।',
    text: 'किसी को पहला, सबसे बड़ा, सबसे ऊँचा, सबसे लंबा या “विश्व का सबसे …” बताने वाले {1} में से {0} कथन सही थे ({2}%), जबकि सभी कथनों में {3}% सही होते हैं।' },
  position: { title: 'गलत कथन कहाँ बैठता है', rule: 'आखिरी कथन पहले से थोड़ा ज़्यादा बार गलत होता है: उस पर ज़रा-सा ज़्यादा शक करें।',
    text: 'तीन या ज़्यादा कथनों वाले प्रश्नों में: पहला कथन {0}% बार सही ({1} में), बीच का {2}% बार ({3} में), आखिरी {4}% बार ({5} में)।' },
}
function newIn(n) {
  const h = isHindi() && NEWS[n.id]
  if (!h) return n
  const v = n.text.match(/\d+(?:\.\d+)?/g) || []
  return { ...n, ...h, text: h.text.replace(/\{(\d+)\}/g, (_, k) => v[k] ?? '') }
}

function NewPatterns({ items, onPractise }) {
  return (
    <div className="tk__newgrid">
      {items.map(newIn).map((n) => (
        <article key={n.id} className="tk__card tk__card--small">
          <h3>{n.title}</h3>
          <p>{n.text}</p>
          {n.kind === 'words' && (
            <div className="tk__words">
              {n.false_words.length > 0 && <p>{say('Leans wrong:', 'गलत की ओर:')} {n.false_words.map((w) => <span key={w.word} className="tk__chip">{w.word}{isHindi() && WORDS[w.word] ? ` (${WORDS[w.word]})` : ''} <b>{w.true_rate}%</b> {say('correct', 'सही')} <small>{say(`of ${w.n}`, `${w.n} में`)}</small></span>)}</p>}
              {n.true_words.length > 0 && <p>{say('Leans correct:', 'सही की ओर:')} {n.true_words.map((w) => <span key={w.word} className="tk__chip">{w.word}{isHindi() && WORDS[w.word] ? ` (${WORDS[w.word]})` : ''} <b>{w.true_rate}%</b> {say('correct', 'सही')} <small>{say(`of ${w.n}`, `${w.n} में`)}</small></span>)}</p>}
            </div>
          )}
          {n.kind === 'table' && (
            <table className="tk__mini">
              <thead><tr><th scope="col">{say('Items', 'बातें')}</th><th scope="col">{say('Questions', 'प्रश्न')}</th><th scope="col">{say('How many were correct', 'कितनी सही थीं')}</th></tr></thead>
              <tbody>{n.rows.map((r) => (
                <tr key={r.items}><td>{r.items}</td><td>{r.questions}</td><td>{r.dist.filter(([, c]) => c).map(([k, c]) => <span key={k}>{k}: {c} </span>)}</td></tr>
              ))}</tbody>
            </table>
          )}
          {n.practice?.length > 0 && (
            <button type="button" className="btn tkl__try" onClick={() => onPractise(n.id)}>{say(<>Try it on {n.practice.length} PYQs →</>, <>{n.practice.length} PYQ पर आज़माएँ →</>)}</button>
          )}
        </article>
      ))}
    </div>
  )
}

// "Try it on PYQs": one question at a time. First see what the trick says, then cross out options, then reveal the answer.
let gsCache = null
function loadGs() {
  gsCache ??= getData('/data/pyq/gs.json').then((d) => Object.fromEntries(d.questions.map((q) => [q.id, q])))
  return gsCache
}

const ST_LINE = /^(\d{1,2}|I{1,3}|IV|V|VI{0,2})[.)]\s+(.*)/

// the options the trick itself would cross out on this question
function trickCuts(it) {
  if (it.cuts) return it.cuts
  if (it.opt != null) return [0, 1, 2, 3].filter((k) => k !== it.opt)
  return []
}

function Practice({ title, items, trick, mixed, view, setView, onClose }) {
  const [qs, setQs] = useState(null)
  const idx = view.idx || 0
  const cutAll = view.cut || {}
  const shownAll = view.shown || {}
  const setIdx = (f) => setView((v) => ({ ...v, idx: f(v.idx || 0) }))
  useEffect(() => { loadGs().then(setQs); loadHindiQuestions() }, [])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden' // on html: locking body (height 100%) would jump the page to the top
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.style.overflow = '' }
  }, [onClose])
  const byId = useMemo(() => Object.fromEntries((mixed || []).map((t) => [t.id, t])), [mixed])
  const list = items.filter((it) => qs?.[it.q])
  const at = Math.min(idx, list.length - 1)
  const it = list[at]
  const q = it && hindiQuestion(qs[it.q])
  const t = trick || byId[it?.trick]
  const group = VERDICT[t?.verdict]?.group
  const cut = (q && cutAll[q.id]) || []
  const shown = q && shownAll[q.id]
  const left = [0, 1, 2, 3].filter((k) => !cut.includes(k))

  const toggle = (k) => {
    if (shown) return
    setView((v) => {
      const c = (v.cut || {})[q.id] || []
      return { ...v, cut: { ...(v.cut || {}), [q.id]: c.includes(k) ? c.filter((x) => x !== k) : [...c, k].sort() } }
    })
  }
  const followTrick = () => setView((v) => ({ ...v, cut: { ...(v.cut || {}), [q.id]: trickCuts(it) } }))
  const reveal = () => {
    setView((v) => ({ ...v, shown: { ...(v.shown || {}), [q.id]: true } }))
    if (left.length === 1) noteMistake(q, LETTER[left[0]], 'gs', `tricks:${LETTER[left[0]]}:${new Date().toDateString()}`)
  }
  // the running score: how often the trick helped, and how often the one option you left was right
  const revealed = list.filter((x) => shownAll[x.q])
  const helped = revealed.filter((x) => ['decisive', 'narrowed', 'hit'].includes(x.outcome)).length
  const picked = revealed.filter((x) => (4 - (cutAll[x.q] || []).length) === 1)
  const right = picked.filter((x) => LETTER[[0, 1, 2, 3].find((k) => !(cutAll[x.q] || []).includes(k))] === qs[x.q].answer).length

  return (
    <div className="tk__modal" role="dialog" aria-modal="true" aria-label={`${say('Try it on PYQs', 'PYQ पर आज़माएँ')}: ${title}`} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="tk__panel tkp">
        <header className="tk__panel-head">
          <div>
            <p className="eyebrow">{group === 'skip' ? say('See where it fails', 'देखें कि कहाँ चूकती है') : say('Try it on PYQs', 'PYQ पर आज़माएँ')} · {say(`${at + 1} of ${list.length}`, `${list.length} में से ${at + 1}`)}</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="tk__close" onClick={onClose} aria-label={say('Close', 'बंद करें')}>×</button>
        </header>
        {!qs ? <Spinner label={say('Loading questions…', 'प्रश्न लोड हो रहे हैं…')} /> : !q ? <p className="empty">{say('No questions to practise.', 'अभ्यास के लिए कोई प्रश्न नहीं है।')}</p> : (
          <>
            {group === 'skip' && (
              <p className="tkp__warn">{say('This trick is a “Last resort”. Apply it the way people usually do, then reveal the answer. These questions are picked to show where it lets you down.', 'यह ट्रिक “आखिरी सहारा” है। इसे वैसे ही लगाएँ जैसे लोग लगाते हैं, फिर उत्तर खोलें। ये प्रश्न यह दिखाने के लिए चुने गए हैं कि यह कहाँ धोखा देती है।')}</p>
            )}
            <div className="tkp__steps"><div className="tkp__step is-on">
              <b>{say('1 · What the trick says here', '1 · ट्रिक यहाँ क्या कहती है')}</b>
              {t?.claim && <p className="tkp__claim">{t.tested_claim ? say('The claim we tested', 'जो दावा जाँचा गया') : say('Trick', 'ट्रिक')}: {t.claim}</p>}
              <TrickSays it={it} q={q} t={t} />
            </div></div>
            <TryQuestion q={q} it={it} t={t} cut={cut} shown={shown} trickCut={shown ? trickCuts(it) : []} onToggle={toggle} />
            <div className="tkp__steps">
              <div className={`tkp__step${shown ? '' : ' is-on'}`}>
                <b>{say('2 · Cross out options', '2 · विकल्प काटें')}</b>
                <p>{say(<>Tap an option to cross it out (tap again to bring it back). Leave one option to count it as your answer.
                  {!shown && trickCuts(it).length > 0 && <> <button type="button" className="link" onClick={followTrick}>Cross out what the trick rules out</button></>}</>, <>विकल्प को काटने के लिए उस पर टैप करें (वापस लाने के लिए दोबारा)। एक ही विकल्प छोड़ें, तो वही आपका उत्तर माना जाएगा।
                  {!shown && trickCuts(it).length > 0 && <> <button type="button" className="link" onClick={followTrick}>ट्रिक जो काटती है उसे काट दें</button></>}</>)}</p>
              </div>
              <div className={`tkp__step${shown ? ' is-on' : ''}`}>
                <b>{say('3 · Reveal the answer', '3 · उत्तर खोलें')}</b>
                {!shown
                  ? <p><button type="button" className="btn btn--primary" onClick={reveal}>{say('Reveal answer', 'उत्तर देखें')}</button></p>
                  : <Outcome it={it} q={q} t={t} group={group} cut={cut} left={left} />}
              </div>
            </div>

            <div className="practice__nav">
              <button className="btn" disabled={at === 0} onClick={() => setIdx((i) => Math.min(i, list.length - 1) - 1)}>{say('Previous', 'पिछला')}</button>
              <span>
                {revealed.length > 0 ? say(<>Trick helped {helped} of {revealed.length}{picked.length > 0 && <> · you got {right} of {picked.length} right</>}</>, <>ट्रिक ने {revealed.length} में से {helped} में मदद की{picked.length > 0 && <> · आपके {picked.length} में से {right} सही</>}</>) : say('Nothing revealed yet', 'अभी कोई उत्तर नहीं खोला')}
              </span>
              <button className="btn btn--primary" disabled={at >= list.length - 1} onClick={() => setIdx((i) => Math.min(i, list.length - 1) + 1)}>{say('Next', 'अगला')}</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// the question, with the statements the trick flags highlighted, and options you can cross out
function TryQuestion({ q, it, t, cut, shown, trickCut, onToggle }) {
  const lines = q.stem.split('\n').map((l) => l.trim()).filter(Boolean)
  let n = -1
  return (
    <div className="tkw__q tkp__q">
      <p className="tkp__src"><QLink id={q.id} year={q.year} />{q.subject && <span> · {subjectIn(q.subject)}</span>}</p>
      {lines.map((l, k) => {
        const m = ST_LINE.exec(l)
        if (!m) return <p key={k} className="tkw__stem">{l}</p>
        n += 1
        const i = n
        const hit = it.flags?.includes(i)
        const says = it.says?.[i] ?? (t?.predicts ? t.predicts === 'correct' : null)
        return (
          <div key={k} className={`tkp__st${hit ? ' is-hit' : ''}`}>
            <span className="tkw__n">{m[1]}</span>
            <span className="tkw__t">
              {hit ? <Marked text={m[2]} marks={marksIn(t?.id, m[2], it.marks?.[i])} /> : m[2]}
              {hit && says != null && <em className={`tkw__chip is-${says ? 't' : 'f'}`}>{say(<>trick: probably {says ? 'true' : 'false'}</>, <>ट्रिक: शायद {says ? 'सही' : 'गलत'}</>)}</em>}
            </span>
          </div>
        )
      })}
      {q.table && <QuestionTable table={q.table} />}
      {q.img && <img className="qcard__img" src={`/data/pyq/${q.img}`} alt={say(`Figure for ${q.year} question ${q.num}`, `${q.year} के प्रश्न ${q.num} का चित्र`)} loading="lazy" />}
      <ul className="tkw__opts tkp__opts">
        {q.options.map((o, k) => {
          const isCut = cut.includes(k)
          const ans = shown && LETTER[k] === q.answer
          const pointed = it.opt === k || it.twins?.includes(k)
          return (
            <li key={k} className={`${isCut ? 'is-cut' : ''}${pointed ? ' is-pick' : ''}${ans ? ' is-ans' : ''}`}>
              <button type="button" onClick={() => onToggle(k)} disabled={shown} aria-pressed={isCut}>
                <b>({LETTER[k]})</b> <span>{o}</span>
                {pointed && !shown && <small>{it.twins ? say('look-alike pair', 'मिलती-जुलती जोड़ी') : say('the trick points here', 'ट्रिक का इशारा यहाँ')}</small>}
                {shown && trickCut.includes(k) && <small>{say('the trick cuts this', 'ट्रिक इसे काटती है')}</small>}
                {ans && <small className="is-ans">{say('answer', 'उत्तर')}</small>}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// step 1: what the trick says about this question, before the answer is shown
function TrickSays({ it, q, t }) {
  const n = it.flags?.length || 0
  if (n) {
    return (
      <p>
        {say(<>It flags {n === 1 ? 'statement' : 'statements'} {it.flags.map((i) => i + 1).join(' and ')} (highlighted below).</>, <>यह कथन {it.flags.map((i) => i + 1).join(' और ')} पर लगती है (नीचे रंगा हुआ)।</>)}
        {' '}{it.count
          ? say(<>This question asks <i>how many</i> statements are {it.neg ? 'not correct' : 'correct'}, so the trick fixes part of the count: cross out every option whose number can’t fit.</>, <>इस प्रश्न में पूछा है कि <i>कितने</i> कथन {it.neg ? 'सही नहीं' : 'सही'} हैं, इसलिए ट्रिक गिनती का एक हिस्सा तय कर देती है: जिस विकल्प की गिनती न बैठे, उसे काट दें।</>)
          : it.neg
            ? say('This question asks which statements are NOT correct, so the statements the trick calls false are the ones the answer should include.', 'इस प्रश्न में पूछा है कि कौन-से कथन सही नहीं हैं, इसलिए ट्रिक जिन्हें गलत कहे, उत्तर में वही होने चाहिए।')
            : say('Cross out every option that disagrees with what the trick says about them.', 'इनके बारे में ट्रिक जो कहती है, उससे असहमत हर विकल्प काट दें।')}
      </p>
    )
  }
  if (it.opt != null) {
    return (
      <p>{say(<>It points to <b>({LETTER[it.opt]})</b>.
        {it.before && (it.before.q?.includes('-A-')
          ? <> That option was also the answer to an earlier PYQ: <QLink id={it.before.q} year={it.before.year} />.</>
          : <> That option was also the answer to a {it.before.year} PYQ.</>)}
        {' '}Lean towards it only if you can’t rule it out on facts.</>, <>इसका इशारा <b>({LETTER[it.opt]})</b> की ओर है।
        {it.before && (it.before.q?.includes('-A-')
          ? <> यही विकल्प एक पुराने PYQ का भी उत्तर था: <QLink id={it.before.q} year={it.before.year} />।</>
          : <> यही विकल्प {it.before.year} के एक PYQ का भी उत्तर था।</>)}
        {' '}इसकी ओर तभी झुकें जब तथ्यों से इसे काट न सकें।</>)}</p>
    )
  }
  if (it.twins) {
    return <p>{say(<>The look-alike pair is <b>({LETTER[it.twins[0]]})</b> and <b>({LETTER[it.twins[1]]})</b>. The trick says the answer is one of them; cross out the other two.</>, <>मिलती-जुलती जोड़ी <b>({LETTER[it.twins[0]]})</b> और <b>({LETTER[it.twins[1]]})</b> है। ट्रिक कहती है कि उत्तर इन्हीं में से एक है; बाकी दो काट दें।</>)}</p>
  }
  if (it.pairs) {
    return <p>{say(<>This question has {it.pairs} pairs, so the trick expects about <b>{it.expect}</b> of them to be correct. Judge the pairs you’re surest of, then cross out the options far from {it.expect} correct.</>, <>इस प्रश्न में {it.pairs} युग्म हैं, और ट्रिक के हिसाब से इनमें से करीब <b>{it.expect}</b> सही होने चाहिए। जिन युग्मों पर सबसे ज़्यादा भरोसा हो उन्हें परखें, फिर वे विकल्प काटें जो {it.expect} से दूर हैं।</>)}</p>
  }
  return <p>{t?.claim || say('Apply the trick to this question.', 'इस प्रश्न पर ट्रिक लगाएँ।')}</p>
}

const OUTCOME = {
  decisive: ['Using only the trick, one option is left, and it is the answer.', 'सिर्फ़ ट्रिक लगाने से एक विकल्प बचता है, और वही उत्तर है।'],
  narrowed: ['The trick cut some options and kept the answer. Choose from what is left with what you know.', 'ट्रिक ने कुछ विकल्प काटे और उत्तर बचा रहा। बचे हुओं में से अपनी जानकारी से चुनें।'],
  misled: ['The trick cut the right answer here.', 'ट्रिक ने यहाँ सही उत्तर ही काट दिया।'],
  none: ['The trick doesn’t cut any option here, so it can’t help on its own.', 'ट्रिक यहाँ कोई विकल्प नहीं काटती, इसलिए अकेले मदद नहीं कर सकती।'],
  hit: ['The trick’s pick was the answer.', 'ट्रिक का चुनाव ही उत्तर था।'],
  miss: ['The trick’s pick was wrong here.', 'ट्रिक का चुनाव यहाँ गलत था।'],
}

// step 3: the answer, what the trick did, and how your own crossing-out went
function Outcome({ it, q, t, group, cut, left }) {
  const mine = left.length === 1 ? LETTER[left[0]] : null
  const bad = it.outcome === 'misled' || it.outcome === 'miss'
  const score = t?.n ? say(`Across all PYQs it worked ${t.held} of ${t.n} times (${Math.round(t.rate)}%)${t.base != null ? `; without the trick: ${Math.round(t.base)}%` : ''}.`, `सभी PYQ में यह ${t.n} में से ${t.held} बार सही थी (${Math.round(t.rate)}%)${t.base != null ? `; ट्रिक के बिना: ${Math.round(t.base)}%` : ''}।`) : ''
  const tail = !score ? ''
    : group === 'skip' ? ` ${score} ${t.verdict === 'fails' ? say('It does worse than not using it.', 'यह ट्रिक न लगाने से भी खराब है।') : say('No real gain.', 'कोई असली फ़ायदा नहीं।')}`
      : group === 'careful' || group === 'unclear' ? ` ${score} ${say('A hint, not a rule.', 'यह इशारा है, नियम नहीं।')}`
        : bad ? ` ${say('No trick is right every time.', 'कोई ट्रिक हर बार सही नहीं होती।')} ${score}` : ''
  return (
    <div className={`tkp__out ${bad ? 'is-bad' : 'is-good'}`}>
      <p>{say('The answer is', 'उत्तर है')} <b>({q.answer})</b> {q.options[LETTER.indexOf(q.answer)]}{say('.', '')}</p>
      {it.outcome && <p>{say(...OUTCOME[it.outcome])}{tail}</p>}
      {mine ? <p>{say(<>You left <b>({mine})</b>: {mine === q.answer ? 'right.' : 'not the answer. It’s saved to your mistakes notebook in Notes.'}</>, <>आपने <b>({mine})</b> छोड़ा: {mine === q.answer ? 'सही।' : 'यह उत्तर नहीं है। प्रश्न Notes में आपकी गलतियों की कॉपी में रख दिया गया है।'}</>)}</p>
        : cut.length > 0 ? <p>{say(<>You left {left.length} options.</>, <>आपने {left.length} विकल्प छोड़े।</>)}</p> : null}
    </div>
  )
}
