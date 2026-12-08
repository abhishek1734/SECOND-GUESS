import { ArrowDown, ArrowUpRight, Flame, LockKeyhole, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import type { CSSProperties } from 'react'
import { categories, type Category } from '../data/categories'
import { useGame } from '../store/game'
import { enter, format } from '../lib/motion'
import { sound } from '../lib/audio'
import { Art, HeroArt } from './Art'

export interface Challenge { category: Category; score: number }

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
    <span className="card-art-field"><Art id={category.id} /></span>
    <span className="card-copy">
      <span className="card-title">{category.name}</span>
      <span className="card-description">{category.description}</span>
    </span>
    <span className="card-footer">
      <span className="difficulty">{locked ? 'Finish a run to unlock' : category.level}</span>
      {best !== undefined && <span className="card-best">Best {format(best)}</span>}
    </span>
    <span className="card-arrow">{locked ? <LockKeyhole size={16} /> : <ArrowUpRight size={19} />}</span>
  </motion.button>
}

export function Landing({ reduced, challenge, leaderboard }: { reduced: boolean; challenge?: Challenge; leaderboard: () => void }) {
  const hasPlayed = useGame(state => state.history.length > 0)
  const bests = useGame(state => state.personalBests)
  const high = Math.max(0, ...Object.values(bests))

  return <div className="landing content-width">
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <p className="eyebrow">The design instinct game</p>
        <h1 id="home-title">Trust your<br /> first instinct<span>.</span></h1>
        <p className="hero-description">A fast design quiz with a catch.<br className="hero-break" /> One wrong answer ends your run.</p>
        <a href="#categories" className="primary-button">Choose a category <ArrowDown size={17} /></a>
      </div>
      <HeroArt reduced={reduced} />
    </section>

    {challenge && <aside className="challenge">
      <Flame size={19} />
      <div><strong>Beat {format(challenge.score)}</strong> in {challenge.category.name}</div>
      <button className="text-button" onClick={() => useGame.getState().start(challenge.category.id)}
        disabled={challenge.category.id === 'chaos' && !hasPlayed}>Accept challenge <ArrowUpRight size={16} /></button>
    </aside>}

    <section className="category-section" aria-labelledby="categories">
      <div className="section-heading">
        <h2 id="categories" tabIndex={-1}>Choose your category</h2>
        <button type="button" className="quiet-button home-scores" onClick={leaderboard}>
          <Trophy size={16} /> {hasPlayed ? `Best: ${format(high)}` : 'Your scores'}
        </button>
      </div>
      <div className="category-grid">
        {categories.map((category, index) => <CategoryCard key={category.id} {...{ category, index, reduced, challenge }} />)}
      </div>
    </section>
  </div>
}
