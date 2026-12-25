import './playbar.css'

// The bar on the picture: play, pause or play again, one piece of line for every moment, and start again.
const Again = () => <path d="M5 12a7 7 0 1 0 2.200-5.100L5 9M5 4.500V9h4.500" />, Play = () => <path d="M8 5.500l10 6.500-10 6.500z" />, Pause = () => <path d="M9 6v12M15 6v12" />
export default function PlayBar({ id, chain, play, ended, pulse, onToggle, onSeek, onAgain }) {
  const name = ended ? 'Play again' : play ? 'Pause' : 'Play'
  return <>
    <div className="geo-play" role="group" aria-label="Play the story">
      <button type="button" className="is-main" aria-label={name} title={`${name} (space bar)`} onClick={onToggle}><svg viewBox="0 0 24 24" aria-hidden>{ended ? <Again /> : play ? <Pause /> : <Play />}</svg></button>
      <span className="is-line">{chain?.map(([v, t], i) => <button key={id + t} type="button" tabIndex={-1} data-link={i} title={t} aria-label={t} onClick={() => onSeek(v)}><i /></button>)}</span>
      <button type="button" className="is-again" disabled={ended} aria-label="Start this step again" title="Start this step again" onClick={onAgain}><svg viewBox="0 0 24 24" aria-hidden><Again /></svg></button>
    </div>
    {pulse > 0 && <i key={pulse} className="geo-pulse" aria-hidden><svg viewBox="0 0 24 24">{play ? <Play /> : <Pause />}</svg></i>}
  </>
}
