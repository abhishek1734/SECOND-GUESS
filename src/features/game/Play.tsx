import { AnimatePresence, motion, useIsPresent, type MotionValue } from 'framer-motion'
import { ArrowLeft, Check, Clock3, Flame, Lightbulb, X } from 'lucide-react'
import { forwardRef, useEffect, useRef } from 'react'
import type { Category } from '../../data/categories'
import { Dialog } from '../../components/Dialog'
import { SoundToggle } from '../../components/SoundToggle'
import { useDoubtHover } from '../../hooks/useGameEffects'
import { enter, format, spring } from '../../lib/motion'
import { sound } from '../../lib/audio'
import { multiplier, tier, tierNames, useGame } from '../../store/game'
import { QuestionVisual } from './QuestionVisual'
import { Scoreboard } from './Scoreboard'
import { localPlace, type BoardStanding } from '../../lib/scoreboard'

const ordinal = (number: number) => String(number).padStart(2, '0')

function questionEntrance(reduced: boolean, delay: number) {
  return {
    initial: reduced ? false as const : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : .21, delay: reduced ? 0 : delay, ease: enter },
  }
}

function OptionList({ game, reduced }: { game: ReturnType<typeof useGame.getState>; reduced: boolean }) {
  const present = useIsPresent()
  const clickOrigin = useRef<{ x: number; y: number } | null>(null)
  const { question, order, phase, selected } = game
  const { doubt, hover, leave } = useDoubtHover()
  const answerDelay = question.visualComponent ? .09 : .065
  const interactive = phase === 'play' && present
  return <div className="option-list" role="group" aria-label="Answers">
    {order.map((choice, index) => {
      const right = (phase === 'correct' || phase === 'wrong') && choice === question.correctIndex
      const wrong = phase === 'wrong' && choice === selected
      const hovered = doubt === choice && interactive
      const reveal = questionEntrance(reduced, answerDelay + index * .03)
      return <motion.button key={choice} type="button" layout={reduced ? false : 'position'} className={`option ${right ? 'is-right' : ''} ${wrong ? 'is-wrong' : ''}`}
        initial={reveal.initial} animate={hovered && !reduced ? { ...reveal.animate, opacity: [1, .79, 1] } : reveal.animate}
        transition={{ ...reveal.transition, ...(hovered && !reduced ? { duration: .4, delay: 0 } : {}), layout: spring }}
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

const QuestionPanel = forwardRef<HTMLDivElement, { game: ReturnType<typeof useGame.getState>; reduced: boolean }>(
  function QuestionPanel({ game, reduced }, ref) {
    const present = useIsPresent()
    const heading = useRef<HTMLHeadingElement>(null)
    const { phase, question, number, streak, hinted } = game
    const level = tier(number - 1)

    useEffect(() => {
      const target = heading.current
      if (!target) return
      target.focus({ preventScroll: true })
      if (target.getBoundingClientRect().top < 0) {
        target.closest('.main-view')?.scrollTo({ top: 0, behavior: 'instant' })
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }, [])

    return <motion.div ref={ref} className="question-panel" inert={!present} aria-hidden={!present}
      exit={{ opacity: 0, y: reduced ? 0 : -8, transition: { duration: reduced ? 0 : .13 } }}>
      <div className="question-content">
        <motion.div className="question-top mono" {...questionEntrance(reduced, 0)}>
          <span>Question {ordinal(number)}</span>
          <span className="question-tier">{tierNames[level - 1]}</span>
        </motion.div>
        <motion.h1 ref={heading} tabIndex={-1} {...questionEntrance(reduced, .025)}>{question.prompt}</motion.h1>
        {question.visualComponent && <motion.div {...questionEntrance(reduced, .055)}>
          <QuestionVisual question={question} active={phase === 'play' && present} select={game.answer} reduced={reduced} />
        </motion.div>}
      </div>
      <div className="question-answers">
        <OptionList game={game} reduced={reduced} />
        {((streak > 0 && !hinted && phase === 'play') || game.perfect) && <motion.div className="question-foot" {...questionEntrance(reduced, .14)}>
          {game.perfect ? <span className="perfect-bonus">Perfect Instinct · +25</span> :
            <button className="text-button hint-button" onClick={() => { sound('click', game.sound); game.hint() }}>
              <Lightbulb size={16} /> Hint · −1 streak
            </button>}
        </motion.div>}
        {hinted && <p className="hint-note" role="status">{question.trickNote}</p>}
      </div>
    </motion.div>
  },
)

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
  const { phase, question, number, score, streak, selected, order } = game
  const localRank = score > 0 ? localPlace(game.history, category.id, score) : null
  const isUrgent = seconds > 0 && seconds <= 3 && phase === 'play'
  const leader = board?.leaders[0]
  return <div className="play game-width">
    <div className="play-top">
      <button className="text-button play-back" onClick={onBack} aria-label="Categories">
        <ArrowLeft size={16} aria-hidden="true" /> <span>Categories</span>
      </button>
      <span className="eyebrow category-eyebrow">{category.name}</span>
      <div className="play-actions">
        <Scoreboard board={board} rank={rank} localRank={localRank} open={openScoreboard} />
        <SoundToggle />
      </div>
    </div>
    <div className="play-status">
      <div className="game-hud">
        <span><strong>{format(score)}</strong> pts</span>
        <span className={streak ? 'hud-streak' : 'hud-streak hud-streak-empty'}><Flame size={14} aria-hidden="true" /> <strong>{streak}</strong> streak{multiplier(streak) > 1 && <em>×{multiplier(streak)}</em>}</span>
        {challenge !== undefined && <span className="hud-target">Beat {format(challenge)}</span>}
        {leader && <span className="hud-leader"><span>Leader · {leader.self ? 'You' : leader.name}</span> <strong>{format(leader.score)}</strong></span>}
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
    <AnimatePresence mode="popLayout">
      <QuestionPanel key={number} game={game} reduced={reduced} />
    </AnimatePresence>
    {phase === 'doubt' && selected !== null && <Dialog title="Are you sure?" description="Keep your answer or switch. We’ll keep it when time runs out." close={() => game.confirm(selected)}>
      <div className="doubt-progress"><motion.i initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 2, ease: 'linear' }} /></div>
      <button autoFocus className="primary-button full" onClick={() => game.confirm(selected)}><Check size={18} /> Keep: {question.options[selected]}</button>
      <div className="doubt-alternatives">{order.map((choice, index) => choice === selected ? null :
        <button className="quiet-button" key={choice} onClick={() => game.confirm(choice)}><kbd>{index + 1}</kbd>{question.options[choice]}</button>)}</div>
    </Dialog>}
  </div>
}

export function Countdown({ count, category, reduced }: { count: number; category: Category; reduced: boolean }) {
  const label = count || 'GO'

  return <div className="countdown game-width">
    <p className="eyebrow category-eyebrow">{category.name}</p>
    <div className="sr-only" role="status">{label}</div>
    <div className="count-orbit" aria-hidden="true">
      <AnimatePresence mode="popLayout">
        <motion.strong key={count}
          initial={{ opacity: 0, scale: reduced ? 1 : .65 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reduced ? 1 : 1.18 }}
          transition={{ duration: .21, ease: enter }}
        >{label}</motion.strong>
      </AnimatePresence>
    </div>
    <p className="countdown-rule">Pick an answer before the timer runs out.</p>
  </div>
}
