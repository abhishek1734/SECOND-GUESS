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

export function QuestionVisual({ question, select, active, reduced }: { question: Question; select?: (index: number) => void; active: boolean; reduced: boolean }) {
  const kind = question.visualComponent
  if (!kind) return null
  if (kind in stroops) {
    const [label, color, background] = stroops[kind as keyof typeof stroops]
    return <div className="visual stroop" style={{ color, background }} aria-label={`Displayed word: ${label}`}>{label}</div>
  }

  const piece = (index: number, content: ReactNode, className = '') =>
    <button className={`visual-piece ${className}`} aria-label={question.options[index]} disabled={!active} onClick={() => select?.(index)}>{content}</button>
  const comparison = (a: ReactNode, b: ReactNode) => <div className="visual comparison">
    <div><b>A</b>{a}</div><div><b>B</b>{b}</div>
  </div>
  const dots = (first: boolean) => <div className="motion-track">
    <motion.span className="motion-traveler" initial={false}
      animate={reduced ? { x: first ? '25%' : '75%' } : { x: ['0%', '100%'] }}
      transition={{ duration: reduced ? 0 : 1.25, repeat: reduced ? 0 : Infinity, repeatDelay: .3, ease: first ? 'easeIn' : 'easeOut' }}>
      <i />
    </motion.span>
  </div>
  const chart = (patterned: boolean) => <svg className="sample-chart" viewBox="0 0 150 70" role="img" aria-label={patterned ? 'One solid series and one dashed series' : 'Both series use solid lines'}>
    <path className="sample-guide" d="M6 15h138M6 34h138M6 53h138" />
    <path stroke="#9ddacb" d="m6 52 33-23 31 8 34-19 40 6" />
    <path stroke="#e8a0cb" strokeDasharray={patterned ? '6 4' : undefined} d="m6 42 33 9 31-18 34 10 40-22" />
  </svg>
  const summary = (emphasized: boolean) => <div className={`sample-copy ${emphasized ? 'sample-emphasis' : ''}`}>
    <strong>Design audit</strong><span>Project notes and feedback</span><span>Updated 14 May</span>
  </div>
  const aligned = (aligned: boolean) => <div className={`sample-align ${aligned ? '' : 'sample-offset'}`}>
    <strong>Workspace</strong><span>Manage your team</span><span className="sample-chip">Settings</span>
  </div>
  const newsletter = (selected: boolean) => <div className="sample-menu">
    <span><i className={selected ? 'selected' : ''} /> Weekly updates</span><span><i /> No updates</span>
  </div>
  const groupedMenu = (grouped: boolean) => <div className={`sample-menu ${grouped ? 'sample-grouped' : ''}`}>
    <div>{grouped && <strong>Files</strong>}<span>New</span><span>Open</span><span>Export</span></div>
    <div>{grouped && <strong>Team</strong>}<span>Invite</span><span>Roles</span><span>Activity</span></div>
  </div>
  const email = (helpful: boolean) => <div className="sample-form">
    <span>Email</span><b>sam@</b><span className="sample-error">{helpful ? 'Enter a complete address, such as sam@example.com.' : 'Invalid input.'}</span>
  </div>
  const checkout = (obvious: boolean) => <div className="sample-copy">
    <span>2 of 3</span><strong>Payment</strong><span className="sample-chip">{obvious ? '← Delivery' : 'Close'}</span>
  </div>
  const focus = (visible: boolean) => <div className="sample-focus">
    <span className="sample-chip">Cancel</span><span className={`sample-chip ${visible ? 'sample-ring' : ''}`}>Save</span>
  </div>
  const decimals = (aligned: boolean) => <div className={`sample-numbers ${aligned ? 'sample-decimals' : ''}`}>
    <span>107.50</span><span>3.75</span><span>42.80</span>
  </div>
  const sequence = (staggered: boolean) => <div className="sample-sequence" aria-label={staggered ? 'Three offset start times' : 'All three start together'}>
    {[0, 1, 2].map(index => <span key={index} style={{ paddingLeft: staggered ? `${index * 19}%` : 0 }}><i /></span>)}
  </div>
  const springCurve = (overshoot: boolean) => <svg className="sample-chart" viewBox="0 0 150 70" role="img" aria-label={overshoot ? 'Curve crosses the target, then returns' : 'Curve approaches the target from below'}>
    <path className="sample-guide" strokeDasharray="4 3" d="M6 25h138" />
    <path stroke="#f6df33" d={overshoot ? 'M6 64C29 64 27 7 54 12S79 32 91 29 115 24 144 25' : 'M6 64C37 64 38 41 61 33S102 25 144 25'} />
  </svg>

  switch (kind) {
    case 'chartPatterns': return comparison(chart(false), chart(true))
    case 'gradientBanding': return comparison(<div className="sample-gradient banded" role="img" aria-label="Stepped gradient" />, <div className="sample-gradient" role="img" aria-label="Smooth gradient" />)
    case 'scanHierarchy': return comparison(summary(false), summary(true))
    case 'alignmentGrid': return comparison(aligned(true), aligned(false))
    case 'defaultSelection': return comparison(newsletter(false), newsletter(true))
    case 'choiceGrouping': return comparison(groupedMenu(true), groupedMenu(false))
    case 'inlineRecovery': return comparison(email(false), email(true))
    case 'backStep': return comparison(checkout(true), checkout(false))
    case 'focusVisible': return comparison(focus(false), focus(true))
    case 'numericAlignment': return comparison(decimals(true), decimals(false))
    case 'stagingSequence': return comparison(sequence(false), sequence(true))
    case 'springDamping': return comparison(springCurve(true), springCurve(false))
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
