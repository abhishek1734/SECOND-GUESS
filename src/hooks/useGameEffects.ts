import { useEffect, useRef, useState } from 'react'
import { useMotionValue } from 'framer-motion'
import { beatenChallenge, useGame } from '../store/game'
import { sound } from '../lib/audio'

export function useGameEffects() {
  const { phase, number, started, duration, category, question } = useGame()
  const [countdown, setCountdown] = useState(3)
  const [seconds, setSeconds] = useState(15)
  const progress = useMotionValue(1)
  const audioEnabled = () => useGame.getState().sound

  useEffect(() => {
    if (phase !== 'countdown') return
    setCountdown(3)
    const timers = [2, 1, 0].map((count, index) => window.setTimeout(() => {
      setCountdown(count)
      sound(count ? 'tick' : 'go', audioEnabled())
    }, (index + 1) * 800))
    timers.push(window.setTimeout(() => useGame.getState().next(), 2650))
    return () => timers.forEach(clearTimeout)
  }, [phase])

  useEffect(() => {
    if (phase === 'doubt') {
      const timeout = window.setTimeout(() => {
        const state = useGame.getState()
        if (state.selected !== null) state.confirm(state.selected)
      }, 2000)
      return () => clearTimeout(timeout)
    }
    if (phase === 'over') {
      const result = useGame.getState().result
      if (!result) return
      if (beatenChallenge(result) !== undefined) sound('challenge', audioEnabled())
      else if (result.challengeTarget !== undefined || result.score < result.previousBest) sound('shortfall', audioEnabled())
      else if (result.record) sound('record', audioEnabled())
      return
    }
    if (phase !== 'correct' && phase !== 'wrong') return
    sound(phase, audioEnabled())
    if (phase === 'wrong') navigator.vibrate?.([35, 20, 55])
    const timeout = window.setTimeout(() => {
      const current = useGame.getState()
      if (phase === 'correct') current.next()
      else current.finish()
    }, phase === 'correct' ? 460 : 750)
    return () => clearTimeout(timeout)
  }, [phase])

  useEffect(() => {
    if (phase !== 'play') return
    let frame: number
    let lastTick = Math.ceil(duration / 1000)
    const update = (timestamp: number) => {
      const remaining = Math.max(0, duration - (timestamp - started))
      const tick = Math.ceil(remaining / 1000)
      progress.set(Math.min(1, remaining / duration))
      if (tick !== lastTick) {
        lastTick = tick
        setSeconds(tick)
        if (tick > 0 && tick <= 3) sound('tick', audioEnabled())
      }
      if (remaining > 0) frame = requestAnimationFrame(update)
      else useGame.getState().answer(null)
    }
    setSeconds(lastTick)
    frame = requestAnimationFrame(update)
    const shouldShuffle = question.options.length > 2 && (number === 2 || (number > 2 && Math.random() < (category === 'chaos' ? .56 : .29)))
    const shuffleTimeout = shouldShuffle ? setTimeout(() => useGame.getState().reshuffle(), 3000) : undefined
    return () => { cancelAnimationFrame(frame); clearTimeout(shuffleTimeout) }
  }, [phase, number, started, duration, category, question, progress])

  return { countdown, seconds, progress }
}

export function useDoubtHover() {
  const [doubt, setDoubt] = useState<number | null>(null)
  const timeout = useRef<number | undefined>(undefined)
  const leave = () => {
    window.clearTimeout(timeout.current)
    setDoubt(null)
  }
  useEffect(() => () => window.clearTimeout(timeout.current), [])
  return {
    doubt, leave,
    hover: (index: number) => { leave(); timeout.current = window.setTimeout(() => setDoubt(index), 1500) },
  }
}
