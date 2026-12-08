let context: AudioContext | undefined
type Cue = 'click' | 'tick' | 'correct' | 'wrong' | 'go' | 'record'

export function sound(cue: Cue, enabled: boolean) {
  if (!enabled) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
    const audio = context
    const now = audio.currentTime
    const notes = { click: [360], tick: [270], correct: [523, 659, 784], wrong: [98, 49], go: [440, 660], record: [523, 659, 784, 1047] }[cue]
    notes.forEach((frequency, index) => {
      const start = now + index * (cue === 'record' ? 0.09 : 0.06)
      const end = start + (cue === 'wrong' ? 0.22 : 0.13)
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = cue === 'wrong' ? 'triangle' : 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(cue === 'click' ? 0.025 : 0.052, start + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.001, end)
      oscillator.connect(gain).connect(audio.destination)
      oscillator.start(start)
      oscillator.stop(end)
    })
  } catch { /* Optional sound. */ }
}
