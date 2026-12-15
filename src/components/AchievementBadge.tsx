import type { Badge } from '../store/game'
import firstBlood from '../assets/badges/first-blood.png'
import tenStreak from '../assets/badges/ten-streak.png'
import unshakeable from '../assets/badges/unshakeable.png'
import speedDemon from '../assets/badges/speed-demon.png'
import chaosSurvivor from '../assets/badges/chaos-survivor.png'

const badgeArt: Record<Badge, string> = {
  'First Blood': firstBlood,
  '10 Streak': tenStreak,
  'Unshakeable': unshakeable,
  'Speed Demon': speedDemon,
  'Chaos Survivor': chaosSurvivor,
}

export function AchievementBadge({ badge, locked = false }: { badge: Badge; locked?: boolean }) {
  return <li className={locked ? 'achievement-badge is-locked' : 'achievement-badge'}>
    <img src={badgeArt[badge]} alt="" width={62} height={62} />
    <span>{badge}<span className="sr-only">{locked ? ' locked' : ' earned'}</span></span>
  </li>
}
