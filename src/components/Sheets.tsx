import { useState } from 'react'
import { Award, Check, Copy, Download, ExternalLink, Link, Share2, Volume2, Moon, PersonStanding } from 'lucide-react'
import { categories, categoryById, type CategoryId } from '../data/categories'
import { useGame, badgeNames, tier, tierNames, type Run } from '../store/game'
import { challengeUrl, copyText, gameUrl, scoreCard } from '../lib/share'
import { format } from '../lib/motion'
import { sound } from '../lib/audio'
import { Dialog } from './Dialog'
import { useScoreboard } from '../hooks/useScoreboard'

export function Settings({ close }: { close: () => void }) {
  const game = useGame()
  return <Dialog title="Settings" close={close}>
    {([{ id: 'sound', label: 'Sound effects', icon: Volume2 }, { id: 'light', label: 'Light theme', icon: Moon }, { id: 'reduced', label: 'Reduce motion', icon: PersonStanding }] as const).map(({ id, label, icon: Icon }) =>
      <button key={id} className="setting" role="switch" aria-checked={game[id]} onClick={() => { game.toggle(id); sound('click', useGame.getState().sound) }}>
        <Icon size={18} />{label}<i className={game[id] ? 'on' : ''} aria-hidden="true" />
      </button>)}
  </Dialog>
}

export function Leaderboard({ close, initial, global = false }: { close: () => void; initial: CategoryId; global?: boolean }) {
  const { history, badges } = useGame()
  const [filter, setFilter] = useState<CategoryId>(initial)
  const [showGlobal, setShowGlobal] = useState(global)
  const { board } = useScoreboard(filter, 0, 0, showGlobal)
  const runs = history.filter(run => run.category === filter).sort((a, b) => b.score - a.score || b.ended - a.ended).slice(0, 10)

  return <Dialog title="Leaderboard" description={showGlobal ? 'Top players in this category, refreshed every few seconds.' : 'Your top 10 runs in this browser.'} close={close}>
    <div className="leaderboard-views" role="group" aria-label="Leaderboard view">
      <button className="quiet-button" aria-pressed={!showGlobal} onClick={() => setShowGlobal(false)}>Your runs</button>
      <button className="quiet-button" aria-pressed={showGlobal} onClick={() => setShowGlobal(true)}>Global scores</button>
    </div>
    <label className="filter-label">Category<select value={filter} onChange={event => setFilter(event.target.value as CategoryId)}>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
    {showGlobal ? (
      <section aria-label="Global scores" aria-busy={board === undefined}>
        {board ? <>
          <p className="global-identity">You’re <strong>{board.playerName}</strong> on this board.</p>
          {board.leaders.length ? <ol className="ranks global-ranks">{board.leaders.map((entry, index) => (
            <li key={`${entry.name}-${index}`} className={entry.self ? 'rank-self' : undefined}>
              <span className="mono">#{entry.rank}</span>
              <span><b>{entry.self ? 'You' : entry.name}</b><small>{tierNames[tier(entry.correct) - 1]}</small></span>
              <strong>{format(entry.score)}</strong>
            </li>
          ))}</ol> : <p className="empty-board">Be the first to score in this category.</p>}
        </> : <p className="empty-board" role="status">
          {board === undefined ? 'Loading global scores…' : 'Global scores are unavailable. Your runs are still saved in this browser.'}
        </p>}
      </section>
    ) : <>
      {runs.length ? <ol className="ranks">{runs.map((run, index) => <li key={`${run.ended}-${index}`}><span className="mono">{String(index + 1).padStart(2, '0')}</span><span>{run.correct} correct · {run.longest} streak</span><strong>{format(run.score)}</strong></li>)}</ol> : <p className="empty-board">Finish a run to put a score on the board.</p>}
      <h3 className="board-badges-heading">Badges</h3><div className="earned-badges">{badgeNames.map(badge => <span key={badge} className={badges.includes(badge) ? '' : 'unearned'}><Award size={15} />{badge}<span className="sr-only">{badges.includes(badge) ? ' earned' : ' locked'}</span></span>)}</div>
    </>}
  </Dialog>
}

export function ShareSheet({ run, close }: { run: Run; close: () => void }) {
  const category = categoryById(run.category)
  const [status, setStatus] = useState('')
  const link = challengeUrl(run)
  const message = `I scored ${format(run.score)} in ${category.name} on SECOND GUESS. Think you can beat me? 👀`
  const address = gameUrl().href
  const copy = async (text: string, note: string) => {
    try { await copyText(text); setStatus(note) }
    catch { setStatus('Clipboard unavailable. Select the challenge link to copy it manually.') }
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
  return <Dialog title="Share your score" close={close}>
    <div className="share-preview" style={{ '--share-accent': category.accent } as React.CSSProperties}>
      <small className="mono">{category.name}</small><strong>{format(run.score)}</strong><span>{run.longest} best streak · {run.correct} correct</span>
    </div>
    <div className="share-actions">
      {typeof navigator.share === 'function' && <button className="quiet-button" onClick={async () => {
        try { await navigator.share({ title: 'SECOND GUESS', text: message, url: address }) }
        catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus('Device sharing is unavailable. Try copying the score.') }
      }}><Share2 size={17} /> Share</button>}
      <button className="quiet-button" onClick={() => void copy(`${message} ${address}`, 'Score copied.')}><Copy size={17} /> Copy score</button>
      <button className="quiet-button" onClick={() => void download()}><Download size={17} /> Score card</button>
      <a className="quiet-button" target="_blank" rel="noreferrer" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(address)}`}><ExternalLink size={17} /> X / Twitter</a>
      <a className="quiet-button" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`}><ExternalLink size={17} /> LinkedIn</a>
    </div>
    <button className="primary-button full" onClick={() => void copy(link, 'Challenge link copied.')}><Link size={17} /> Challenge a friend</button>
    <input className="share-link" aria-label="Challenge link" readOnly value={link} onFocus={event => event.currentTarget.select()} />
    <p className="share-status" role="status">{status && <><Check size={14} />{status}</>}</p>
  </Dialog>
}
