import type { CategoryId } from '../data/categories'
import type { Run } from '../store/game'

export interface BoardEntry {
  rank: number
  category: CategoryId
  linkedin?: string | null
  name: string
  designation?: string | null
  score: number
  correct: number
  self: boolean
}

export interface BoardStanding {
  leaders: BoardEntry[]
  currentRank: number | null
  playerRank: number | null
  players: number
  playerName: string
}

export function localPlace(runs: Run[], category: CategoryId, score: number) {
  return 1 + runs.filter(run => run.category === category && run.score > score).length
}

let deviceId: string | undefined
const idKey = 'second-guess-scoreboard-player'

export function scoreboardIdentity() {
  if (deviceId) return deviceId

  const newId = crypto.randomUUID()
  try {
    const saved = localStorage.getItem(idKey)
    deviceId = saved && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(saved) ? saved : newId
    localStorage.setItem(idKey, deviceId)
  } catch {
    deviceId = newId
  }
  return deviceId
}
