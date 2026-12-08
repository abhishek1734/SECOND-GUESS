import { AnimatePresence, motion, useIsPresent, type MotionValue } from 'framer-motion'
import { ArrowLeft, Check, Clock3, Flame, Lightbulb, Quote, Target, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Category } from '../../data/categories'
import { Dialog } from '../../components/Dialog'
import { useDoubtHover } from '../../hooks/useGameEffects'
import { enter, exit, format, spring } from '../../lib/motion'
import { sound } from '../../lib/audio'
import { multiplier, tier, tierNames, useGame } from '../../store/game'
import { QuestionVisual } from './QuestionVisual'
import { Scoreboard } from './Scoreboard'
import type { BoardStanding } from '../../lib/scoreboard'

const taunts = [
  'Easy one. That’s what makes it suspicious.',
  'Your first thought has a good poker face.',
  'Somewhere, a design professor just sat up.',
  'Never underestimate a well-dressed wrong answer.',
  'That last one looked certain from here.',
  'The clock has no critique notes.',
  'Sure is a feeling. Correct is a result.',
]
const ordinal = (number: number) => String(number).padStart(2, '0')

function OptionList({ game, reduced }: { game: ReturnType<typeof useGame.getState>; reduced: boolean }) {
  const present = useIsPresent()
  const clickOrigin = useRef<{ x: number; y: number } | null>(null)
  const { question, order, phase, selected } = game
  const { doubt, hover, leave } = useDoubtHover()
  const interactive = phase === 'play' && present
  return <div className="option-list" aria-label="Answers">
    {order.map((choice, index) => {
      const right = (phase === 'correct' || phase === 'wrong') && choice === question.correctIndex
      const wrong = phase === 'wrong' && choice === selected
      const hovered = doubt === choice && interactive
      return <motion.button key={choice} type="button" layout={reduced ? false : 'position'} className={`option ${right ? 'is-right' : ''} ${wrong ? 'is-wrong' : ''}`}
        initial={{ opacity: 0, y: 7 }} animate={{ opacity: hovered ? [1, .79, 1] : 1, y: 0 }} transition={{ duration: hovered ? .4 : .18, delay: index * .04, layout: spring }}
        whileHover={interactive && !reduced ? { y: -2 } : {}} whileTap={reduced ? {} : { scale: .98 }}
        disabled={!interactive} onPointerEnter={event => { if (event.pointerType === 'mouse') hover(choice) }} onPointerLeave={leave}
        onClick={event => {
          if (event.detail > 0) {
            const bounds = event.currentTarget.getBoundingClientRect()
            clickOrigin.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
          }
          leave()
          sound('click', game.sound)
          game.answer(choice)
        }}>
        <span className="option-key">{right ? <Check size={17} /> : wrong ? <X size={17} /> : index + 1}</span>
        <span>{question.options[choice].trim()}</span>
        <AnimatePresence>{hovered && <motion.span className="hover-doubt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Hmm… really?</motion.span>}</AnimatePresence>
        {right && phase === 'correct' && <><motion.i aria-hidden="true" className="ripple"
          style={clickOrigin.current ? { left: clickOrigin.current.x - 20, top: clickOrigin.current.y - 20 } : undefined}
          initial={{ scale: .05, opacity: .4 }} animate={{ scale: 13, opacity: 0 }} transition={{ duration: .42, ease: enter }} />
          <motion.span className="score-pop mono" initial={{ y: 8, opacity: 1 }} animate={{ y: -27, opacity: [1, 1, 0] }} transition={{ duration: .45 }}>+{game.delta}</motion.span></>}
      </motion.button>
    })}
  </div>
}

export function Play({ category, progress, seconds, reduced, challenge, onBack, board, rank, openScoreboard }: {
  category: Category
  progress: MotionValue<number>
  seconds: number
  reduced: boolean
  challenge?: number
  onBack: () => void
  board: BoardStanding | null | undefined
  rank: number | null
  openScoreboard: () => void
}) {
  const game = useGame()
  const heading = useRef<HTMLHeadingElement>(null)
  const { phase, question, number, score, streak, hinted, selected, order } = game
  const best = game.personalBests[category.id] ?? 0
  const level = tier(number - 1)
  const localRank = score > 0 ? 1 + game.history.filter(run => run.category === category.id && run.score > score).length : null
  useEffect(() => {
    const target = heading.current
    if (!target) return
    target.focus({ preventScroll: true })
    if (target.getBoundingClientRect().top < 0) target.scrollIntoView({ block: 'nearest' })
  }, [number])
  const isUrgent = seconds > 0 && seconds <= 3 && phase === 'play'
  const percent = question.fakeStatPercent
  return <div className="play game-width">
    <div className="play-top">
      <button className="text-button" onClick={onBack}><ArrowLeft size={16} /> Categories</button>
      <span className="eyebrow category-eyebrow">{category.name}</span>
      <span className="best-label mono"><Target size={15} /> {challenge === undefined ? 'BEST' : 'BEAT'} {format(challenge ?? best)}</span>
    </div>
    <div className="play-status">
      <div className="game-hud">
        <div className="hud-value"><small>SCORE</small><motion.strong key={score} initial={{ opacity: .5, y: -5 }} animate={{ opacity: 1, y: 0 }} transition={spring}>{format(score)}</motion.strong></div>
        <div className="hud-value hud-streak" style={{ '--streak-glow': Math.min(.68, streak / 15) } as React.CSSProperties}>
          <small><Flame size={14} /> STREAK</small><motion.strong key={streak} initial={{ opacity: .5, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={spring}>{streak} <em>×{multiplier(streak)}</em></motion.strong>
        </div>
        <div className="hud-value"><small>QUESTION</small><strong>{ordinal(number)}</strong>
        </div>
      </div>
      <div className="timer-row">
        <div className="timer-track" role="meter" aria-label="Time remaining" aria-valuemin={0} aria-valuemax={Math.ceil(game.duration / 1000)} aria-valuenow={Math.min(seconds, Math.ceil(game.duration / 1000))}>
          <motion.div className={`timer-bar ${isUrgent ? 'danger' : seconds <= 6 ? 'warning' : ''}`} style={{ scaleX: progress }}>
            {isUrgent && <motion.i animate={{ opacity: [.1, .77, .1] }} transition={{ repeat: Infinity, duration: reduced ? 1.3 : .52 }} />}
          </motion.div>
        </div>
        <span className={`timer-number mono ${isUrgent ? 'urgent' : ''}`}><Clock3 size={14} /> {ordinal(seconds)}s</span>
      </div>
    </div>
    <Scoreboard board={board} rank={rank} localBest={best} localRank={localRank} level={level} open={openScoreboard} />
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div className="question-panel" key={number} initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: .96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }} transition={{ duration: .23, ease: phase === 'correct' ? exit : enter }}>
        <div className="question-top mono">
          <motion.span key={tier(number - 1)} className="question-tier" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{tierNames[level - 1]}</motion.span>
          <span>{question.type}</span>
        </div>
        <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
        {number >= 3 && (number + percent) % 3 === 0 && <p className="social-proof mono">Only {percent}% got this right.</p>}
        <QuestionVisual question={question} active={phase === 'play'} select={game.answer} reduced={reduced} />
        <OptionList game={game} reduced={reduced} />
        <div className="question-foot">
          <span className="taunt"><Quote size={14} />{game.perfect ? 'Perfect Instinct! +25 bonus.' : taunts[(number - 1) % taunts.length]}</span>
          <button className="text-button hint-button" disabled={phase !== 'play' || hinted || !streak} onClick={() => { sound('click', game.sound); game.hint() }}>
            <Lightbulb size={16} /> Hint · −1 streak
          </button>
        </div>
        {hinted && <p className="hint-note" role="status">{question.trickNote}</p>}
      </motion.div>
    </AnimatePresence>
    <p className="controls mono"><kbd>1</kbd>–<kbd>4</kbd> ANSWER <span>·</span> <kbd>ESC</kbd> BACK</p>
    {phase === 'doubt' && selected !== null && <Dialog title="Are you sure?" description="Keep your answer or switch. We’ll keep it when time runs out." close={() => game.confirm(selected)}>
      <div className="doubt-progress"><motion.i initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 2, ease: 'linear' }} /></div>
      <button autoFocus className="primary-button full" onClick={() => game.confirm(selected)}><Check size={18} /> Keep: {question.options[selected]}</button>
      <div className="doubt-alternatives">{order.map((choice, index) => choice === selected ? null :
        <button className="quiet-button" key={choice} onClick={() => game.confirm(choice)}><kbd>{index + 1}</kbd>{question.options[choice]}</button>)}</div>
    </Dialog>}
  </div>
}

export function Countdown({ count, category, reduced }: { count: number; category: Category; reduced: boolean }) {
  return <div className="countdown game-width">
    <p className="eyebrow category-eyebrow">{category.name}</p>
    <div className="count-orbit" aria-live="polite">
      <AnimatePresence mode="popLayout"><motion.strong key={count} initial={{ opacity: 0, scale: reduced ? 1 : .65 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduced ? 1 : 1.18 }} transition={{ duration: .21, ease: enter }}>{count || 'GO'}</motion.strong></AnimatePresence>
    </div>
    <p className="countdown-rule">One wrong answer ends the run. Use keys 1–4 to answer.</p>
  </div>
}
