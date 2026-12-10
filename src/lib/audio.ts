let context: AudioContext | undefined
let output: GainNode | undefined
type Cue = 'click' | 'tick' | 'correct' | 'wrong' | 'go' | 'record' | 'challenge' | 'shortfall'

export function setEffectsEnabled(enabled: boolean) {
  if (output) output.gain.value = enabled ? 1 : 0
}

export function sound(cue: Cue, enabled: boolean) {
  if (!enabled) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
    const audio = context
    if (!output) {
      output = audio.createGain()
      output.connect(audio.destination)
    }
    const destination = output
    const now = audio.currentTime
    const notes = { click: [360], tick: [270], correct: [523, 659, 784], wrong: [98, 49], go: [440, 660],
      record: [523, 659, 784, 1047], challenge: [392, 523, 587, 784, 659, 1047], shortfall: [440, 349, 262] }[cue]
    const resultCue = cue === 'challenge' || cue === 'shortfall'
    notes.forEach((frequency, index) => {
      const start = now + index * (resultCue ? 0.11 : cue === 'record' ? 0.09 : 0.06)
      const end = start + (resultCue && index === notes.length - 1 ? 0.3 : cue === 'wrong' ? 0.22 : 0.13)
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = cue === 'wrong' || cue === 'challenge' ? 'triangle' : 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.exponentialRampToValueAtTime(cue === 'click' ? 0.025 : 0.052, start + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.001, end)
      oscillator.connect(gain).connect(destination)
      oscillator.start(start)
      oscillator.stop(end)
    })
  } catch { /* Optional sound. */ }
}
