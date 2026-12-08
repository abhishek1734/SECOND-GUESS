import { ArrowDownRight, ArrowUpRight, Flame, Gamepad2, LockKeyhole, Medal, Trophy, Zap } from 'lucide-react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import type { CSSProperties } from 'react'
import { categories, type Category } from '../data/categories'
import { questions } from '../data/questions'
import { useGame } from '../store/game'
import { enter, format, spring } from '../lib/motion'
import { sound } from '../lib/audio'
import { Art, HeroArt } from './Art'

export interface Challenge { category: Category; score: number }

function CategoryCard({ category, index, reduced, challenge }: { category: Category; index: number; reduced: boolean; challenge?: Challenge }) {
  const history = useGame(state => state.history)
  const best = useGame(state => state.personalBests[category.id])
  const locked = category.id === 'chaos' && !history.length
  const horizontal = useMotionValue(0), vertical = useMotionValue(0)
  const rotateX = useSpring(vertical, spring), rotateY = useSpring(horizontal, spring)
  return <motion.button type="button" disabled={locked} className={`category-card ${category.id === 'chaos' ? 'chaos-card' : ''} ${challenge?.category.id === category.id ? 'challenged' : ''}`}
    style={{ '--card-accent': category.accent, rotateX, rotateY, transformPerspective: 900 } as CSSProperties}
    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, ease: enter, delay: index * .042 }}
    whileHover={reduced || locked ? {} : { y: -3 }} whileTap={reduced ? {} : { scale: .985 }}
    onPointerMove={event => {
      if (reduced || locked || event.pointerType !== 'mouse') return
      const rect = event.currentTarget.getBoundingClientRect()
      horizontal.set(((event.clientX - rect.left) / rect.width - .5) * 5)
      vertical.set(((event.clientY - rect.top) / rect.height - .5) * -5)
    }}
    onPointerLeave={() => { horizontal.set(0); vertical.set(0) }}
    onClick={() => { const state = useGame.getState(); sound('click', state.sound); state.start(category.id) }}>
    <span className="card-art-field"><motion.span className="art-wrapper" whileHover={reduced ? {} : { rotate: 7, scale: 1.07 }} transition={spring}><Art id={category.id} /></motion.span></span>
    <span className="card-copy">
      <span className="card-meta"><span className="difficulty"><i />{category.level}</span>{locked && <span className="locked-label">LOCKED</span>}</span>
      <span className="card-title">{category.name}</span>
      <span className="card-description">{category.description}</span>
    </span>
    <span className="card-footer">
      <span>{locked ? 'Finish any run to unlock' : best !== undefined ? `Best ${format(best)} · ${questions[category.id].length} questions` : `${questions[category.id].length} questions`}</span>
      <span className="card-arrow">{locked ? <LockKeyhole size={15} /> : <ArrowUpRight size={18} />}</span>
    </span>
  </motion.button>
}

export function Landing({ reduced, challenge, leaderboard }: { reduced: boolean; challenge?: Challenge; leaderboard: () => void }) {
  const history = useGame(state => state.history)
  const bests = useGame(state => state.personalBests)
  const badges = useGame(state => state.badges)
  const high = Math.max(0, ...Object.values(bests))
  return <div className="landing content-width">
    <section className="hero">
      <HeroArt reduced={reduced} />
      <div className="hero-copy">
        <div className="hero-label mono"><span /> THE DESIGN INSTINCT GAME</div>
        <h1>SECOND <em>GUESS<span>.</span></em></h1>
        <p>A sudden-death quiz for designers. Trust your instincts.</p>
        <div className="hero-rule mono"><Zap size={13} /> ONE WRONG ANSWER ENDS THE RUN.</div>
      </div>
    </section>
    {challenge && <aside className="challenge"><Flame size={19} /><div><strong>Beat {format(challenge.score)}</strong><span> &nbsp; in {challenge.category.name}</span></div><button className="text-button" onClick={() => useGame.getState().start(challenge.category.id)} disabled={challenge.category.id === 'chaos' && !history.length}>Accept challenge <ArrowUpRight size={15} /></button></aside>}
    <section className="category-section" aria-labelledby="categories">
      <div className="section-heading"><div><h2 id="categories">Pick your poison.</h2><p>Choose a category to start a run.</p></div><ArrowDownRight size={23} className="section-arrow" aria-hidden="true" /></div>
      <div className="category-grid">{categories.map((category, index) => <CategoryCard key={category.id} {...{ category, index, reduced, challenge }} />)}</div>
    </section>
    <section className="personal-strip" aria-label="Your statistics">
      <div className="personal-stat"><Trophy size={19} /><span><small>PERSONAL BEST</small><strong>{format(high)}</strong></span></div>
      <div className="personal-stat"><Gamepad2 size={20} /><span><small>RECENT RUNS</small><strong>{history.length}</strong></span></div>
      <div className="personal-stat"><Medal size={20} /><span><small>BADGES</small><strong>{badges.length} <em>/ 5</em></strong></span></div>
      <button type="button" className="quiet-button" onClick={leaderboard}>Leaderboard <ArrowUpRight size={16} /></button>
    </section>
  </div>
}
