import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CategoryId } from '../data/categories'
import type { PlayerProfile } from '../data/playerProfile'
import { questions, type Question } from '../data/questions'

export const badgeNames = ['First Blood', '10 Streak', 'Unshakeable', 'Speed Demon', 'Chaos Survivor'] as const
export type Badge = typeof badgeNames[number]
type Phase = 'landing' | 'categories' | 'countdown' | 'play' | 'doubt' | 'correct' | 'wrong' | 'over'
export interface Run {
  category: CategoryId
  score: number
  correct: number
  attempts: number
  longest: number
  average: number
  previousBest: number
  record: boolean
  badges: Badge[]
  ended: number
  challengeTarget?: number
}

export function beatenChallenge(run: Run) {
  return run.challengeTarget !== undefined && run.score > run.challengeTarget ? run.challengeTarget : undefined
}

const shuffle = <T,>(items: readonly T[]) => {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

export const tier = (index: number) => index < 3 ? 1 : index < 8 ? 2 : index < 15 ? 3 : 4
export const tierNames = ['Warm-up', 'Rising', 'Hard', 'Brutal']
export const multiplier = (streak: number) => streak >= 10 ? 3 : streak >= 6 ? 2 : streak >= 3 ? 1.5 : 1

interface Game {
  phase: Phase
  category: CategoryId
  question: Question
  seen: string[]
  number: number
  order: number[]
  positions: number[]
  positionCounts: number[]
  score: number
  streak: number
  longest: number
  right: number
  times: number[]
  started: number
  duration: number
  selected: number | null
  answerTime: number
  hinted: boolean
  reshuffled: boolean
  delta: number
  perfect: boolean
  kept: number
  result: Run | null
  challengeTarget: number | undefined
  history: Run[]
  personalBests: Partial<Record<CategoryId, number>>
  badges: Badge[]
  runBadges: Badge[]
  sound: boolean
  music: boolean
  reduced: boolean
  profile: PlayerProfile | null
  setProfile: (profile: PlayerProfile) => void
  start: (category: CategoryId, retry?: boolean, shared?: { target?: number }) => void
  next: () => void
  answer: (index: number | null, time?: number) => void
  confirm: (index: number) => void
  settle: (index: number | null, elapsed: number, kept?: boolean) => void
  hint: () => void
  reshuffle: () => void
  finish: () => void
  home: () => void
  chooseCategory: () => void
  toggle: (setting: 'sound' | 'music' | 'reduced') => void
  toggleAudio: () => void
}

const reset = {
  seen: [] as string[], number: 0, order: [] as number[], positions: [] as number[],
  positionCounts: [0, 0, 0, 0], score: 0, streak: 0, longest: 0, right: 0,
  times: [] as number[], started: 0, duration: 15_000, selected: null, answerTime: 0,
  hinted: false, reshuffled: false, delta: 0, perfect: false, runBadges: [] as Badge[], result: null, challengeTarget: undefined,
}

export const useGame = create<Game>()(persist((set, get) => ({
  ...reset, phase: 'landing', category: 'color', question: questions.color[0],
  history: [], personalBests: {}, badges: [], kept: 0, sound: true, music: true, reduced: false, profile: null,
  setProfile: profile => set({ profile }),
  start: (category, retry, shared) => {
    const game = get()
    if (category === 'chaos' && !shared && game.history.length === 0) return
    const challengeTarget = retry && game.category === category ? game.challengeTarget : shared?.target
    set({ ...reset, category, challengeTarget, phase: 'countdown' })
    if (retry) get().next()
  },
  next: () => {
    const game = get()
    if (game.phase !== 'countdown' && game.phase !== 'correct') return
    const pool = questions[game.category]
    const seen = game.seen.length === pool.length ? [game.question.id] : game.seen
    const target = Math.max(game.category === 'chaos' ? 2 : 1, tier(game.number))
    const available = shuffle(pool.filter(question => !seen.includes(question.id)))
    const distance = Math.min(...available.map(question => Math.abs(question.difficulty - target)))
    const candidates = available.filter(question => Math.abs(question.difficulty - target) === distance)
    const previousTypes = new Set(game.seen.slice(-2).map(id => pool.find(question => question.id === id)?.type))
    const varied = candidates.filter(question => !previousTypes.has(question.type))
    const choices = varied.length ? varied : candidates
    const tricks = choices.filter(question => question.type !== 'Classic trap')
    const question = tricks.length && Math.random() < (0.45 + target * 0.12) ? tricks[0] : choices[0]
    const order = shuffle(question.options.map((_, index) => index).filter(index => index !== question.correctIndex))
    const last = game.positions.slice(-2)
    const positions = shuffle(question.options.map((_, index) => index))
      .filter(index => last.length < 2 || last.some(previous => previous !== index))
      .sort((first, second) => game.positionCounts[first] - game.positionCounts[second])
    const position = positions[0]
    order.splice(position, 0, question.correctIndex)
    const positionCounts = [...game.positionCounts]
    positionCounts[position]++
    set({
      phase: 'play', question, seen: [...seen, question.id], number: game.number + 1, order,
      positions: [...last, position], positionCounts, started: performance.now(),
      duration: Math.max(6000, 15_000 - game.streak * 650 - (game.category === 'chaos' ? 2000 : 0)),
      selected: null, hinted: false, reshuffled: false, delta: 0, perfect: false,
    })
  },
  answer: (index, time = performance.now()) => {
    const game = get()
    if (game.phase !== 'play') return
    const elapsed = Math.max(0, Math.min(game.duration, time - game.started))
    if (elapsed >= game.duration) index = null
    if (index === game.question.correctIndex && game.number > 3 && Math.random() < (game.category === 'chaos' ? 0.42 : 0.25)) {
      set({ phase: 'doubt', selected: index, answerTime: elapsed })
      return
    }
    game.settle(index, elapsed)
  },
  confirm: index => {
    const game = get()
    if (game.phase === 'doubt') game.settle(index, game.answerTime, index === game.selected)
  },
  settle: (index, elapsed, kept = false) => {
    const game = get()
    const times = [...game.times, elapsed]
    if (index !== game.question.correctIndex) {
      set({ phase: 'wrong', selected: index, times })
      return
    }
    const streak = game.streak + 1
    const right = game.right + 1
    const perfect = elapsed < 3000 && Math.random() < 0.35
    const delta = 100 * multiplier(streak) + Math.round(50 * (1 - elapsed / game.duration)) + (perfect ? 25 : 0)
    const keepCount = game.kept + Number(kept)
    const earned: Badge[] = []
    if (right === 1) earned.push('First Blood')
    if (streak >= 10) earned.push('10 Streak')
    if (keepCount >= 5) earned.push('Unshakeable')
    if (elapsed < 1500) earned.push('Speed Demon')
    if (game.category === 'chaos' && right >= 8) earned.push('Chaos Survivor')
    const newlyEarned = earned.filter(badge => !game.badges.includes(badge))
    set({
      phase: 'correct', selected: index, times, right, streak, longest: Math.max(game.longest, streak),
      score: game.score + delta, delta, perfect, kept: keepCount, badges: [...game.badges, ...newlyEarned],
      runBadges: [...game.runBadges, ...newlyEarned],
    })
  },
  hint: () => {
    const game = get()
    if (game.phase === 'play' && game.streak > 0 && !game.hinted) set({ hinted: true, streak: game.streak - 1 })
  },
  reshuffle: () => {
    const game = get()
    if (game.phase !== 'play' || game.reshuffled) return
    const order = [...game.order]
    if (order.length < 3) return
    const positions = [...game.positions]
    const positionCounts = [...game.positionCounts]
    const correct = order.indexOf(game.question.correctIndex)
    const blocked = game.positions.length >= 3 && game.positions[0] === game.positions[1] ? game.positions[0] : -1
    const [first, second] = shuffle(order.map((_, index) => index)
      .filter(index => index !== correct || Math.random() < 0.5))
    const replacement = first === correct ? second : second === correct ? first : correct
    if (replacement === blocked) return
    ;[order[first], order[second]] = [order[second], order[first]]
    positions[positions.length - 1] = replacement
    positionCounts[correct]--
    positionCounts[replacement]++
    set({ order, positions, positionCounts, reshuffled: true })
  },
  finish: () => {
    const game = get()
    if (game.phase !== 'wrong') return
    const previousBest = game.personalBests[game.category] ?? 0
    const result: Run = {
      category: game.category, score: game.score, correct: game.right, attempts: game.times.length,
      longest: game.longest, average: game.times.reduce((sum, time) => sum + time, 0) / game.times.length,
      previousBest, record: game.score > previousBest, badges: game.runBadges, ended: Date.now(),
      challengeTarget: game.challengeTarget,
    }
    set({ phase: 'over', result, history: [result, ...game.history].slice(0, 100),
      personalBests: { ...game.personalBests, [game.category]: Math.max(game.score, previousBest) } })
  },
  home: () => { if (get().phase === 'wrong') get().finish(); set({ phase: 'landing' }) },
  chooseCategory: () => set({ phase: 'categories' }),
  toggle: setting => set({ [setting]: !get()[setting] }),
  toggleAudio: () => set(({ music, sound }) => {
    const enabled = !music && !sound
    return { music: enabled, sound: enabled }
  }),
}), {
  name: 'second-guess-v1',
  storage: createJSONStorage(() => ({
    getItem: name => { try { return localStorage.getItem(name) } catch { return null } },
    setItem: (name, value) => { try { localStorage.setItem(name, value) } catch { /* storage unavailable */ } },
    removeItem: name => { try { localStorage.removeItem(name) } catch { /* storage unavailable */ } },
  })),
  partialize: ({ history, personalBests, badges, kept, sound, music, reduced, profile }) => ({
    history, personalBests, badges, kept, sound, music, reduced, profile,
  }),
}))
