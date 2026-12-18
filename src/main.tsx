import './styles.css'
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion'
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Settings2, Trophy } from 'lucide-react'
import { categories, categoryById } from './data/categories'
import { useGame } from './store/game'
import { useBackgroundMusic } from './hooks/useBackgroundMusic'
import { useLivePlayers } from './hooks/useLivePlayers'
import { useGameEffects } from './hooks/useGameEffects'
import { useScoreboard } from './hooks/useScoreboard'
import { RunBackdrop } from './components/Art'
import { CategorySelect, Landing, type SharedRun } from './components/Landing'
import { Leaderboard, Settings, ShareSheet } from './components/Sheets'
import { SoundToggle } from './components/SoundToggle'
import { CoffeeButton } from './components/CoffeeButton'
import { PlayerProfile } from './components/PlayerProfile'
import { Countdown, Play } from './features/game/Play'
import { Results } from './features/game/Results'
import { sound } from './lib/audio'
import { enter, format } from './lib/motion'
import { localPlace } from './lib/scoreboard'

function readSharedRun(): SharedRun | undefined {
  const query = new URLSearchParams(window.location.search)
  const category = categories.find(item => item.id === query.get('category'))
  if (!category) return
  const beat = query.get('beat')
  const target = beat && /^\d+$/.test(beat) ? Number(beat) : undefined
  return { category, target: target !== undefined && Number.isSafeInteger(target) ? target : undefined }
}

class GameBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="error-page"><h1>That threw us off.</h1><p>Reload SECOND GUESS to start again.</p><button className="primary-button" onClick={() => location.reload()}>Reload game</button></main>
  }
}

function startGame(shared?: SharedRun) {
  const game = useGame.getState()
  sound('click', game.sound)
  if (!history.state?.secondGuessRun) history.pushState({ secondGuessRun: true }, '')
  if (shared) game.start(shared.category.id, false, shared)
  else game.chooseCategory()
}

function goHome() {
  useGame.getState().home()
  if (history.state?.secondGuessRun) history.back()
}

function App() {
  useBackgroundMusic()
  const state = useGame()
  const { phase, category, sound: soundOn, result } = state
  const [sheet, setSheet] = useState<'settings' | 'profile' | 'enter-name' | 'leaderboard' | 'live-board' | 'share' | null>(null)
  const [shared] = useState(readSharedRun)
  const userPrefersReduced = useReducedMotion()
  const reduced = state.reduced || !!userPrefersReduced
  const { countdown, seconds, progress } = useGameEffects()
  const activeCategory = categoryById(category)
  const isPlaying = ['play', 'correct', 'wrong', 'doubt'].includes(phase)
  const screen = isPlaying ? 'play' : phase
  const live = useScoreboard(category, state.score, state.right, isPlaying || phase === 'over' || phase === 'landing', state.profile)
  const livePlayers = useLivePlayers(screen === 'play' || screen === 'countdown',
    screen === 'landing' || sheet === 'leaderboard' || sheet === 'live-board')
  const recentRun = state.history.find(run => run.category === category)
  const rank = live.board ? live.board.playerRank ?? null : recentRun ? localPlace(state.history, category, recentRun.score) : null
  const place = rank === null ? `Unranked in ${activeCategory.name}` : `${live.board ? 'Global' : 'Local'} rank #${format(rank)} in ${activeCategory.name}`

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [screen])

  useEffect(() => {
    const onBack = () => {
      const game = useGame.getState()
      if (history.state?.secondGuessRun) {
        if (game.phase === 'landing') {
          if (!game.profile) setSheet('enter-name')
          else if (shared) game.start(shared.category.id, false, shared)
          else game.chooseCategory()
        }
      } else if (game.phase !== 'landing') {
        game.home()
        setSheet(null)
      }
    }
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [shared])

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
        if (game.phase === 'categories') goHome()
        else game.chooseCategory()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [sheet])

  const close = () => setSheet(null)

  return <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
    <motion.div className={`app-shell screen-${screen} ${screen !== 'landing' && screen !== 'categories' ? 'themed-run' : ''}`} style={{ '--accent': activeCategory.accent } as CSSProperties}
      animate={phase === 'wrong' && !reduced ? {
        x: [0, 0, -13, 11, -8, 6, -4, 2, 0], y: [0, 0, 6, -5, 3, -2, 2, 0, 0],
        rotate: [0, 0, -.75, .68, -.48, .35, -.18, .09, 0],
      } : { x: 0, y: 0, rotate: 0 }}
      transition={{ duration: phase === 'wrong' ? .55 : 0, times: [0, .11, .2, .29, .39, .51, .65, .8, 1] }}>
      {(screen === 'countdown' || screen === 'over') && <RunBackdrop />}
      {(screen === 'landing' || screen === 'over') && <header className="topbar">
        <div className="topbar-inner content-width">
          <button className="wordmark" aria-label="SECOND GUESS home" onClick={() => { sound('click', soundOn); goHome() }}>
            <img className="brand-icon" src="./favicon.svg" width={33} height={33} alt="" /><span>SECOND<span className="wordmark-gap"> </span>GUESS<span className="brand-dot">.</span></span>
          </button>
          <div className="top-actions">
            <button className="icon-button top-board" onClick={() => setSheet(live.board ? 'live-board' : 'leaderboard')} aria-label="Leaderboard" aria-description={place} title={place}>
              <span className="top-board-rank mono">{rank === null ? '—' : `#${format(rank)}`}</span><Trophy size={18} />
            </button>
            <SoundToggle />
            <button className="icon-button settings-button" onClick={() => setSheet('settings')} aria-label="Settings" title="Settings"><Settings2 size={19} /></button>
            <CoffeeButton reduced={reduced} />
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
          {screen === 'landing' && <>
            <Landing start={() => { if (state.profile) startGame(shared); else setSheet('enter-name') }} livePlayers={livePlayers} shared={shared} />
            <footer className="home-credit">
              Made by <a href="https://www.linkedin.com/in/abhishekumardesign/" target="_blank" rel="noopener noreferrer">Abhishek Kumar</a> <span aria-hidden="true">·</span> <a href="./how-to-play.html">How to play</a>
            </footer>
          </>}
          {screen === 'categories' && <CategorySelect reduced={reduced} />}
          {screen === 'countdown' && <Countdown count={countdown} category={activeCategory} reduced={reduced} />}
          {screen === 'play' && <Play category={activeCategory} progress={progress} seconds={seconds} reduced={reduced} challenge={state.challengeTarget} onBack={state.chooseCategory}
            board={live.board} rank={live.rank} openScoreboard={() => setSheet(live.board ? 'live-board' : 'leaderboard')} />}
          {screen === 'over' && <Results category={activeCategory} reduced={reduced} share={() => setSheet('share')} leaderboard={() => setSheet('leaderboard')} />}
        </motion.main>
      </AnimatePresence>
    </motion.div>
    {sheet === 'settings' && <Settings close={close} editProfile={() => setSheet('profile')} />}
    {(sheet === 'profile' || sheet === 'enter-name') && <PlayerProfile profile={state.profile} starting={sheet === 'enter-name'} close={close}
      save={profile => {
        state.setProfile(profile)
        close()
        if (sheet === 'enter-name') startGame(shared)
      }} />}
    {(sheet === 'leaderboard' || sheet === 'live-board') && <Leaderboard close={close} initial={category} livePlayers={livePlayers} global={sheet === 'live-board'} />}
    {sheet === 'share' && result && <ShareSheet close={close} run={result} />}
  </MotionConfig>
}

createRoot(document.getElementById('root')!).render(<GameBoundary><App /></GameBoundary>)
