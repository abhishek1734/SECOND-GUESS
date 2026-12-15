import { animate, motion } from 'framer-motion'
import { BookOpen, Check, Grid2X2, RotateCcw, Share2, Trophy, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Category } from '../../data/categories'
import { enter, format, spring } from '../../lib/motion'
import { sound } from '../../lib/audio'
import { beatenChallenge, useGame } from '../../store/game'
import { AchievementBadge } from '../../components/AchievementBadge'
import { ScoreCardPreview } from '../../components/ScoreCardPreview'
import { QuestionVisual } from './QuestionVisual'

const recordPieces = Array.from({ length: 30 }, (_, index) => {
  const angle = index * 2.39996
  const distance = .46 + (index % 9) / 15
  const x = Math.cos(angle) * 210 * distance
  const y = Math.sin(angle) * 120 * distance - 34
  return { index, x, y, rotation: 130 + index * 27, delay: (index % 5) * .024 }
})

function RecordBurst() {
  const [finished, setFinished] = useState(false)
  if (finished) return null
  return <div className="record-burst" aria-hidden="true">
    <motion.i className="record-ripple" initial={{ scale: .2, opacity: .75 }}
      animate={{ scale: 1.45, opacity: 0 }} transition={{ duration: .75, ease: enter }} />
    {recordPieces.map(({ index, x, y, rotation, delay }) => <motion.i key={index} className="record-piece"
      initial={{ x: 0, y: 0, rotate: 0, scale: .3, opacity: 0 }}
      animate={{ x: [0, x * .78, x], y: [0, y, y + 71], rotate: rotation, scale: [.3, 1, .6], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 1.05, delay, ease: 'easeOut' }}
      onAnimationComplete={index === 4 ? () => setFinished(true) : undefined} />)}
  </div>
}

export function Results({ category, reduced, share, leaderboard }: {
  category: Category
  reduced: boolean
  share: () => void
  leaderboard: () => void
}) {
  const { result, question, selected, start, chooseCategory, sound: soundOn } = useGame()
  const heading = useRef<HTMLHeadingElement>(null)
  const [roll, setRoll] = useState(0)
  const won = !!result && beatenChallenge(result) !== undefined

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!result || won) return
    if (reduced) { setRoll(result.score); return }
    const animation = animate(0, result.score, { duration: .5, ease: enter, onUpdate: value => setRoll(Math.round(value)) })
    return () => animation.stop()
  }, [result, reduced, won])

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
      <h1 ref={heading} tabIndex={-1}>{won ? 'Challenge beaten!' : selected === null ? 'Time’s up.' : 'Second-guessed.'}</h1>
    </header>
    <div className={won ? 'score-card challenge-win' : 'score-card'}>
      {result.record && !reduced && <RecordBurst />}
      {won && <ScoreCardPreview run={result} />}
      <div className="score-value">
        {!won && <>
          <span className="sr-only">Final score: {format(result.score)}</span>
          <strong className="final-score" aria-hidden="true">{format(roll)}</strong>
        </>}
        {result.record && <motion.span className="record" initial={reduced ? false : { opacity: 0, scale: .72 }}
          animate={{ opacity: 1, scale: 1 }} transition={spring}>
          <Trophy size={14} aria-hidden="true" /> {result.previousBest === 0 ? 'First record' : 'New record'}
        </motion.span>}
      </div>
      {result.record && result.previousBest > 0 && <p className="record-improvement">
        <strong>+{format(result.score - result.previousBest)}</strong> over your previous best
      </p>}
      {!result.record && result.previousBest > 0 && <p>Personal best <strong>{format(result.previousBest)}</strong>
        {result.previousBest > result.score && <> · {format(result.previousBest - result.score)} points to go</>}</p>}
      {!won && result.challengeTarget !== undefined && <p className="challenge-result">Challenge target: beat {format(result.challengeTarget)}.</p>}
    </div>
    <div className="result-actions">
      <motion.button className="primary-button" whileTap={reduced ? {} : { scale: .98 }} transition={spring}
        onClick={() => { sound('click', soundOn); start(category.id, true) }}><RotateCcw size={18} /> Retry <kbd>R</kbd></motion.button>
      <button className="quiet-button" onClick={share}><Share2 size={17} /> Share score</button>
      <button className="quiet-button" onClick={chooseCategory}><Grid2X2 size={17} /> Change category</button>
    </div>
    <section className="why-card" aria-labelledby="why-heading">
      <h2 className="eyebrow category-eyebrow" id="why-heading"><BookOpen size={15} /> Why</h2>
      <p className="why-prompt">{question.prompt}</p>
      {question.visualComponent && <div className="why-visual"><QuestionVisual question={question} active={false} reduced /></div>}
      <dl className="answer-summary">
        <div><dt>You said</dt><dd className="answer-wrong"><X size={15} aria-hidden="true" />{selected === null ? 'No answer · time ran out' : question.options[selected]}</dd></div>
        <div><dt>Answer</dt><dd className="answer-right"><Check size={15} aria-hidden="true" />{question.options[question.correctIndex]}</dd></div>
      </dl>
      <p className="why-explanation">{question.explanation}</p>
    </section>
    <dl className="result-stats">{stats.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    {result.badges.length > 0 && <section className="result-badges" aria-labelledby="result-badges-heading">
      <h2 id="result-badges-heading">Badges earned</h2>
      <ul className="achievement-list" role="list">{result.badges.map(badge => (
        <AchievementBadge key={badge} badge={badge} />
      ))}</ul>
    </section>}
    <button className="text-button result-leaderboard" onClick={leaderboard}><Trophy size={16} /> Your top 10</button>
  </div>
}
