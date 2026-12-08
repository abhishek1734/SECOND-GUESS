import { useEffect } from 'react'
import { useGame } from '../store/game'
import { setEffectsEnabled } from '../lib/audio'

const soundtrack = new URL('../assets/soundtrack.mp3', import.meta.url).href

export function useBackgroundMusic() {
  useEffect(() => {
    let audio: HTMLAudioElement | undefined

    function play() {
      if (!useGame.getState().music || document.hidden) return
      if (!audio) {
        audio = new Audio(soundtrack)
        audio.loop = true
        audio.volume = .55
      }
      // An autoplay rejection leaves playback available on the next user gesture.
      if (audio.paused) void audio.play().catch(() => {})
    }

    function updateVisibility() {
      if (document.hidden) audio?.pause()
      else if (audio) play()
    }

    const unsubscribe = useGame.subscribe((current, previous) => {
      if (current.sound !== previous.sound) setEffectsEnabled(current.sound)
      if (current.music !== previous.music) {
        if (current.music) play()
        else audio?.pause()
      }
    })

    window.addEventListener('click', play)
    window.addEventListener('keydown', play)
    document.addEventListener('visibilitychange', updateVisibility)
    play()
    return () => {
      window.removeEventListener('click', play)
      window.removeEventListener('keydown', play)
      document.removeEventListener('visibilitychange', updateVisibility)
      unsubscribe()
      audio?.pause()
    }
  }, [])
}
