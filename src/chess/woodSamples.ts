export type ChessSoundKind = 'move' | 'capture' | 'check' | 'gameover';

export interface WoodTapParams {
  durationSec: number;
  baseHz: number;
  midHz: number;
  clickHz: number;
  baseTauSec: number;
  midTauSec: number;
  clickTauSec: number;
  baseWeight: number;
  midWeight: number;
  clickWeight: number;
  transientGain: number;
  transientTauSec: number;
  attackSec: number;
  peak: number;
  seed?: number;
}

/**
 * Deterministic PRNG for repeatable, dry wooden contact micro-texture.
 */
function nextPseudoRandom(state: { seed: number }): number {
  state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
  return (state.seed / 0xffffffff) * 2 - 1;
}

/**
 * Synthesizes a single damped wooden impulse with fixed modal frequencies
 * (no oscillator pitch sweeps and no sustained noise tails).
 */
export function synthesizeWoodTap(
  sampleRate: number,
  params: WoodTapParams,
): Float32Array {
  const safeRate = Math.max(8000, Math.round(sampleRate));
  const length = Math.max(16, Math.round(safeRate * params.durationSec));
  const out = new Float32Array(length);
  const prng = { seed: params.seed ?? 0x5f3759df };
  const fadeOutSamples = Math.max(8, Math.round(safeRate * 0.003));
  const attackSamples = Math.max(4, Math.round(safeRate * params.attackSec));

  // Simple 1-pole low-pass on the tiny initial contact transient (~850 Hz warmth)
  let lp = 0;
  const alpha = Math.min(0.45, (2 * Math.PI * 900) / safeRate);

  let maxAbs = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / safeRate;

    // Smooth short attack + smooth tail taper to guarantee zero DC click
    const attackEnv =
      i < attackSamples ? 0.5 - 0.5 * Math.cos((Math.PI * i) / attackSamples) : 1;
    const tailRemaining = length - 1 - i;
    const tailEnv =
      tailRemaining < fadeOutSamples
        ? 0.5 - 0.5 * Math.cos((Math.PI * tailRemaining) / fadeOutSamples)
        : 1;

    // Fixed-frequency damped wooden resonances (rigid hardwood, zero pitch glide)
    const base =
      params.baseWeight *
      Math.sin(2 * Math.PI * params.baseHz * t) *
      Math.exp(-t / params.baseTauSec);
    const mid =
      params.midWeight *
      Math.sin(2 * Math.PI * params.midHz * t) *
      Math.exp(-t / params.midTauSec);
    const click =
      params.clickWeight *
      Math.sin(2 * Math.PI * params.clickHz * t) *
      Math.exp(-t / params.clickTauSec);

    // Ultra-brief damped wood grain contact transient (decays in ~1.2ms)
    const rawNoise = nextPseudoRandom(prng);
    lp = lp + alpha * (rawNoise - lp);
    const transient = params.transientGain * lp * Math.exp(-t / params.transientTauSec);

    const sample = (base + mid + click + transient) * attackEnv * tailEnv;
    out[i] = sample;
    const abs = Math.abs(sample);
    if (abs > maxAbs) maxAbs = abs;
  }

  if (maxAbs > 0) {
    const scale = params.peak / maxAbs;
    for (let i = 0; i < length; i += 1) {
      out[i] *= scale;
    }
  }

  return out;
}

function mixInto(
  target: Float32Array,
  source: Float32Array,
  offsetSamples: number,
  gain = 1,
) {
  for (let i = 0; i < source.length; i += 1) {
    const idx = offsetSamples + i;
    if (idx >= 0 && idx < target.length) {
      target[idx] += source[i] * gain;
    }
  }
}

/**
 * Builds an acoustic, minimal wooden chess sound buffer at the requested sample rate.
 */
export function buildChessSoundSamples(
  kind: ChessSoundKind,
  sampleRate: number,
): Float32Array {
  const safeRate = Math.max(8000, Math.round(sampleRate));

  if (kind === 'move') {
    return synthesizeWoodTap(safeRate, {
      durationSec: 0.024,
      baseHz: 146,
      midHz: 305,
      clickHz: 610,
      baseTauSec: 0.0052,
      midTauSec: 0.0024,
      clickTauSec: 0.001,
      baseWeight: 1.0,
      midWeight: 0.42,
      clickWeight: 0.16,
      transientGain: 0.24,
      transientTauSec: 0.0012,
      attackSec: 0.0008,
      peak: 0.13,
      seed: 101,
    });
  }

  if (kind === 'capture') {
    const totalLen = Math.round(safeRate * 0.036);
    const out = new Float32Array(totalLen);
    // Tiny soft pre-tap (lifting/contacting captured piece)
    const preTap = synthesizeWoodTap(safeRate, {
      durationSec: 0.011,
      baseHz: 210,
      midHz: 450,
      clickHz: 820,
      baseTauSec: 0.0024,
      midTauSec: 0.0014,
      clickTauSec: 0.0008,
      baseWeight: 0.7,
      midWeight: 0.45,
      clickWeight: 0.25,
      transientGain: 0.28,
      transientTauSec: 0.0009,
      attackSec: 0.0005,
      peak: 0.055,
      seed: 202,
    });
    // Crisp, dry wooden placement knock 13ms later
    const mainTap = synthesizeWoodTap(safeRate, {
      durationSec: 0.023,
      baseHz: 164,
      midHz: 355,
      clickHz: 720,
      baseTauSec: 0.005,
      midTauSec: 0.0024,
      clickTauSec: 0.0011,
      baseWeight: 1.0,
      midWeight: 0.52,
      clickWeight: 0.22,
      transientGain: 0.3,
      transientTauSec: 0.0011,
      attackSec: 0.0006,
      peak: 0.16,
      seed: 203,
    });
    mixInto(out, preTap, 0);
    mixInto(out, mainTap, Math.round(safeRate * 0.013));
    return out;
  }

  if (kind === 'check') {
    const totalLen = Math.round(safeRate * 0.076);
    const out = new Float32Array(totalLen);
    // Primary dry wood placement tap
    const primary = synthesizeWoodTap(safeRate, {
      durationSec: 0.022,
      baseHz: 158,
      midHz: 335,
      clickHz: 670,
      baseTauSec: 0.0048,
      midTauSec: 0.0022,
      clickTauSec: 0.001,
      baseWeight: 1.0,
      midWeight: 0.48,
      clickWeight: 0.2,
      transientGain: 0.24,
      transientTauSec: 0.0011,
      attackSec: 0.0007,
      peak: 0.135,
      seed: 301,
    });
    // Minimal dry wood double-tap accent 52ms later (replaces electronic beep)
    const accent = synthesizeWoodTap(safeRate, {
      durationSec: 0.016,
      baseHz: 235,
      midHz: 495,
      clickHz: 890,
      baseTauSec: 0.0032,
      midTauSec: 0.0016,
      clickTauSec: 0.0008,
      baseWeight: 0.9,
      midWeight: 0.45,
      clickWeight: 0.18,
      transientGain: 0.18,
      transientTauSec: 0.0009,
      attackSec: 0.0006,
      peak: 0.085,
      seed: 302,
    });
    mixInto(out, primary, 0);
    mixInto(out, accent, Math.round(safeRate * 0.052));
    return out;
  }

  // 'gameover': quiet, warm muted wooden rest thud (no musical chime)
  return synthesizeWoodTap(safeRate, {
    durationSec: 0.044,
    baseHz: 118,
    midHz: 225,
    clickHz: 430,
    baseTauSec: 0.011,
    midTauSec: 0.0045,
    clickTauSec: 0.0016,
    baseWeight: 1.0,
    midWeight: 0.35,
    clickWeight: 0.1,
    transientGain: 0.14,
    transientTauSec: 0.0015,
    attackSec: 0.0015,
    peak: 0.11,
    seed: 401,
  });
}
