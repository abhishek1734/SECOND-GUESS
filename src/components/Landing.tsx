import { ArrowLeft, ArrowUpRight, Flame, LockKeyhole, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useRef, type CSSProperties } from 'react'
import { categories, categoryById, type Category, type CategoryId } from '../data/categories'
import { useGame } from '../store/game'
import { enter, format } from '../lib/motion'
import { sound } from '../lib/audio'
import { Art } from './Art'

export interface Challenge { category: Category; score: number }

const deckOrder = ['motion', 'color', 'psychology', 'design', 'ui'] as const

function CategoryArtwork({ id }: { id: CategoryId }) {
  return <span className="category-artwork" data-art={id} aria-hidden="true">{id === 'chaos' && <Art id={id} />}</span>
}

function CategoryDeck() {
  return <div className="title-deck" aria-hidden="true">
    {deckOrder.map(id => {
      const category = categoryById(id)
      return <div className="deck-cover" key={id} data-cover={id} style={{ '--card-accent': category.accent } as CSSProperties}>
        <span className="deck-label">{category.name}</span>
        <CategoryArtwork id={id} />
      </div>
    })}
  </div>
}

function CategoryCard({ category, index, reduced, challenge }: { category: Category; index: number; reduced: boolean; challenge?: Challenge }) {
  const hasPlayed = useGame(state => state.history.length > 0)
  const best = useGame(state => state.personalBests[category.id])
  const chaos = category.id === 'chaos'
  const locked = chaos && !hasPlayed

  return <motion.button type="button" disabled={locked} className={`category-card ${chaos ? 'chaos-card' : ''} ${challenge?.category.id === category.id ? 'challenged' : ''}`}
    style={{ '--card-accent': category.accent } as CSSProperties}
    initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .27, ease: enter, delay: reduced ? 0 : index * .025 }}
    whileTap={reduced || locked ? {} : { scale: .98 }}
    onClick={() => {
      const state = useGame.getState()
      sound('click', state.sound)
      state.start(category.id)
    }}>
    <span className="card-copy">
      <span className="card-title">{category.name}</span>
      <span className="card-description">{category.description}</span>
      {best !== undefined && <span className="card-best">Best {format(best)}</span>}
    </span>
    <span className="card-art-field">
      <CategoryArtwork id={category.id} />
      <span className="difficulty">{locked ? 'Finish a run to unlock' : category.level}</span>
      <span className="card-arrow" aria-hidden="true">{locked ? <LockKeyhole size={16} /> : <ArrowUpRight size={19} />}</span>
    </span>
  </motion.button>
}

export function Landing({ challenge, leaderboard }: { challenge?: Challenge; leaderboard: () => void }) {
  const bests = useGame(state => state.personalBests)
  const high = Math.max(0, ...Object.values(bests))

  return <section className="title-screen content-width" aria-labelledby="home-title">
    <p className="title-eyebrow">THE DESIGNER'S PLAYGROUND</p>
    <h1 id="home-title">Think you're a <span>good designer?</span></h1>
    <p className="title-description">Test your design knowledge, challenge your visual instincts and see how far you can go without making a mistake.</p>
    {challenge && <p className="title-challenge">Beat {format(challenge.score)} in {challenge.category.name}</p>}
    <button className="title-start" type="button" onClick={() => {
      const game = useGame.getState()
      sound('click', game.sound)
      game.chooseCategory()
    }}>Prove it <ArrowUpRight size={19} aria-hidden="true" /></button>
    <p className="title-note">No signup. No second chances.</p>
    <button className="title-scores" type="button" onClick={leaderboard} aria-label="Leaderboard">
      <Trophy size={15} aria-hidden="true" />
      {high > 0 ? <>Your best <strong>{format(high)}</strong></> : 'Leaderboard'}
    </button>
    <CategoryDeck />
  </section>
}

export function CategorySelect({ reduced, challenge, leaderboard }: {
  reduced: boolean
  challenge?: Challenge
  leaderboard: () => void
}) {
  const hasPlayed = useGame(state => state.history.length > 0)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return <div className="category-select content-width">
    <div className="category-toolbar">
      <button className="text-button category-back" type="button" onClick={() => useGame.getState().home()}>
        <ArrowLeft size={17} /> Title screen
      </button>
      <button className="quiet-button" type="button" onClick={leaderboard}><Trophy size={16} /> Scores</button>
    </div>
    <header className="category-heading">
      <h1 ref={heading} id="categories" tabIndex={-1}>Choose a category<span>.</span></h1>
      <p>Your countdown starts as soon as you choose.</p>
    </header>

    {challenge && <aside className="challenge">
      <Flame size={19} />
      <div><strong>Beat {format(challenge.score)}</strong> in {challenge.category.name}</div>
      <button className="text-button" onClick={() => useGame.getState().start(challenge.category.id)}
        disabled={challenge.category.id === 'chaos' && !hasPlayed}>Accept challenge <ArrowUpRight size={16} /></button>
    </aside>}

    <section className="category-section" aria-labelledby="categories">
      <div className="category-grid">
        {categories.map((category, index) => <CategoryCard key={category.id} {...{ category, index, reduced, challenge }} />)}
      </div>
    </section>
  </div>
}
