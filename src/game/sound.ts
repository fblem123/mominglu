/** Short original foley cues and filtered shore ambience, started only from a user gesture. */
type Cue = 'paper' | 'select' | 'jade' | 'heart' | 'bell' | 'step' | 'ink' | 'talk'
let audio: AudioContext | undefined
let output: GainNode
let noise: AudioBuffer
let gain = 0.55

export function volume(level: number) {
  gain = level
  if (audio) output.gain.setTargetAtTime(gain, audio.currentTime, 0.05)
}

export function unlockSound() {
  if (!window.AudioContext || gain === 0) return
  if (audio) {
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    return
  }
  try {
    const ctx = new AudioContext()
    output = ctx.createGain()
    output.gain.value = gain
    output.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    const wave = noise.getChannelData(0)
    for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
    const breeze = ctx.createBufferSource()
    const air = ctx.createBiquadFilter()
    const swell = ctx.createOscillator()
    const depth = ctx.createGain()
    const ambient = ctx.createGain()
    breeze.buffer = noise
    breeze.loop = true
    air.type = 'lowpass'
    air.frequency.value = 400
    ambient.gain.value = 0.075
    swell.frequency.value = 0.09
    depth.gain.value = 125
    swell.connect(depth).connect(air.frequency)
    breeze.connect(air).connect(ambient).connect(output)
    breeze.start()
    swell.start()
    audio = ctx
    document.addEventListener('visibilitychange', () => {
      if (!audio) return
      if (document.hidden) void audio.suspend().catch(() => {})
      else if (gain > 0) void audio.resume().catch(() => {})
    })
  } catch {
    // Sound is optional in silent WebViews.
  }
}

function play(hz: number, level: number, duration: number, delay = 0, rustle = false, slide = 1) {
  if (!audio || gain === 0) return
  const ctx = audio
  const start = ctx.currentTime + delay
  const env = ctx.createGain()
  env.gain.setValueAtTime(0, start)
  env.gain.linearRampToValueAtTime(level, start + 0.015)
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  env.connect(output)
  if (rustle) {
    const src = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.frequency.exponentialRampToValueAtTime(hz * slide, start + duration)
    src.buffer = noise
    src.connect(filter).connect(env)
    src.start(start, Math.random() * 2)
    src.stop(start + duration)
  } else {
    const osc = ctx.createOscillator()
    osc.frequency.value = hz
    osc.frequency.exponentialRampToValueAtTime(hz * slide, start + duration)
    osc.connect(env)
    osc.start(start)
    osc.stop(start + duration)
  }
}

export function sound(which: Cue) {
  switch (which) {
    case 'select': play(890, 0.05, 0.15); play(1820, 0.018, 0.1); break
    case 'jade': play(1250, 0.085, 0.85); play(2608, 0.031, 0.48); break
    case 'paper': play(2400, 0.14, 0.36, 0, true, 0.4); play(3400, 0.06, 0.22, 0.09, true); break
    case 'heart': play(82, 0.28, 0.52, 0, false, 0.4); play(74, 0.17, 0.48, 0.29, false, 0.62); play(776, 0.05, 1.35); break
    case 'bell': [136, 272, 406, 610, 820].forEach((n, i) => play(n, 0.21 / (i + 1), 3.6 - i * 0.45)); break
    case 'step': play(210, 0.12, 0.24, 0, true); play(140, 0.037, 0.12, 0, false, 0.75); break
    case 'ink': play(3100, 0.13, 0.53, 0, true, 0.23); play(1600, 0.12, 0.34, 0.26, true, 1.6); break
    case 'talk': play(420, 0.05, 0.2, 0, false, 0.98); break
  }
}
