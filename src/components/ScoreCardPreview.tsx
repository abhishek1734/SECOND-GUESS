import { Check, Flame, Trophy } from 'lucide-react'
import type { CSSProperties } from 'react'
import { categoryById } from '../data/categories'
import { format } from '../lib/motion'
import { beatenChallenge, type Run } from '../store/game'

export function ScoreCardPreview({ run }: { run: Run }) {
  const category = categoryById(run.category)
  const score = format(run.score)
  const target = beatenChallenge(run)

  return <div className="share-preview" style={{ '--share-accent': category.accent, '--score-length': score.length } as CSSProperties}>
    <div className="share-card-header">
      <span className="share-card-brand"><img src="./favicon.svg" width={19} height={19} alt="" />SECOND GUESS</span>
      <span className="share-card-category mono">{category.name}</span>
    </div>
    <dl className="share-card-results">
      <div className="share-card-score"><dt>Final score</dt><dd>{score}</dd></div>
      <div className="share-card-stat">
        <dt><Check className="share-stat-icon" size={16} aria-hidden="true" />Correct</dt><dd>{format(run.correct)}</dd>
      </div>
      <div className="share-card-stat">
        <dt><Flame className="share-stat-icon" size={16} aria-hidden="true" />Best streak</dt><dd>{format(run.longest)}</dd>
      </div>
    </dl>
    {target !== undefined && <p className="share-card-victory">
      <Trophy size={17} aria-hidden="true" /><span>You beat your friend’s score of <strong>{format(target)}</strong>.</span>
    </p>}
  </div>
}
