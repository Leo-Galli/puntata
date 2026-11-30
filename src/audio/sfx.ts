let audioCtx: AudioContext | null = null

const getCtx = (): AudioContext => {
  if (!audioCtx) audioCtx = new AudioContext()
  return audioCtx
}

let _volume = 0.7
let _muted = false

export const setSfxVolume = (v: number) => { _volume = v }
export const setSfxMuted = (m: boolean) => { _muted = m }

const tone = (freq: number, duration: number, type: OscillatorType = 'sine', vol = 1) => {
  if (_muted) return
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  gain.gain.value = _volume * vol * 0.3
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

export const sfx = {
  select: () => tone(880, 0.1, 'sine'),
  tick: () => tone(600, 0.05, 'square', 0.5),
  last5: () => tone(1000, 0.15, 'square', 0.8),
  correct: () => {
    tone(523, 0.15, 'sine')
    setTimeout(() => tone(659, 0.15, 'sine'), 100)
    setTimeout(() => tone(784, 0.2, 'sine'), 200)
  },
  wrong: () => tone(200, 0.4, 'sawtooth', 0.6),
  final: () => {
    tone(523, 0.2, 'sine')
    setTimeout(() => tone(659, 0.2, 'sine'), 150)
    setTimeout(() => tone(784, 0.2, 'sine'), 300)
    setTimeout(() => tone(1047, 0.4, 'sine'), 450)
  },
}
