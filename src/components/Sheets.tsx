import { useState, type CSSProperties } from 'react'
import { Award, Copy, Download, ExternalLink, Link, Music2, Share2, Volume2, PersonStanding } from 'lucide-react'
import { categories, categoryById, type CategoryId } from '../data/categories'
import { useGame, badgeNames, tier, tierNames, type Run } from '../store/game'
import { challengeUrl, copyText, gameUrl, scoreCard } from '../lib/share'
import { format } from '../lib/motion'
import { sound } from '../lib/audio'
import { localPlace } from '../lib/scoreboard'
import { Dialog } from './Dialog'
import { LivePlayers } from './LivePlayers'
import { useScoreboard } from '../hooks/useScoreboard'

export function Settings({ close }: { close: () => void }) {
  const game = useGame()
  return <Dialog title="Settings" close={close}>
    {([
      { id: 'music', label: 'Music', icon: Music2 },
      { id: 'sound', label: 'Sound effects', icon: Volume2 },
      { id: 'reduced', label: 'Reduce motion', icon: PersonStanding },
    ] as const).map(({ id, label, icon: Icon }) =>
      <button key={id} className="setting" role="switch" aria-checked={game[id]} onClick={() => { game.toggle(id); sound('click', useGame.getState().sound) }}>
        <Icon size={18} />{label}<i className={game[id] ? 'on' : ''} aria-hidden="true" />
      </button>)}
  </Dialog>
}

export function Leaderboard({ close, initial, livePlayers, global = false }: { close: () => void; initial: CategoryId; livePlayers: number | null; global?: boolean }) {
  const { history, badges } = useGame()
  const [filter, setFilter] = useState<CategoryId>(initial)
  const [showGlobal, setShowGlobal] = useState(global)
  const { board } = useScoreboard(filter, 0, 0, showGlobal)
  const latest = history.find(run => run.category === filter)
  const runs = history.filter(run => run.category === filter).sort((a, b) => b.score - a.score || b.ended - a.ended).slice(0, 10)
  const rows = showGlobal
    ? (board?.leaders ?? []).map((entry, index) => ({
      key: `${entry.name}-${index}`, rank: entry.rank, name: entry.self ? 'You' : entry.name,
      detail: tierNames[tier(entry.correct) - 1], score: entry.score, highlight: entry.self,
    }))
    : runs.map((run, index) => ({
      key: `${run.ended}-${index}`, rank: localPlace(runs, filter, run.score),
      name: `${run.correct} correct`, detail: `${run.longest} streak`, score: run.score, highlight: run === latest,
    }))
  const playerPlace = showGlobal ? board?.playerRank : latest && localPlace(history, filter, latest.score)
  const description = showGlobal ? 'Top players in this category.' : 'Your top 10 runs in this browser.'
  const empty = !showGlobal ? 'Finish a run to put a score on the board.'
    : board ? 'Be the first to score in this category.'
    : board === undefined ? 'Loading global scores…' : 'Global scores are unavailable. Your runs are still saved in this browser.'

  return <Dialog title="Leaderboard" description={description} close={close} className="leaderboard-dialog">
    <div className="leaderboard-controls">
      <div className="leaderboard-views" role="group" aria-label="Leaderboard view">
        <button aria-pressed={!showGlobal} onClick={() => setShowGlobal(false)}>Your runs</button>
        <button aria-pressed={showGlobal} onClick={() => setShowGlobal(true)}>Global scores</button>
      </div>
      <label className="filter-label"><span className="sr-only">Category</span>
        <select value={filter} onChange={event => setFilter(event.target.value as CategoryId)}>
          {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
    </div>
    {(livePlayers !== null || playerPlace != null) && <div className="leaderboard-summary">
      {livePlayers !== null && <LivePlayers count={livePlayers} />}
      {playerPlace != null && <p>{showGlobal ? 'Your place' : 'Latest run'} <strong>#{format(playerPlace)}</strong></p>}
    </div>}
    {rows.length > 0 ? <table className="leaderboard-table" aria-label={showGlobal ? 'Global scores' : 'Your runs'}>
      <thead><tr><th scope="col">Place</th><th scope="col">{showGlobal ? 'Player' : 'Run'}</th><th scope="col">Score</th></tr></thead>
      <tbody>{rows.map(row => (
        <tr key={row.key} className={row.highlight ? 'rank-self' : undefined}>
          <td><span className={row.rank === 1 ? 'rank-first mono' : 'mono'}>#{format(row.rank)}</span></td>
          <td><span className="rank-name">{row.name}</span><small>{row.detail}</small></td>
          <td><strong>{format(row.score)}</strong></td>
        </tr>
      ))}</tbody>
    </table> : <p className="empty-board" role="status">{empty}</p>}
    {!showGlobal && <section className="leaderboard-badges" aria-labelledby="leaderboard-badges">
      <h3 id="leaderboard-badges">Badges</h3>
      <div className="earned-badges">{badgeNames.map(badge => (
        <span key={badge} className={badges.includes(badge) ? '' : 'unearned'}>
          <Award size={15} aria-hidden="true" />{badge}<span className="sr-only">{badges.includes(badge) ? ' earned' : ' locked'}</span>
        </span>
      ))}</div>
    </section>}
  </Dialog>
}

export function ShareSheet({ run, close }: { run: Run; close: () => void }) {
  const category = categoryById(run.category)
  const [status, setStatus] = useState('')
  const link = challengeUrl(run)
  const score = format(run.score)
  const message = `I scored ${score} in ${category.name} on SECOND GUESS. Think you can beat me? 👀`
  const address = gameUrl().href
  const copy = async (text: string, note: string) => {
    try { await copyText(text); setStatus(note) }
    catch { setStatus('Clipboard unavailable. Open Challenge link to copy the link manually.') }
  }
  const download = async () => {
    try {
      const blob = await scoreCard(run, category)
      if (!blob) throw new Error('Image unavailable')
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'second-guess-score.png'
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      setStatus('Score card downloaded.')
    } catch { setStatus('Could not generate an image. You can still copy your score.') }
  }
  return <Dialog title="Share your score" close={close} className="share-dialog">
    <div className="share-preview" style={{ '--share-accent': category.accent, '--score-length': score.length } as CSSProperties}>
      <div className="share-card-header">
        <span className="share-card-brand"><img src="./favicon.svg" width={19} height={19} alt="" />SECOND GUESS</span>
        <span className="share-card-category mono">{category.name}</span>
      </div>
      <dl className="share-card-results">
        <div className="share-card-score"><dt>Final score</dt><dd>{score}</dd></div>
        <div><dt>Correct</dt><dd>{format(run.correct)}</dd></div>
        <div><dt>Best streak</dt><dd>{format(run.longest)}</dd></div>
      </dl>
    </div>
    <button className="primary-button full share-primary" onClick={() => void copy(link, 'Challenge link copied.')}><Link size={18} aria-hidden="true" /> Challenge a friend</button>
    <div className="share-actions">
      <button className="quiet-button" onClick={() => void copy(`${message} ${address}`, 'Score copied.')}><Copy size={17} aria-hidden="true" /> Copy score</button>
      <button className="quiet-button" onClick={() => void download()}><Download size={17} aria-hidden="true" /> Save image</button>
    </div>
    <div className="share-platforms">
      {typeof navigator.share === 'function' && <button className="text-button" onClick={async () => {
        try { await navigator.share({ title: 'SECOND GUESS', text: message, url: address }) }
        catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus('Device sharing is unavailable. Try copying the score.') }
      }}><Share2 size={14} aria-hidden="true" /> Share</button>}
      <a className="text-button" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(address)}`}>X / Twitter <ExternalLink size={13} aria-hidden="true" /></a>
      <a className="text-button" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`}>LinkedIn <ExternalLink size={13} aria-hidden="true" /></a>
    </div>
    <details className="share-details">
      <summary>Challenge link</summary>
      <input className="share-link" aria-label="Challenge link" readOnly value={link} onFocus={event => event.currentTarget.select()} />
    </details>
    <p className="share-status" role="status">{status}</p>
  </Dialog>
}
