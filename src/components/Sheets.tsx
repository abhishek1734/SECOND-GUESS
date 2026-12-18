import { useState } from 'react'
import { Info, ArrowRight, Copy, Download, Link, Linkedin, Music2, Share2, UserRound, Volume2, PersonStanding } from 'lucide-react'
import { categories, categoryById, type CategoryId } from '../data/categories'
import { useGame, badgeNames, beatenChallenge, tier, tierNames, type Run } from '../store/game'
import { categoryUrl, challengeUrl, copyText, scoreCard } from '../lib/share'
import { format } from '../lib/motion'
import { sound } from '../lib/audio'
import { localPlace, type BoardEntry } from '../lib/scoreboard'
import { AchievementBadge } from './AchievementBadge'
import { Dialog } from './Dialog'
import { LivePlayers } from './LivePlayers'
import { ScoreCardPreview } from './ScoreCardPreview'
import { useScoreboard } from '../hooks/useScoreboard'

export function Settings({ close, editProfile }: { close: () => void; editProfile: () => void }) {
  const game = useGame()
  return <Dialog title="Settings" close={close}>
    <button className="setting setting-profile" onClick={editProfile}>
      <UserRound size={18} /> Player profile <ArrowRight size={16} aria-hidden="true" />
    </button>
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
  const [globalFilter, setGlobalFilter] = useState<CategoryId | 'all'>('all')
  const [selected, setSelected] = useState<BoardEntry | null>(null)
  const { board } = useScoreboard(showGlobal ? globalFilter : filter, 0, 0, showGlobal)
  const latest = history.find(run => run.category === filter)
  const runs = history.filter(run => run.category === filter).sort((a, b) => b.score - a.score || b.ended - a.ended).slice(0, 10)
  const rows = showGlobal
    ? (board?.leaders ?? []).map((entry, index) => ({
      entry, key: `${entry.name}-${index}`, rank: entry.rank, name: entry.self ? `${entry.name} (you)` : entry.name,
      detail: globalFilter === 'all' ? categoryById(entry.category).name : [entry.designation, tierNames[tier(entry.correct) - 1]].filter(Boolean).join(' · '), score: entry.score, highlight: entry.self,
    }))
    : runs.map((run, index) => ({
      entry: null, key: `${run.ended}-${index}`, rank: localPlace(runs, filter, run.score),
      name: `${run.correct} correct`, detail: `${run.longest} streak`, score: run.score, highlight: run === latest,
    }))
  const playerPlace = showGlobal ? board?.playerRank : latest && localPlace(history, filter, latest.score)
  const description = showGlobal ? (globalFilter === 'all' ? 'Each player’s best score across all categories.' : 'Top players in this category.') : 'Your top 10 runs in this browser.'
  const empty = !showGlobal ? 'Finish a run to put a score on the board.'
    : board ? 'No scores yet.'
    : board === undefined ? 'Loading global scores…' : 'Global scores are unavailable. Your runs are still saved in this browser.'

  return <Dialog title="Leaderboard" description={description} close={close} className="leaderboard-dialog">
    <div className="leaderboard-controls">
      <div className="leaderboard-views" role="group" aria-label="Leaderboard view">
        <button aria-pressed={!showGlobal} onClick={() => setShowGlobal(false)}>Your runs</button>
        <button aria-pressed={showGlobal} onClick={() => setShowGlobal(true)}>Global scores</button>
      </div>
      <label className="filter-label"><span className="sr-only">Category</span>
        <select value={showGlobal ? globalFilter : filter} onChange={event => showGlobal ? setGlobalFilter(event.target.value as CategoryId | 'all') : setFilter(event.target.value as CategoryId)}>
          {showGlobal && <option value="all">All categories</option>}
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
          <td><span className="player-name-line"><span className="rank-name">{row.name}</span>{row.entry && <button className="player-info" aria-label={`Player details for ${row.name}`} onClick={() => setSelected(row.entry)}><Info size={16} /></button>}</span><small>{row.detail}</small></td>
          <td><strong>{format(row.score)}</strong></td>
        </tr>
      ))}</tbody>
    </table> : <p className="empty-board" role="status">{empty}</p>}
    {selected && <Dialog className="player-details-dialog" title="Player details" close={() => setSelected(null)}>
      <h3>{selected.name}</h3>
      {selected.designation && <p className="muted">{selected.designation}</p>}
      {selected.linkedin && <a className="quiet-button" href={selected.linkedin} rel="noopener noreferrer" target="_blank"><Linkedin size={16} /> LinkedIn profile</a>}
    </Dialog>}
    {!showGlobal && <section className="leaderboard-badges" aria-labelledby="leaderboard-badges">
      <h3 id="leaderboard-badges">Badges</h3>
      <ul className="achievement-list" role="list">{badgeNames.map(badge => (
        <AchievementBadge key={badge} badge={badge} locked={!badges.includes(badge)} />
      ))}</ul>
    </section>}
  </Dialog>
}

export function ShareSheet({ run, close }: { run: Run; close: () => void }) {
  const category = categoryById(run.category)
  const [status, setStatus] = useState('')
  const link = challengeUrl(run)
  const score = format(run.score)
  const target = beatenChallenge(run)
  const message = target === undefined
    ? `I scored ${score} in ${category.name} on SECOND GUESS. Think you can beat me? 👀`
    : `I scored ${score} in ${category.name} on SECOND GUESS and beat my friend’s score of ${format(target)}!`
  const address = categoryUrl(run.category).href
  const copy = async (text: string, note: string) => {
    try { await copyText(text); setStatus(note) }
    catch { setStatus('Clipboard unavailable. Open View links to copy a link manually.') }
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
    <ScoreCardPreview run={run} />
    <button className="primary-button full share-primary" onClick={() => void copy(link, 'Challenge link copied.')}><Link size={18} aria-hidden="true" /> Challenge a friend</button>
    <div className="share-actions">
      <button className="quiet-button" onClick={() => void copy(`${message} ${address}`, 'Score copied.')}><Copy size={17} aria-hidden="true" /> Copy score</button>
      <button className="quiet-button" onClick={() => void download()}><Download size={17} aria-hidden="true" /> Save image</button>
    </div>
    <div className="share-platforms">
      <button className="text-button" onClick={() => void copy(address, 'Category link copied.')}><Link size={14} aria-hidden="true" /> Copy category link</button>
      {typeof navigator.share === 'function' && <button className="text-button" onClick={async () => {
        try { await navigator.share({ title: 'SECOND GUESS', text: message, url: address }) }
        catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus('Device sharing is unavailable. Try copying the score.') }
      }}><Share2 size={14} aria-hidden="true" /> Share</button>}
    </div>
    <details className="share-details">
      <summary>View links</summary>
      <label className="share-link-field">Challenge link
        <input className="share-link" readOnly value={link} onFocus={event => event.currentTarget.select()} />
      </label>
      <label className="share-link-field">Category link
        <input className="share-link" readOnly value={address} onFocus={event => event.currentTarget.select()} />
      </label>
    </details>
    <p className="share-status" role="status">{status}</p>
    <div className="share-actions share-social">
      <a className="quiet-button" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`}>
        <Linkedin size={17} aria-hidden="true" /> LinkedIn
      </a>
      <a className="quiet-button" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(address)}`}>
        <svg viewBox="0 0 24 24" width={16} height={16} fill="currentColor" aria-hidden="true">
          <path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.6 22H2.5l8.1-9.3L.9 2h6.4l4.5 6.8L18.9 2ZM17.8 20h1.7L6.4 3.9H4.6L17.8 20Z" />
        </svg> X / Twitter
      </a>
    </div>
  </Dialog>
}
