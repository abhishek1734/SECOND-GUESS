import { ArrowUpRight, Trophy } from 'lucide-react'
import { format } from '../../lib/motion'
import { tierNames } from '../../store/game'
import type { BoardStanding } from '../../lib/scoreboard'

export function Scoreboard({ board, rank, localBest, localRank, level, open }: {
  board: BoardStanding | null | undefined
  rank: number | null
  localBest: number
  localRank: number | null
  level: number
  open: () => void
}) {
  const leader = board?.leaders[0]
  const displayedRank = board ? rank : localRank
  return <aside className="game-scoreboard" aria-label="Run scoreboard">
    <button className="game-scoreboard-title" type="button" onClick={open} aria-label="Open scoreboard">
      <Trophy size={15} />
      <strong>Scoreboard</strong>
      {board && <span className="scoreboard-live"><i /> Live</span>}
      {board === null && <span className="scoreboard-local">This browser</span>}
      <ArrowUpRight className={board === undefined ? "scoreboard-arrow scoreboard-arrow-alone" : "scoreboard-arrow"} size={15} />
    </button>
    <dl className="game-scoreboard-metrics">
      <div>
        <dt>{board ? 'Category leader' : 'Personal best'}</dt>
        <dd>{board ? (leader ? (leader.self ? 'You' : leader.name) : 'No scores yet') : format(localBest)}
          {leader && <span>{format(leader.score)} pts</span>}
        </dd>
      </div>
      <div>
        <dt>{board ? 'Your live rank' : 'Your run rank'}</dt>
        <dd>{displayedRank === null ? '—' : `#${format(displayedRank)}`}
          <span>Level {level} · {tierNames[level - 1]}</span>
        </dd>
      </div>
    </dl>
  </aside>
}
