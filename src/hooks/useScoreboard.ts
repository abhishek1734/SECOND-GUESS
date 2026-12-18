import { useEffect, useRef, useState } from 'react'
import type { CategoryId } from '../data/categories'
import type { PlayerProfile } from '../data/playerProfile'
import { scoreboardIdentity, type BoardStanding } from '../lib/scoreboard'

import { useAccountToken } from '../lib/account'

type BoardCategory = CategoryId | 'all'
type BoardResponse = { category: BoardCategory; score: number; board: BoardStanding | null }

export function useScoreboard(category: BoardCategory, score = 0, correct = 0, active = true, profile: PlayerProfile | null = null) {
  const session = useAccountToken()
  const [response, setResponse] = useState<BoardResponse>()
  const published = useRef<Partial<Record<BoardCategory, number>>>({})
  const syncedProfile = useRef<PlayerProfile | null>(null)

  useEffect(() => { syncedProfile.current = null; published.current = {} }, [session])

  useEffect(() => {
    if (!active) return
    const request = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    const update = async () => {
      try {
        const publish = correct > 0 && score > (published.current[category] ?? 0)
        const query = new URLSearchParams({ category, score: String(score) })
        const headers = { ...(session ? { 'X-Player-Session': session } : {}), Authorization: `Bearer ${scoreboardIdentity()}` }
        if (profile && profile !== syncedProfile.current) {
          const saved = await fetch('/api/scoreboard?profile=1', {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(profile),
            signal: request.signal,
          })
          if (!saved.ok) throw new Error('Profile unavailable')
          if (request.signal.aborted) return
          syncedProfile.current = profile
        }
        const result = await fetch(publish ? '/api/scoreboard' : `/api/scoreboard?${query}`, {
          signal: request.signal,
          ...(publish ? {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify({ category, score, correct }),
          } : { headers }),
        })
        if (!result.ok) throw new Error('Scores unavailable')
        const board = await result.json() as BoardStanding
        if (request.signal.aborted) return
        if (publish) published.current[category] = score
        setResponse({ category, score, board })
      } catch {
        if (!request.signal.aborted) setResponse({ category, score, board: null })
      } finally {
        if (!request.signal.aborted) timer = setTimeout(update, 6000)
      }
    }
    void update()
    return () => { request.abort(); clearTimeout(timer) }
  }, [category, score, correct, active, profile, session])

  const current = response?.category === category ? response : undefined
  return {
    board: current?.board,
    rank: current?.score === score ? current.board?.currentRank ?? null : null,
  }
}
