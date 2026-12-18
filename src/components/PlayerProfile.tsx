import { PlayerAccount } from './PlayerAccount'
import { useState } from 'react'
import { designations, displayNameLimit, readPlayerProfile, type PlayerProfile as Profile } from '../data/playerProfile'
import { Dialog } from './Dialog'

export function PlayerProfile({ profile, starting, save, close }: {
  profile: Profile | null
  starting: boolean
  save: (profile: Profile) => void
  close: () => void
}) {
  const [name, setName] = useState(profile?.name ?? '')
  const [designation, setDesignation] = useState(profile?.designation ?? '')
  const [error, setError] = useState('')

  return <Dialog title={starting ? 'Enter your name' : 'Player profile'}
    description="Use a name or nickname so friends can recognize your score on the global leaderboard. Your designation is optional and appears there too." close={close}>
    <form className="player-profile-form" onSubmit={event => {
      event.preventDefault()
      const next = readPlayerProfile({ name, designation })
      if (next) save(next)
      else setError('Enter a display name between 1 and 32 characters.')
    }}>
      <label>Display name
        <input autoFocus type="text" autoComplete="nickname" maxLength={displayNameLimit} required
          value={name} onChange={event => { setName(event.target.value); setError('') }} />
      </label>
      <label><span>Designation <small>(optional)</small></span>
        <select value={designation} onChange={event => setDesignation(event.target.value)}>
          <option value="">No designation</option>
          {designations.map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
      {error && <p className="player-profile-error" role="alert">{error}</p>}
      <button className="primary-button full" type="submit" disabled={!name.trim()}>{starting ? 'Continue' : 'Save profile'}</button>
    </form>
    <PlayerAccount />
  </Dialog>
}
