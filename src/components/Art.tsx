import { motion } from 'framer-motion'
import type { CategoryId } from '../data/categories'

const drawings = {
  color: <><circle cx="32" cy="26" r="17" /><circle cx="51" cy="26" r="17" /><circle cx="41.5" cy="43" r="17" /><circle cx="41.5" cy="32" r="4" fill="currentColor" stroke="none" /></>,
  design: <><rect x="14" y="12" width="22" height="22" rx="2" /><rect x="45" y="12" width="22" height="22" rx="11" /><path d="M25 43 38 64H12Z" /><rect x="45" y="43" width="22" height="22" rx="2" fill="currentColor" fillOpacity=".22" /><path d="M40.5 7v62M8 38.5h65" opacity=".27" strokeDasharray="2 3" /></>,
  psychology: <><path d="M8 38q33-40 66 0-33 40-66 0Z" /><circle cx="41" cy="38" r="14" /><circle cx="41" cy="38" r="5" fill="currentColor" /><path d="M41 9v7m0 44v7M21 15l4 6m36-6-4 6" /></>,
  ux: <><rect x="9" y="13" width="23" height="16" rx="3" /><rect x="50" y="30" width="22" height="16" rx="3" fill="currentColor" fillOpacity=".25" /><rect x="9" y="49" width="23" height="16" rx="3" /><path d="M32 21h11v36H32m11-19h7M16 21h9m-9 36h9m31-19h9" /></>,
  ui: <><rect x="12" y="11" width="58" height="54" rx="4" /><path d="M12 23h58M30 23v42m7-8h25M37 50h14" /><rect x="37" y="30" width="25" height="14" rx="2" fill="currentColor" fillOpacity=".18" /><path d="M18 17h1m5 0h1m5 0h1" strokeWidth="2.4" strokeLinecap="round" /></>,
  motion: <><path d="M14 61h54M14 61V10m3 47C42 57 38 16 65 16" /><path d="M17 57V42m48-26V6" opacity=".4" strokeDasharray="3 3" /><circle cx="17" cy="57" r="4" fill="currentColor"/><circle cx="41" cy="36" r="4" fill="currentColor"/><circle cx="65" cy="16" r="5" fill="currentColor"/></>,
  chaos: <><path d="M41 4v68M7 38h68M17 14l48 48m0-48L17 62" /><path d="m41 11 7 20 20 7-20 7-7 20-7-20-20-7 20-7z" fill="currentColor" fillOpacity=".24" /><circle cx="41" cy="38" r="7" fill="currentColor" /></>,
}

export function Art({ id }: { id: CategoryId }) {
  return <svg className="category-art" viewBox="0 0 82 76" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">{drawings[id]}</svg>
}

export function HeroArt({ reduced }: { reduced: boolean }) {
  return <div aria-hidden="true" className="hero-art">
    <motion.div className="hero-target" animate={reduced ? {} : { y: [0, -9, 0], rotate: [-13, -7, -13] }} transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}>
      <svg viewBox="0 0 170 170" fill="none" stroke="currentColor"><circle cx="85" cy="85" r="62" strokeDasharray="3 5"/><circle cx="85" cy="85" r="43"/><circle cx="85" cy="85" r="24"/><circle cx="85" cy="85" r="5" fill="currentColor"/><path d="M85 10v150M10 85h150" opacity=".5"/><path d="M14 30V16h14m114 0h14v14m0 110v14h-14m-114 0H14v-14" opacity=".65"/></svg>
    </motion.div>
    <motion.div className="hero-orbit" animate={reduced ? {} : { y: [0, 10, 0], rotate: [14, 20, 14] }} transition={{ repeat: Infinity, duration: 9, ease: 'easeInOut' }}>
      <svg viewBox="0 0 170 170" fill="none" stroke="currentColor"><ellipse cx="85" cy="85" rx="66" ry="31"/><ellipse cx="85" cy="85" rx="66" ry="31" transform="rotate(60 85 85)"/><ellipse cx="85" cy="85" rx="66" ry="31" transform="rotate(120 85 85)"/><circle cx="85" cy="85" r="53" strokeDasharray="2 5" opacity=".6"/><circle cx="85" cy="85" r="5" fill="currentColor"/><circle cx="142" cy="70" r="4" fill="currentColor"/></svg>
    </motion.div>
    <span className="hero-plus one">+</span><span className="hero-plus two">+</span>
  </div>
}
