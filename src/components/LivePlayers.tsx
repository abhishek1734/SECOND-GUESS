import { format } from '../lib/motion'

export function LivePlayers({ count }: { count: number }) {
  return <p className="live-players mono">
    <i aria-hidden="true" />
    {format(count)} {count === 1 ? 'player' : 'players'} live
  </p>
}
