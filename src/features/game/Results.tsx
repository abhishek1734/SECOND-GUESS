import { animate, motion } from 'framer-motion'
import { Award, BookOpen, Check, Grid2X2, RotateCcw, Share2, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Category } from '../../data/categories'
import { enter, format, spring } from '../../lib/motion'
import { sound } from '../../lib/audio'
import { useGame } from '../../store/game'

export function Results({ category, reduced, share, leaderboard, challenge }: {
  category: Category
  reduced: boolean
  share: () => void
  leaderboard: () => void
  challenge?: number
}) {
  const { result, question, selected, start, home, sound: soundOn } = useGame()
  const heading = useRef<HTMLHeadingElement>(null)
  const [roll, setRoll] = useState(0)

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!result) return
    if (reduced) { setRoll(result.score); return }
    const animation = animate(0, result.score, { duration: .5, ease: enter, onUpdate: value => setRoll(Math.round(value)) })
    return () => animation.stop()
  }, [result, reduced])

  if (!result) return null
  const stats = [
    { name: 'Correct', value: result.correct },
    { name: 'Accuracy', value: `${Math.round(result.correct / result.attempts * 100)}%` },
    { name: 'Longest streak', value: result.longest },
    { name: 'Avg time', value: `${(result.average / 1000).toFixed(1)}s` },
  ]

  return <div className="results game-width">
    <header className="result-heading">
      <p className="eyebrow category-eyebrow">{category.name}</p>
      <h1 ref={heading} tabIndex={-1}>{selected === null ? 'Time’s up.' : 'Second-guessed.'}</h1>
    </header>
    <div className="score-card">
      <div className="score-value">
        <span className="sr-only">Final score: {format(result.score)}</span>
        <strong className="final-score" aria-hidden="true">{format(roll)}</strong>
        {result.record && <motion.span className="record" initial={{ opacity: 0, scale: reduced ? 1 : .85 }}
          animate={{ opacity: 1, scale: 1 }} transition={spring}>New record</motion.span>}
      </div>
      {!result.record && result.previousBest > 0 && <p>Personal best <strong>{format(result.previousBest)}</strong>
        {result.previousBest > result.score && <> · {format(result.previousBest - result.score)} points to go</>}</p>}
      {challenge !== undefined && <p className="challenge-result">{result.score > challenge ? 'Challenge beaten.' : `Challenge target: beat ${format(challenge)}.`}</p>}
    </div>
    <div className="result-actions">
      <motion.button className="primary-button" whileTap={reduced ? {} : { scale: .98 }} transition={spring}
        onClick={() => { sound('click', soundOn); start(category.id, true) }}><RotateCcw size={18} /> Retry <kbd>R</kbd></motion.button>
      <button className="quiet-button" onClick={share}><Share2 size={17} /> Share score</button>
      <button className="quiet-button" onClick={home}><Grid2X2 size={17} /> Change category</button>
    </div>
    <section className="why-card" aria-labelledby="why-heading">
      <h2 className="eyebrow category-eyebrow" id="why-heading"><BookOpen size={15} /> Why</h2>
      <p className="why-prompt">{question.prompt}</p>
      <dl className="answer-summary">
        <div><dt>You said</dt><dd className="answer-wrong"><X size={15} aria-hidden="true" />{selected === null ? 'No answer · time ran out' : question.options[selected]}</dd></div>
        <div><dt>Answer</dt><dd className="answer-right"><Check size={15} aria-hidden="true" />{question.options[question.correctIndex]}</dd></div>
      </dl>
      <p className="why-explanation">{question.explanation}</p>
    </section>
    <dl className="result-stats">{stats.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    {!!result.badges.length && <div className="earned-badges">{result.badges.map(badge => <span key={badge}><Award size={16} />{badge}</span>)}</div>}
    <button className="text-button result-leaderboard" onClick={leaderboard}><Trophy size={16} /> Your top 10</button>
  </div>
}
