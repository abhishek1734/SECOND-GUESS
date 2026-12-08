import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { Question } from '../../data/questions'

const stroops = {
  stroop: ['GREEN', '#2360e8', '#f0db72'],
  stroopRed: ['BLUE', '#ec533d', '#211714'],
  stroopGreen: ['RED', '#a5e47a', '#152017'],
  stroopPink: ['GREEN', '#f59cc4', '#291823'],
  stroopTeal: ['RED', '#69dbc8', '#112924'],
  stroopPurple: ['ORANGE', '#bb9cfb', '#211831'],
} as const

export function QuestionVisual({ question, select, active, reduced }: { question: Question; select: (index: number) => void; active: boolean; reduced: boolean }) {
  const kind = question.visualComponent
  if (!kind) return null
  if (kind in stroops) {
    const [label, color, background] = stroops[kind as keyof typeof stroops]
    return <div className="visual stroop" style={{ color, background }} aria-label={`Displayed word: ${label}`}>{label}</div>
  }

  const piece = (index: number, content: ReactNode, className = '') =>
    <button className={`visual-piece ${className}`} aria-label={question.options[index]} disabled={!active} onClick={() => select(index)}>{content}</button>
  const comparison = (a: ReactNode, b: ReactNode) => <div className="visual comparison">
    <div><b>A</b>{a}</div><div><b>B</b>{b}</div>
  </div>
  const dots = (first: boolean) => <div className="motion-track">
    <motion.i animate={reduced ? {} : { x: ['0%', '520%'] }} transition={{ duration: 1.25, repeat: Infinity, repeatDelay: .3, ease: first ? 'easeIn' : 'easeOut' }} className={first ? 'dot-start' : 'dot-end'} />
  </div>

  switch (kind) {
    case 'gray': return comparison(<div className="swatch swatch-light"><i /></div>, <div className="swatch swatch-dark"><i /></div>)
    case 'contrast': return comparison(<div className="ink ink-dark">Continue</div>, <div className="ink ink-light">Continue</div>)
    case 'arrows': return comparison(
      <svg aria-label="Line A with outward fins" viewBox="0 0 128 42"><path d="M20 21h88M8 9l12 12L8 33m112-24-12 12 12 12" /></svg>,
      <svg aria-label="Line B with inward fins" viewBox="0 0 128 42"><path d="M20 21h88M32 9 20 21l12 12M96 9l12 12-12 12" /></svg>)
    case 'layout': return comparison(<div className="layout-lines grouped"><i /><i /><i /><i /></div>, <div className="layout-lines"><i /><i /><i /><i /></div>)
    case 'targets': return comparison(<span className="target-box small">Save</span>, <span className="target-box large">Save</span>)
    case 'touch': return comparison(<span className="hit-box large">✦</span>, <span className="hit-box small">✦</span>)
    case 'undo': return comparison(<span className="toast-mini">Archived.</span>, <span className="toast-mini">Archived. <strong>Undo</strong></span>)
    case 'motion': return comparison(dots(true), dots(false))
    case 'timing': return comparison(<div className="motion-track timing"><i style={{ left: '25%' }} /></div>, <div className="motion-track timing"><i style={{ left: '60%' }} /></div>)
    case 'curves': return <div className="visual curve-grid">{['M6 44 54 6', 'M6 44C36 44 43 34 54 6', 'M6 44C10 17 38 6 54 6', 'M6 44C34 44 27 6 54 6'].map((path, index) =>
      <div key={path}><b>{'ABCD'[index]}</b><svg viewBox="0 0 60 50"><path d="M6 4v40h50" opacity=".35" /><path d={path} /></svg></div>)}</div>
    case 'colorform': return <div className="visual mini-flow">{piece(3, 'Join the studio', 'mini-heading')}{piece(1, 'Email address')}{piece(0, 'hello@', 'error-field')}{piece(2, 'Sign up', 'mini-submit')}</div>
    case 'alignment': return <div className="visual mini-flow aligned">{piece(1, 'Design notes', 'mini-heading')}{piece(0, 'A collection of starting points.', 'offset-piece')}{piece(2, 'Open notes', 'mini-submit')}</div>
    case 'memory': return <div className="visual mini-flow">{piece(0, 'Enter project code', 'mini-field')}{piece(1, 'Recent projects')}{piece(2, 'Search projects', 'mini-field')}{piece(3, 'Open', 'mini-submit')}</div>
    case 'uxform': return <div className="visual mini-flow">{piece(2, 'Name · Avery', 'mini-field')}{piece(0, 'avery@example.com', 'mini-field')}{piece(1, 'Password · •••••••', 'mini-field')}{piece(3, 'Sign up', 'mini-submit')}</div>
    case 'uiForm': return <div className="visual mini-flow">{piece(3, 'Profile settings', 'mini-heading')}{piece(1, 'Email · avery@example.com', 'mini-field')}<div className="mini-controls">{piece(0, '★', 'mini-field')}{piece(2, 'Save', 'mini-submit')}</div></div>
    case 'reduced': return <div className="visual mini-flow">{piece(3, 'Preview frame', 'mini-heading')}{piece(0, '↖ Full-screen zoom ↘', 'mini-field')}{piece(2, '✓')}{piece(1, 'Saved', 'mini-submit')}</div>
  }
}
