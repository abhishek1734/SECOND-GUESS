import { Trophy } from 'lucide-react'
import { format } from '../../lib/motion'
import type { BoardStanding } from '../../lib/scoreboard'

export function Scoreboard({ board, rank, localRank, open }: {
  board: BoardStanding | null | undefined
  rank: number | null
  localRank: number | null
  open: () => void
}) {
  const displayedRank = board ? rank : localRank
  return <button className="text-button game-scoreboard" type="button" onClick={open} aria-label={displayedRank === null ? 'Open scoreboard' : `Open scoreboard, rank ${displayedRank}`}>
    <Trophy size={15} aria-hidden="true" />{displayedRank === null ? 'Scores' : `#${format(displayedRank)}`}
  </button>
}
