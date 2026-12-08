import { Volume2, VolumeX } from 'lucide-react'
import { useGame } from '../store/game'

export function SoundToggle() {
  const muted = useGame(state => !state.sound && !state.music)
  const toggleAudio = useGame(state => state.toggleAudio)

  return <button type="button" className="icon-button sound-toggle" onClick={toggleAudio}
    aria-label="Mute all audio" aria-pressed={muted} title={muted ? 'Unmute music and sound effects' : 'Mute music and sound effects'}>
    {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
  </button>
}
