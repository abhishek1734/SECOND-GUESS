import { useEffect, useState } from 'react'
import { scoreboardIdentity } from '../lib/scoreboard'

export function useLivePlayers(active: boolean, visible: boolean) {
  const [livePlayers, setLivePlayers] = useState<number | null>(null)
  useEffect(() => {
    if (!active && !visible) return

    let request: AbortController | undefined
    let timer: ReturnType<typeof setTimeout>

    async function update() {
      clearTimeout(timer)
      request?.abort()
      if (document.hidden) return
      const { signal } = request = new AbortController()
      try {
        const response = await fetch('/api/scoreboard?presence=1', {
          method: active ? 'POST' : 'GET',
          headers: { Authorization: `Bearer ${scoreboardIdentity()}` },
          signal,
        })
        if (!response.ok) throw new Error('Live count unavailable')
        const { livePlayers: count } = await response.json()
        if (!signal.aborted) setLivePlayers(Number.isSafeInteger(count) && count >= 0 ? count : null)
      } catch {
        if (!signal.aborted) setLivePlayers(null)
      } finally {
        if (!signal.aborted) timer = setTimeout(update, 15_000)
      }
    }

    void update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      request?.abort()
      clearTimeout(timer)
    }
  }, [active, visible])
  return livePlayers
}
