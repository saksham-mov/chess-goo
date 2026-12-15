import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChessSoundSamples, type ChessSoundKind } from './woodSamples';

const KINDS: ChessSoundKind[] = ['move', 'capture', 'check', 'gameover'];

test('synthesized chess sound buffers are short, bounded, and click-free at boundaries', () => {
  const sampleRate = 48000;

  for (const kind of KINDS) {
    const samples = buildChessSoundSamples(kind, sampleRate);
    const durationMs = (samples.length / sampleRate) * 1000;

    // Minimal dry chess taps stay under 85ms total
    assert.ok(durationMs >= 15 && durationMs <= 85, `${kind} duration ${durationMs}ms out of bounds`);

    // Zero DC pop at start and end
    assert.ok(Math.abs(samples[0]) < 1e-6, `${kind} should start at 0`);
    assert.ok(Math.abs(samples[samples.length - 1]) < 1e-4, `${kind} should taper to 0`);

    // Moderate peak level (< 0.2) with no NaN/Inf
    let maxAbs = 0;
    for (let i = 0; i < samples.length; i += 1) {
      assert.ok(Number.isFinite(samples[i]), `${kind}[${i}] must be finite`);
      const abs = Math.abs(samples[i]);
      if (abs > maxAbs) maxAbs = abs;
    }
    assert.ok(maxAbs > 0.05 && maxAbs <= 0.18, `${kind} peak ${maxAbs} outside minimal wood range`);
  }
});

test('capture sound has a softer pre-tap followed by a firmer placement knock', () => {
  const sampleRate = 48000;
  const capture = buildChessSoundSamples('capture', sampleRate);
  const splitIdx = Math.round(sampleRate * 0.012);

  let prePeak = 0;
  for (let i = 0; i < splitIdx; i += 1) {
    prePeak = Math.max(prePeak, Math.abs(capture[i]));
  }
  let mainPeak = 0;
  for (let i = splitIdx; i < capture.length; i += 1) {
    mainPeak = Math.max(mainPeak, Math.abs(capture[i]));
  }

  assert.ok(prePeak > 0.02, 'capture should include subtle initial piece contact');
  assert.ok(mainPeak > prePeak * 2, 'capture placement knock should be stronger than pre-tap');
});

test('check sound has two discrete wooden taps separated by a quiet gap', () => {
  const sampleRate = 48000;
  const check = buildChessSoundSamples('check', sampleRate);

  const gapStart = Math.round(sampleRate * 0.025);
  const gapEnd = Math.round(sampleRate * 0.048);
  let gapPeak = 0;
  for (let i = gapStart; i < gapEnd; i += 1) {
    gapPeak = Math.max(gapPeak, Math.abs(check[i]));
  }

  let secondPeak = 0;
  for (let i = Math.round(sampleRate * 0.052); i < check.length; i += 1) {
    secondPeak = Math.max(secondPeak, Math.abs(check[i]));
  }

  assert.ok(gapPeak < 0.01, `expected quiet gap between double-taps, got ${gapPeak}`);
  assert.ok(secondPeak > 0.04, 'expected second crisp wooden tap in check sound');
});
