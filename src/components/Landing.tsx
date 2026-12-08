import { ArrowUpRight, LockKeyhole, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useRef, type CSSProperties } from 'react'
import { categories, type Category } from '../data/categories'
import { useGame } from '../store/game'
import { enter, format } from '../lib/motion'
import { sound } from '../lib/audio'
import { Art } from './Art'
import { LivePlayers } from './LivePlayers'

export interface Challenge { category: Category; score: number }

function CategoryCard({ category, index, reduced, target }: { category: Category; index: number; reduced: boolean; target?: number }) {
  const hasPlayed = useGame(state => state.history.length > 0)
  const locked = category.id === 'chaos' && !hasPlayed

  return <motion.button type="button" disabled={locked} className={`category-card ${target !== undefined ? 'challenged' : ''}`}
    style={{ '--card-accent': category.accent } as CSSProperties}
    initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .27, ease: enter, delay: reduced ? 0 : index * .025 }}
    whileTap={reduced || locked ? {} : { scale: .98 }}
    onClick={() => {
      const game = useGame.getState()
      sound('click', game.sound)
      game.start(category.id)
    }}>
    <span className="card-art-field"><Art id={category.id} /></span>
    <span className="card-copy">
      <span className="card-title">{category.name}</span>
      <span className="card-level">{locked ? 'Finish a run to unlock' : target !== undefined ? `Beat ${format(target)}` : category.level}</span>
    </span>
    {locked ? <LockKeyhole size={15} aria-hidden="true" /> : <ArrowUpRight size={18} className="card-arrow" aria-hidden="true" />}
  </motion.button>
}

export function Landing({ start, livePlayers }: { start: () => void; livePlayers: number | null }) {
  const bests = useGame(state => state.personalBests)
  const high = Math.max(0, ...Object.values(bests))

  return <section className="title-screen content-width" aria-labelledby="home-title">
    <div className="title-eyebrows">
      <p className="title-eyebrow">THE DESIGNER'S PLAYGROUND</p>
      {livePlayers !== null && <LivePlayers count={livePlayers} />}
    </div>
    <h1 id="home-title">Think you're a <span>good designer?</span></h1>
    <p className="title-description">Test your design knowledge, challenge your visual instincts and see how far you can go without making a mistake.</p>
    <button className="title-start" type="button" onClick={start}>Prove it <ArrowUpRight size={19} aria-hidden="true" /></button>
    <p className="title-note">No signup. No second chances.</p>
    <p className="title-best">
      <Trophy size={15} aria-hidden="true" /> Your best <strong>{format(high)}</strong>
    </p>
  </section>
}

export function CategorySelect({ reduced, challenge }: { reduced: boolean; challenge?: Challenge }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  return <section className="category-select content-width" aria-labelledby="categories">
    <h1 className="sr-only" ref={heading} id="categories" tabIndex={-1}>Choose a category</h1>
    <div className="category-grid">
      {categories.map((category, index) => <CategoryCard key={category.id} category={category} index={index} reduced={reduced}
        target={challenge?.category.id === category.id ? challenge.score : undefined} />)}
    </div>
  </section>
}
