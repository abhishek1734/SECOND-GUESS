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
  const place = displayedRank === null ? 'Unranked this run' : `${board ? 'Global' : 'Local'} rank #${format(displayedRank)} this run`
  return <button className="text-button game-scoreboard" type="button" onClick={open} aria-label="Open scoreboard" aria-description={place} title={place}>
    <span className={displayedRank === null ? 'scoreboard-label' : undefined}>{displayedRank === null ? 'Scores' : `#${format(displayedRank)}`}</span><Trophy size={15} aria-hidden="true" />
  </button>
}
