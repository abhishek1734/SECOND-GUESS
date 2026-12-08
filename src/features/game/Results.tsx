import { animate, motion } from 'framer-motion'
import { ArrowLeft, Award, Clock3, Crosshair, Flame, RotateCcw, Share2, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Category } from '../../data/categories'
import { enter, format, spring } from '../../lib/motion'
import { sound } from '../../lib/audio'
import { useGame } from '../../store/game'

export function Results({ category, reduced, share, challenge }: { category: Category; reduced: boolean; share: () => void; challenge?: number }) {
  const { result, question, selected, start, home, sound: soundOn } = useGame()
  const [roll, setRoll] = useState(0)
  useEffect(() => {
    if (!result) return
    if (reduced) { setRoll(result.score); return }
    const animation = animate(0, result.score, { duration: .65, ease: enter, onUpdate: value => setRoll(Math.round(value)) })
    return () => animation.stop()
  }, [result, reduced])
  if (!result) return null
  const stats = [
    { name: 'Accuracy', value: `${Math.round(result.correct / result.attempts * 100)}%`, icon: Crosshair },
    { name: 'Longest streak', value: result.longest, icon: Flame },
    { name: 'Average answer', value: `${(result.average / 1000).toFixed(1)}s`, icon: Clock3 },
  ]
  return <div className="results game-width">
    <div className="result-heading">
      <span className="category-chip"><i />{category.name}</span>
      <h1>Run over<span>.</span></h1>
      <p>{selected === null ? 'Time called it.' : 'One wrong answer was all it took.'}</p>
    </div>
    <div className="score-card">
      {result.record && !reduced && <div className="particles" aria-hidden="true">
        {Array.from({ length: 19 }, (_, index) => <motion.i key={index} initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
          animate={{ x: Math.cos(index * 2.4) * (80 + index * 6), y: Math.sin(index * 2.4) * (54 + index * 4), opacity: [0, 1, 0], rotate: index * 27 }}
          transition={{ duration: .75, ease: enter }} />)}
      </div>}
      {result.record ? <span className="record mono"><Trophy size={14} /> NEW RECORD</span> : <span className="record mono">FINAL SCORE</span>}
      <div className="final-score">{format(roll)}</div>
      <p>Personal best <strong>{format(Math.max(result.previousBest, result.score))}</strong>
        {!result.record && result.previousBest > result.score && <> · {format(result.previousBest - result.score)} points from your record</>}</p>
      {challenge !== undefined && <p className="challenge-result">{result.score > challenge ? 'Challenge beaten.' : `Challenge target: beat ${format(challenge)}.`}</p>}
    </div>
    <div className="result-stats">{stats.map(({ name, value, icon: Icon }, index) =>
      <motion.div key={name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, delay: .13 + index * .075, ease: enter }}>
        <Icon size={17} /><strong>{value}</strong><span>{name}</span>
      </motion.div>)}</div>
    <motion.div className="why-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, delay: .28 }}>
      <div className="why-symbol"><X size={20} /></div>
      <div><h2>Why that ended the run</h2><p className="why-prompt">{question.prompt}</p>
        <p className="why-answer">Correct answer · <strong>{question.options[question.correctIndex]}</strong></p>
        <p>{question.explanation}</p></div>
    </motion.div>
    {!!result.badges.length && <div className="earned-badges">{result.badges.map(badge => <span key={badge}><Award size={16} />{badge}</span>)}</div>}
    <div className="result-actions">
      <motion.button className="primary-button" whileTap={reduced ? {} : { scale: .98 }} transition={spring}
        onClick={() => { sound('click', soundOn); start(category.id, true) }}><RotateCcw size={19} /> Retry <kbd>R</kbd></motion.button>
      <button className="quiet-button" onClick={share}><Share2 size={17} /> Share score</button>
      <button className="text-button" onClick={home}><ArrowLeft size={17} /> Change category</button>
    </div>
  </div>
}
