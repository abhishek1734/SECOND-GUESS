import './styles.css'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Settings2, Sun, Moon, Trophy, Volume2, VolumeX } from 'lucide-react'
import { categories, categoryById } from './data/categories'
import { useGame } from './store/game'
import { useGameEffects } from './hooks/useGameEffects'
import { useScoreboard } from './hooks/useScoreboard'
import { RunBackdrop } from './components/Art'
import { CategorySelect, Landing, type Challenge } from './components/Landing'
import { Leaderboard, Settings, ShareSheet } from './components/Sheets'
import { Countdown, Play } from './features/game/Play'
import { Results } from './features/game/Results'
import { sound } from './lib/audio'
import { enter } from './lib/motion'

function readChallenge(): Challenge | undefined {
  const query = new URLSearchParams(window.location.search)
  const category = categories.find(item => item.id === query.get('category'))
  const beat = query.get('beat')
  const score = Number(beat)
  if (category && beat && Number.isSafeInteger(score) && score >= 0) return { category, score }
}

class GameBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="error-page"><h1>That threw us off.</h1><p>Reload SECOND GUESS to start again.</p><button className="primary-button" onClick={() => location.reload()}>Reload game</button></main>
  }
}

function App() {
  const state = useGame()
  const { phase, category, sound: soundOn, light, result } = state
  const [sheet, setSheet] = useState<'settings' | 'leaderboard' | 'live-board' | 'share' | null>(null)
  const [challenge] = useState(readChallenge)
  const userPrefersReduced = useReducedMotion()
  const reduced = state.reduced || !!userPrefersReduced
  const { countdown, seconds, progress } = useGameEffects()
  const activeCategory = categoryById(category)
  const isPlaying = ['play', 'correct', 'wrong', 'doubt'].includes(phase)
  const screen = isPlaying ? 'play' : phase
  const live = useScoreboard(category, state.score, state.right, isPlaying || phase === 'over')

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
  }, [light])
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', screen === 'landing' ? '#0b0c13' : light ? '#f4f3ed' : '#141b15',
    )
  }, [screen, light])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen])

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (sheet || event.defaultPrevented || event.repeat || event.altKey || event.metaKey || event.ctrlKey || /^(INPUT|TEXTAREA|SELECT)$/.test((event.target as HTMLElement)?.tagName)) return
      const game = useGame.getState()
      const choice = /^[1-4]$/.test(event.key) ? game.order[Number(event.key) - 1] : undefined
      if (choice !== undefined && game.phase === 'play') {
        event.preventDefault()
        sound('click', game.sound)
        game.answer(choice)
      } else if (choice !== undefined && game.phase === 'doubt') {
        event.preventDefault()
        game.confirm(choice)
      } else if (event.key.toLowerCase() === 'r' && game.phase === 'over') {
        event.preventDefault()
        sound('click', game.sound)
        game.start(game.category, true)
      } else if (event.key === 'Escape' && !['landing', 'doubt', 'wrong'].includes(game.phase)) {
        event.preventDefault()
        if (game.phase === 'categories') game.home()
        else game.chooseCategory()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [sheet])

  const toggle = (setting: 'sound' | 'light') => {
    state.toggle(setting)
    sound('click', useGame.getState().sound)
  }
  const close = () => setSheet(null)
  const target = challenge?.category.id === category ? challenge.score : undefined

  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
    <motion.div className={`app-shell screen-${screen} ${screen !== 'landing' && screen !== 'categories' ? 'themed-run' : ''}`} style={{ '--accent': activeCategory.accent } as CSSProperties}
      animate={phase === 'wrong' && !reduced ? {
        x: [0, 0, -13, 11, -8, 6, -4, 2, 0], y: [0, 0, 6, -5, 3, -2, 2, 0, 0],
        rotate: [0, 0, -.75, .68, -.48, .35, -.18, .09, 0],
      } : { x: 0, y: 0, rotate: 0 }}
      transition={{ duration: phase === 'wrong' ? .55 : 0, times: [0, .11, .2, .29, .39, .51, .65, .8, 1] }}>
      {(screen === 'countdown' || screen === 'over') && <RunBackdrop />}
      {screen !== 'countdown' && <header className="topbar">
        <div className="topbar-inner content-width">
          <button className="wordmark" aria-label="SECOND GUESS home" onClick={() => { sound('click', soundOn); state.home() }}>
            <img className="brand-icon" src="./favicon.svg" width={33} height={33} alt="" /><span>SECOND<span className="wordmark-gap"> </span>GUESS<span className="brand-dot">.</span></span>
          </button>
          <div className="top-actions">
            <button className="icon-button top-board" onClick={() => setSheet('leaderboard')} aria-label="Leaderboard" title="Leaderboard"><Trophy size={18} /></button>
            <button className="icon-button" onClick={() => toggle('sound')} aria-label="Sound effects" aria-pressed={soundOn} title={soundOn ? 'Mute sound' : 'Unmute sound'}>{soundOn ? <Volume2 size={19} /> : <VolumeX size={19} />}</button>
            <button className="icon-button" onClick={() => toggle('light')} aria-label="Light theme" aria-pressed={light} title="Toggle theme">{light ? <Moon size={18} /> : <Sun size={19} />}</button>
            <button className="icon-button settings-button" onClick={() => setSheet('settings')} aria-label="Settings" title="Settings"><Settings2 size={19} /></button>
          </div>
        </div>
      </header>}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {phase === 'correct' ? `Correct. Plus ${state.delta} points.` : phase === 'wrong' ? (state.selected === null ? 'Time expired.' : 'Wrong answer.') + ` Correct answer: ${state.question.options[state.question.correctIndex]}.` : ''}
      </div>
      <div className="sr-only" role="status">
        {phase === 'over' && result?.record &&
          `${result.previousBest === 0 ? 'First personal record' : 'New personal record'} in ${activeCategory.name}: ${result.score.toLocaleString()} points.`}
      </div>
      <AnimatePresence>{phase === 'wrong' && <motion.div key="impact" aria-hidden="true" className={`impact ${reduced ? 'flash-only' : ''}`}
        initial={{ opacity: 0 }} animate={{ opacity: [0, 1, .12] }} exit={{ opacity: 0 }} transition={{ delay: .06, duration: .56 }} />}</AnimatePresence>
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={screen} className="main-view" initial={{ opacity: 0, y: reduced ? 0 : 9 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -6 }} transition={{ duration: .17, ease: enter }}>
          {screen === 'landing' && <Landing challenge={challenge} leaderboard={() => setSheet('leaderboard')} />}
          {screen === 'categories' && <CategorySelect reduced={reduced} challenge={challenge} leaderboard={() => setSheet('leaderboard')} />}
          {screen === 'countdown' && <Countdown count={countdown} category={activeCategory} reduced={reduced} />}
          {screen === 'play' && <Play category={activeCategory} progress={progress} seconds={seconds} reduced={reduced} challenge={target} onBack={state.chooseCategory}
            board={live.board} rank={live.rank} openScoreboard={() => setSheet(live.board ? 'live-board' : 'leaderboard')} />}
          {screen === 'over' && <Results category={activeCategory} challenge={target} reduced={reduced} share={() => setSheet('share')} leaderboard={() => setSheet('leaderboard')} />}
        </motion.main>
      </AnimatePresence>
      {screen === 'categories' && <footer className="footer content-width"><span className="mono"><img src="./favicon.svg" width={16} height={16} alt="" /> SECOND GUESS</span><span>Run history stays in this browser.</span></footer>}
    </motion.div>
    {sheet === 'settings' && <Settings close={close} />}
    {(sheet === 'leaderboard' || sheet === 'live-board') && <Leaderboard close={close} initial={category} global={sheet === 'live-board'} />}
    {sheet === 'share' && result && <ShareSheet close={close} run={result} />}
  </MotionConfig>
}

createRoot(document.getElementById('root')!).render(<GameBoundary><App /></GameBoundary>)
