// Writes the showcase video's soundtrack: a beat-locked Cinematic Liquid Drum & Bass
// piece at 1200/7 ≈ 171.43 BPM (exact 42 frames / 1.400s per bar at 30 FPS) in D minor
// (Bbmaj9 → C6/9 → Dm11 → Am7) with pure silky pads, grand piano arpeggios, gliding
// sub-bass, rolling 2-step breakbeat, synced mechanical typing & pointer clicks, and
// minimal Nothing / Teenage Engineering electronic micro-bleeps.
//
//   node scripts/generate-showcase-music.mjs [seconds]

import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const RATE = 44100
// Exact frame-locked tempo: 1 bar = 1.400s = 42 frames at 30 FPS (171.4286 BPM).
const BAR = 1.4
const BEAT = BAR / 4
const SIXTEENTH = BEAT / 4
const BPM = 240 / BAR
const TOTAL_BARS = 35
const SECONDS = Number(process.argv[2] ?? Math.ceil(TOTAL_BARS * BAR))
const N = Math.ceil(SECONDS * RATE)
const OUT = path.join(process.cwd(), "public/video/planar-theme.mp3")

const left = new Float32Array(N)
const right = new Float32Array(N)
const padL = new Float32Array(N)
const padR = new Float32Array(N)
const sendL = new Float32Array(N)
const sendR = new Float32Array(N)

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

let seed = 0x4c756d
const noise = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff
  return (seed / 0x7fffffff) * 2 - 1
}

/**
 * Exact slide downbeat bars from PlanarShowcase:
 *   0: Intro (3) | 3: System (2) | 5: Roster DROP (3) | 8: Extended (3) |
 *   11: Forms (3) | 14: Shaders (3) | 17: CLI (3) | 20: Prompt (4) |
 *   24: Agent (3) | 27: Models CLIMAX (3) | 30: Copy-paste BREAKDOWN (3) | 33: Lockup (2)
 */
const SLIDE_BARS = [3, 5, 8, 11, 14, 17, 20, 24, 27, 30, 33]
const DROP_BAR = 5
const BREAKDOWN_BAR = 30

/** Cinematic Liquid DnB progression in D minor: Bbmaj9 → C6/9 → Dm11 → Am7 */
const CHORDS = [
  [46, 53, 57, 60, 62, 65], // Bbmaj9
  [48, 55, 57, 60, 62, 67], // C6/9
  [50, 57, 60, 62, 64, 69], // Dm11
  [45, 52, 55, 60, 64, 67], // Am7
]
const BASS_ROOTS = [34, 36, 38, 33] // Bb1, C2, D2, A1

/** Flowing broken-chord piano arpeggio patterns per chord (8th notes). */
const PIANO_ARPS = [
  [62, 65, 69, 72, 74, 72, 69, 65], // Bbmaj9
  [64, 67, 72, 74, 76, 74, 72, 67], // C6/9
  [65, 69, 72, 74, 77, 74, 72, 69], // Dm11
  [64, 67, 72, 76, 74, 72, 69, 67], // Am7
]

/** High Nothing-style pentatonic bleep frequencies (D minor pentatonic). */
const GLYPH_NOTES = [74, 77, 79, 81, 84, 86, 89]

function add(buffer, start, samples, gain) {
  const s = Math.floor(start * RATE)
  for (let i = 0; i < samples.length && s + i < N; i++) {
    if (s + i >= 0) buffer[s + i] += samples[i] * gain
  }
}

/** Pure silky atmospheric pad: warm detuned sines & soft triangles (zero harsh brassy saw). */
function silkyPad(freq, dur, cutoff = 1250) {
  const len = Math.floor((dur + 1.4) * RATE)
  const out = new Float32Array(len)
  const detune = [-0.006, -0.002, 0.002, 0.006]
  let lp = 0
  const a = 1 - Math.exp((-2 * Math.PI * cutoff) / RATE)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    let v = 0
    for (const d of detune) {
      const ph = 2 * Math.PI * freq * (1 + d) * t
      v += Math.sin(ph) * 0.72 + Math.sin(2 * ph) * 0.2 + Math.sin(3 * ph) * 0.08
    }
    lp += a * (v / detune.length - lp)
    const attack = Math.min(1, t / 0.38)
    const rel = t > dur ? Math.exp(-(t - dur) / 0.52) : 1
    out[i] = lp * attack * rel
  }
  return out
}

/** Warm cinematic grand piano (crisp hammer transient + rich harmonic decay). */
function grandPiano(freq, dur = 1.4) {
  const len = Math.floor((dur + 0.6) * RATE)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const attack = Math.min(1, t / 0.004)
    const bodyEnv = Math.exp(-t / 0.95)
    const rel = t > dur ? Math.exp(-(t - dur) / 0.18) : 1
    const ph = 2 * Math.PI * freq * t
    const tone =
      Math.sin(ph) * 0.64 +
      Math.sin(2 * ph) * 0.23 * Math.exp(-t / 0.45) +
      Math.sin(3 * ph) * 0.09 * Math.exp(-t / 0.2) +
      Math.sin(4 * ph) * 0.04 * Math.exp(-t / 0.08)
    out[i] = tone * attack * bodyEnv * rel
  }
  return out
}

/** Deep gliding Liquid DnB sub-bass with smooth portamento. */
function reeseSub(freqFrom, freqTo, dur) {
  const len = Math.floor((dur + 0.15) * RATE)
  const out = new Float32Array(len)
  let ph1 = 0
  let ph2 = 0
  let lp = 0
  const a = 1 - Math.exp((-2 * Math.PI * 200) / RATE)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const glide = Math.min(1, t / 0.085)
    const f = freqFrom + (freqTo - freqFrom) * glide
    ph1 += (2 * Math.PI * f) / RATE
    ph2 += (2 * Math.PI * f * 1.004) / RATE
    const sub = Math.sin(ph1)
    const warm = Math.sin(ph2) + 0.25 * Math.sin(2 * ph2)
    lp += a * (warm - lp)
    const env = Math.min(1, t / 0.015) * (t > dur ? Math.exp(-(t - dur) / 0.06) : 1)
    out[i] = (sub * 0.76 + lp * 0.24) * env
  }
  return out
}

/** Punchy Liquid DnB kick. */
function dnbKick() {
  const len = Math.floor(0.19 * RATE)
  const out = new Float32Array(len)
  let ph = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const f = 50 + 118 * Math.exp(-t / 0.015)
    ph += (2 * Math.PI * f) / RATE
    const body = Math.sin(ph) * Math.exp(-t / 0.068)
    const click = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t / 0.0025) * 0.24
    out[i] = Math.tanh((body + click) * 1.38) * Math.min(1, t / 0.001)
  }
  return out
}

/** Crisp Liquid DnB snare (tight body + silky top wire). */
function dnbSnare(ghost = false) {
  const dur = ghost ? 0.07 : 0.15
  const len = Math.floor(dur * RATE)
  const out = new Float32Array(len)
  let prev = 0
  let lp = 0
  const a = 1 - Math.exp((-2 * Math.PI * (ghost ? 3000 : 5400)) / RATE)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const n = noise()
    const hp = n - prev
    prev = n
    lp += a * (hp - lp)
    const wire = lp * Math.exp(-t / (ghost ? 0.02 : 0.048))
    const body =
      Math.sin(2 * Math.PI * (205 + 42 * Math.exp(-t / 0.012)) * t) *
      Math.exp(-t / (ghost ? 0.016 : 0.032))
    out[i] = (wire * 0.62 + body * (ghost ? 0.22 : 0.56)) * Math.min(1, t / 0.001)
  }
  return out
}

/** Rolling 16th-note shaker/ride top loop. */
function shaker(accent = false) {
  const len = Math.floor((accent ? 0.068 : 0.032) * RATE)
  const out = new Float32Array(len)
  let p1 = 0
  let p2 = 0
  const decay = accent ? 0.024 : 0.009
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const n = noise()
    const hp = n - 1.55 * p1 + 0.55 * p2
    p2 = p1
    p1 = n
    out[i] = hp * Math.exp(-t / decay) * Math.min(1, t / 0.0015)
  }
  return out
}

/** Silky cinematic reverse-swell leading right into a slide downbeat. */
function slideSwell(dur = 0.7) {
  const len = Math.floor(dur * RATE)
  const out = new Float32Array(len)
  let lp = 0
  let prev = 0
  for (let i = 0; i < len; i++) {
    const u = i / len
    const env = u < 0.82 ? (u / 0.82) ** 2.2 : Math.exp(-(u - 0.82) / 0.08)
    const cutoff = 320 + 3400 * (u < 0.82 ? u : 0.82)
    const a = 1 - Math.exp((-2 * Math.PI * cutoff) / RATE)
    const n = noise()
    const hp = n - prev * 0.85
    prev = n
    lp += a * (hp - lp)
    out[i] = lp * env
  }
  return out
}

/** Soft cinematic crash/air impact on major section downbeats. */
function softCrash(dur = 1.5) {
  const len = Math.floor(dur * RATE)
  const out = new Float32Array(len)
  let prev = 0
  let lp = 0
  const a = 1 - Math.exp((-2 * Math.PI * 5000) / RATE)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const n = noise()
    const hp = n - prev * 0.9
    prev = n
    lp += a * (hp - lp)
    out[i] = lp * Math.min(1, t / 0.008) * Math.exp(-t / 0.44)
  }
  return out
}

/** Mechanical keyboard key-tap (tactile woody thock + crisp top tick). */
function keyTap(variant = 0) {
  const len = Math.floor(0.024 * RATE)
  const out = new Float32Array(len)
  let prev = 0
  const thockHz = 320 + (variant % 5) * 35
  const tickHz = 2800 + (variant % 4) * 280
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const n = noise()
    const hp = n - prev
    prev = n
    const thock = Math.sin(2 * Math.PI * thockHz * t) * Math.exp(-t / 0.0045) * 0.55
    const tick = Math.sin(2 * Math.PI * tickHz * t) * Math.exp(-t / 0.0018) * 0.3
    const air = hp * Math.exp(-t / 0.0022) * 0.4
    out[i] = (thock + tick + air) * Math.min(1, t / 0.0004)
  }
  return out
}

/** Precision tactile mouse / UI button click (two-part switch click). */
function mouseClick() {
  const len = Math.floor(0.028 * RATE)
  const out = new Float32Array(len)
  let prev = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const n = noise()
    const hp = n - prev
    prev = n
    const down =
      (Math.sin(2 * Math.PI * 3400 * t) * 0.6 + hp * 0.4) * Math.exp(-t / 0.0022)
    const up =
      t > 0.009
        ? (Math.sin(2 * Math.PI * 4200 * (t - 0.009)) * 0.5 + hp * 0.35) *
          Math.exp(-(t - 0.009) / 0.0018)
        : 0
    out[i] = (down + up * 0.65) * Math.min(1, t / 0.0003)
  }
  return out
}

/**
 * Nothing / Teenage Engineering Glyph micro-bleep: ultra-clean pure sine
 * two-step electronic chirp (crisp, minimal, zero harshness).
 */
function nothingChirp(f1, f2, dur = 0.062) {
  const len = Math.floor(dur * RATE)
  const out = new Float32Array(len)
  const split = Math.floor(len * 0.45)
  let ph = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const f = i < split ? f1 : f2
    ph += (2 * Math.PI * f) / RATE
    const env =
      Math.min(1, t / 0.0025) *
      Math.min(1, (dur - t) / 0.012) *
      (i < split ? 1 : 0.85)
    out[i] = Math.sin(ph) * env
  }
  return out
}

/** Minimal Nothing-style dot-matrix micro-blip (single crystalline 24ms pulse). */
function nothingBlip(freq) {
  const dur = 0.032
  const len = Math.floor(dur * RATE)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.0015) * Math.exp(-t / 0.008)
    out[i] = (Math.sin(2 * Math.PI * freq * t) + 0.15 * Math.sin(4 * Math.PI * freq * t)) * env
  }
  return out
}

// 1. Synced slide transitions: silky air swell + Nothing Glyph micro-chirp on every slide cut.
SLIDE_BARS.forEach((barNum, idx) => {
  const cutTime = barNum * BAR
  const isMajor =
    barNum === DROP_BAR ||
    barNum === 14 ||
    barNum === 20 ||
    barNum === 27 ||
    barNum === BREAKDOWN_BAR

  const swellDur = isMajor ? BAR * 0.72 : BAR * 0.46
  const swell = slideSwell(swellDur)
  add(sendL, cutTime - swellDur * 0.82, swell, isMajor ? 0.13 : 0.08)
  add(sendR, cutTime - swellDur * 0.82, swell, isMajor ? 0.13 : 0.08)

  if (isMajor) {
    const cr = softCrash(1.4)
    add(sendL, cutTime, cr, 0.1)
    add(sendR, cutTime, cr, 0.1)
  }

  // Nothing-style minimal electronic chirp on transitions.
  const n1 = GLYPH_NOTES[idx % GLYPH_NOTES.length]
  const n2 = GLYPH_NOTES[(idx + 2) % GLYPH_NOTES.length]
  const chirp = nothingChirp(hz(n1), hz(n2), 0.058)
  const pan = idx % 2 === 0 ? -0.35 : 0.35
  add(left, cutTime, chirp, 0.075 * (1 - pan))
  add(right, cutTime, chirp, 0.075 * (1 + pan))
  add(sendL, cutTime, chirp, 0.055 * (1 + pan))
  add(sendR, cutTime, chirp, 0.055 * (1 - pan))
})

// 2. Synced mechanical typing foley during the 3 typing scenes!
function scheduleTyping(startSec, durationSec, count, gain = 0.11) {
  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1)
    // Slight organic timing jitter using deterministic noise.
    const jitter = noise() * 0.012
    const t = startSec + u * durationSec + jitter
    const tap = keyTap(i)
    const pan = ((i % 5) - 2) * 0.12
    add(left, t, tap, gain * (1 - pan))
    add(right, t, tap, gain * (1 + pan))
  }
}

// SaasForms (bar 11): CreditCardInput typing digits
scheduleTyping(11 * BAR + 0.35, 2.35, 22, 0.12)
// CliFramework (bar 17): Terminal typing `npx planarui add...`
scheduleTyping(17 * BAR + 0.95, 1.15, 18, 0.13)
// PromptSend (bar 20): PromptInput typing brief
scheduleTyping(20 * BAR + 0.95, 2.95, 28, 0.12)

// 3. Synced tactile mouse clicks on pointer press moments!
const POINTER_CLICKS = [
  5 * BAR + 1.69, // RosterGrant "Install all" click
  11 * BAR + 2.53, // SaasForms ApiKeyField reveal click
  14 * BAR + 1.47, // ShaderStudio tab 2 click
  14 * BAR + 2.93, // ShaderStudio tab 3 click
  17 * BAR + 0.8, // CliFramework React → Vue click
  20 * BAR + 4.66, // PromptSend submit click
]
for (const clickTime of POINTER_CLICKS) {
  const mc = mouseClick()
  add(left, clickTime, mc, 0.22)
  add(right, clickTime, mc, 0.22)
  // Tiny confirmation Glyph blip right after each UI click.
  const confirm = nothingBlip(hz(86))
  add(left, clickTime + 0.025, confirm, 0.05)
  add(right, clickTime + 0.025, confirm, 0.05)
  add(sendL, clickTime + 0.025, confirm, 0.04)
  add(sendR, clickTime + 0.025, confirm, 0.04)
}

// 4. Pre-drop rolling snare build on bar 4 leading directly into Bar 5 drop!
for (let step = 0; step < 16; step++) {
  const ramp = (step + 1) / 16
  if (step >= 8 || step % 2 === 0) {
    const s = dnbSnare(step < 12)
    add(left, (DROP_BAR - 1) * BAR + step * SIXTEENTH, s, 0.06 + 0.2 * ramp * ramp)
    add(right, (DROP_BAR - 1) * BAR + step * SIXTEENTH, s, 0.06 + 0.2 * ramp * ramp)
  }
}

for (let bar = 0; bar < TOTAL_BARS; bar++) {
  const t0 = bar * BAR
  const chordIdx = Math.floor(bar / 2) % CHORDS.length
  const prevChordIdx = Math.floor(Math.max(0, bar - 1) / 2) % CHORDS.length
  const chord = CHORDS[chordIdx]
  const inDrop = bar >= DROP_BAR && bar < BREAKDOWN_BAR
  const inPeak = (bar >= 8 && bar < 14) || (bar >= 24 && bar < 30)

  // Silky pure atmospheric pad on every 2-bar chord change (no brassy sawtooth!).
  if (bar % 2 === 0 || bar === 33) {
    const cutoff = inPeak ? 1550 : inDrop ? 1300 : 1050
    chord.forEach((note, v) => {
      const voice = silkyPad(hz(note), BAR * 2, cutoff)
      const pan = (v / (chord.length - 1)) * 0.85 - 0.425
      const g = inPeak ? 0.048 : 0.04
      add(padL, t0, voice, g * (1 - pan))
      add(padR, t0, voice, g * (1 + pan))
      add(sendL, t0, voice, g * 0.65)
      add(sendR, t0, voice, g * 0.65)
    })
  }

  // Expressive grand piano chords + flowing 8th-note arpeggios.
  if (bar < 34) {
    if (bar % 2 === 0 || bar === 33) {
      chord.slice(1).forEach((note, v) => {
        const p = grandPiano(hz(note), BAR * 1.65)
        const strum = v * 0.018
        const pan = (v / 4) * 0.5 - 0.25
        const g = 0.058
        add(left, t0 + strum, p, g * (1 - pan))
        add(right, t0 + strum, p, g * (1 + pan))
        add(sendL, t0 + strum, p, g * 0.85)
        add(sendR, t0 + strum, p, g * 0.85)
      })
    }

    if (bar < 33) {
      const arp = PIANO_ARPS[chordIdx]
      const arpGain = inPeak ? 0.058 : inDrop ? 0.05 : 0.044
      arp.forEach((midi, step) => {
        const t = t0 + step * (BEAT / 2)
        const note = grandPiano(hz(midi), 0.78)
        const pan = step % 2 === 0 ? -0.35 : 0.35
        const accent = step === 0 || step === 4 ? 1.16 : 0.9
        add(left, t, note, arpGain * accent * (1 - pan))
        add(right, t, note, arpGain * accent * (1 + pan))
        add(sendL, t, note, arpGain * 0.85 * (1 + pan))
        add(sendR, t, note, arpGain * 0.85 * (1 - pan))
      })
    }
  }

  // Sparse Nothing-style electronic dot-matrix micro-blips woven into the rhythm.
  if (bar < 32) {
    const blipSteps = bar % 2 === 0 ? [3, 11] : [6, 14]
    blipSteps.forEach((step, bIdx) => {
      const midi = GLYPH_NOTES[(bar * 2 + bIdx * 3) % GLYPH_NOTES.length]
      const b = nothingBlip(hz(midi))
      const pan = bIdx % 2 === 0 ? -0.45 : 0.45
      add(left, t0 + step * SIXTEENTH, b, 0.036 * (1 - pan))
      add(right, t0 + step * SIXTEENTH, b, 0.036 * (1 + pan))
      add(sendL, t0 + step * SIXTEENTH, b, 0.03 * (1 + pan))
      add(sendR, t0 + step * SIXTEENTH, b, 0.03 * (1 - pan))
    })
  }

  // Deep gliding sub-bass.
  if (bar >= DROP_BAR - 2 && bar < 33) {
    const root = BASS_ROOTS[chordIdx]
    const prevRoot = BASS_ROOTS[prevChordIdx]
    const bass = reeseSub(hz(bar % 2 === 0 ? prevRoot : root), hz(root), BAR * 0.94)
    const g = inDrop ? 0.31 : 0.16
    add(left, t0, bass, g)
    add(right, t0, bass, g)
  }

  // Intro airy shaker before the drop.
  if (bar >= 1 && bar < DROP_BAR) {
    for (let step = 0; step < 16; step += 2) {
      const h = shaker(step % 4 === 2)
      const vel = step % 4 === 2 ? 0.028 : 0.014
      add(left, t0 + step * SIXTEENTH, h, vel * 0.9)
      add(right, t0 + step * SIXTEENTH, h, vel * 1.1)
    }
  }

  // Full 171.43 BPM Liquid DnB rolling 2-step breakbeat.
  if (inDrop) {
    for (const step of [0, 10]) {
      const k = dnbKick()
      add(left, t0 + step * SIXTEENTH, k, 0.42)
      add(right, t0 + step * SIXTEENTH, k, 0.42)
    }
    for (const step of [4, 12]) {
      const s = dnbSnare(false)
      add(left, t0 + step * SIXTEENTH, s, 0.27)
      add(right, t0 + step * SIXTEENTH, s, 0.27)
      add(sendL, t0 + step * SIXTEENTH, s, 0.075)
      add(sendR, t0 + step * SIXTEENTH, s, 0.075)
    }
    for (const step of [7, 9, 15]) {
      const g = dnbSnare(true)
      add(left, t0 + step * SIXTEENTH, g, 0.088)
      add(right, t0 + step * SIXTEENTH, g, 0.088)
    }
    for (let step = 0; step < 16; step++) {
      const accent = step % 4 === 2
      const h = shaker(accent)
      const vel = accent ? 0.044 : step % 2 === 0 ? 0.02 : 0.028
      add(left, t0 + step * SIXTEENTH, h, vel * 0.85)
      add(right, t0 + step * SIXTEENTH, h, vel * 1.15)
    }
  }
}

// Gentle sidechain pump on the silky pad bus during the drop.
const dropStart = Math.floor(DROP_BAR * BAR * RATE)
const dropEnd = Math.floor(BREAKDOWN_BAR * BAR * RATE)
for (let i = 0; i < N; i++) {
  let duck = 1
  if (i >= dropStart && i < dropEnd) {
    const barPhase = (i / RATE) % BAR
    const k1 = barPhase
    const k2 = barPhase >= 10 * SIXTEENTH ? barPhase - 10 * SIXTEENTH : 99
    duck = 1 - 0.46 * Math.exp(-Math.min(k1, k2) / 0.08)
  }
  left[i] += padL[i] * duck
  right[i] += padR[i] * duck
}

// Dotted-eighth stereo ping-pong delay + lush cinematic reverb.
function delay(inL, inR) {
  const d = Math.floor(BEAT * 0.75 * RATE)
  const outL = new Float32Array(N)
  const outR = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    outL[i] = inL[i] + (i >= d ? outR[i - d] * 0.34 : 0)
    outR[i] = inR[i] + (i >= d ? outL[i - d] * 0.34 : 0)
  }
  return [outL, outR]
}

function reverb(input, spread) {
  const combs = [1557, 1617, 1491, 1422].map((n) => n + spread)
  const out = new Float32Array(N)
  for (const len of combs) {
    const buf = new Float32Array(len)
    let idx = 0
    let lp = 0
    for (let i = 0; i < N; i++) {
      const y = buf[idx]
      lp = y * 0.68 + lp * 0.32
      buf[idx] = input[i] + lp * 0.84
      out[i] += y / combs.length
      idx = (idx + 1) % len
    }
  }
  for (const len of [225 + spread, 556 + spread]) {
    const buf = new Float32Array(len)
    let idx = 0
    for (let i = 0; i < N; i++) {
      const b = buf[idx]
      const y = -out[i] + b
      buf[idx] = out[i] + b * 0.5
      out[i] = y
      idx = (idx + 1) % len
    }
  }
  return out
}

const [dl, dr] = delay(sendL, sendR)
const wetL = reverb(dl, 0)
const wetR = reverb(dr, 23)

const mix = new Float32Array(N * 2)
let peak = 0
for (let i = 0; i < N; i++) {
  const t = i / RATE
  const fade = Math.min(1, t / 0.45) * Math.min(1, (SECONDS - t) / 2.8)
  const l = Math.tanh((left[i] + wetL[i] * 0.78) * 1.3) * fade
  const r = Math.tanh((right[i] + wetR[i] * 0.78) * 1.3) * fade
  mix[2 * i] = l
  mix[2 * i + 1] = r
  peak = Math.max(peak, Math.abs(l), Math.abs(r))
}
const gain = peak > 0 ? 0.91 / peak : 1

const wav = Buffer.alloc(44 + N * 4)
wav.write("RIFF", 0)
wav.writeUInt32LE(36 + N * 4, 4)
wav.write("WAVEfmt ", 8)
wav.writeUInt32LE(16, 16)
wav.writeUInt16LE(1, 20)
wav.writeUInt16LE(2, 22)
wav.writeUInt32LE(RATE, 24)
wav.writeUInt32LE(RATE * 4, 28)
wav.writeUInt16LE(4, 32)
wav.writeUInt16LE(16, 34)
wav.write("data", 36)
wav.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N * 2; i++) {
  wav.writeInt16LE(
    Math.max(-32768, Math.min(32767, Math.round(mix[i] * gain * 32767))),
    44 + i * 2
  )
}

const dir = mkdtempSync(path.join(tmpdir(), "planar-theme-"))
const wavPath = path.join(dir, "planar-theme.wav")
writeFileSync(wavPath, wav)
mkdirSync(path.dirname(OUT), { recursive: true })

const TARGET = { I: -16, TP: -1.5, LRA: 11 }
const ffmpeg = (args) =>
  spawnSync("npx", ["remotion", "ffmpeg", "-hide_banner", "-nostats", ...args], {
    encoding: "utf8",
  })
const loudnorm = `loudnorm=I=${TARGET.I}:TP=${TARGET.TP}:LRA=${TARGET.LRA}`
const pass1 = ffmpeg(["-i", wavPath, "-af", `${loudnorm}:print_format=json`, "-f", "null", "-"])
const measured = JSON.parse(
  pass1.stderr.slice(pass1.stderr.lastIndexOf("{"), pass1.stderr.lastIndexOf("}") + 1)
)
const pass2 = ffmpeg([
  "-y",
  "-loglevel",
  "error",
  "-i",
  wavPath,
  "-af",
  `${loudnorm}:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true`,
  "-ar",
  String(RATE),
  "-codec:a",
  "libmp3lame",
  "-b:a",
  "192k",
  OUT,
])
if (pass2.status !== 0) throw new Error(pass2.stderr)
rmSync(dir, { recursive: true, force: true })
console.log(
  `Wrote ${path.relative(process.cwd(), OUT)} (${SECONDS}s, ${BPM.toFixed(2)} BPM, ${TOTAL_BARS} bars, ${TARGET.I} LUFS)`
)
