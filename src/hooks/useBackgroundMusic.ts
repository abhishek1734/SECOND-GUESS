import { useEffect } from 'react'
import { useGame } from '../store/game'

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
      // Try again on the next click if the browser still requires user activation.
      if (audio.paused) void audio.play().catch(() => {})
    }

    function updateVisibility() {
      if (document.hidden) audio?.pause()
      else if (audio) play()
    }

    const unsubscribe = useGame.subscribe((current, previous) => {
      if (previous.music && !current.music) audio?.pause()
    })

    window.addEventListener('click', play)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      window.removeEventListener('click', play)
      document.removeEventListener('visibilitychange', updateVisibility)
      unsubscribe()
      audio?.pause()
    }
  }, [])
}
