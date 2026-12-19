import test from 'node:test';
import assert from 'node:assert/strict';
import { AUDIO_PROFILES, renderNote, renderPCM, wavFromPCM } from '../src/audio.mjs';

function dftMagnitude(samples, sampleRate, frequency, start = 0, length = samples.length - start) {
  let real = 0;
  let imaginary = 0;
  for (let i = 0; i < length; i++) {
    const angle = 2 * Math.PI * frequency * i / sampleRate;
    const sample = samples[start + i];
    real += sample * Math.cos(angle);
    imaginary -= sample * Math.sin(angle);
  }
  return Math.hypot(real, imaginary);
}

function nearlyEqual(actual, expected, tolerance = 1e-7) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
}

test('expose fixed, documented profiles and keep legacy aliases', () => {
  assert.deepEqual(Object.keys(AUDIO_PROFILES), [
    'reference', 'velours', 'bois', 'piano', 'harpe', 'brevet', 'legacy-soft', 'legacy-sine', 'legacy-triangle',
  ]);
  for (const profile of Object.values(AUDIO_PROFILES)) {
    assert.ok(Object.isFrozen(profile));
    assert.ok(profile.gain > 0 && profile.gain <= 1);
  }
  for (const [alias, legacy] of [['soft', 'legacy-soft'], ['sine', 'legacy-sine'], ['triangle', 'legacy-triangle']]) {
    const direct = renderNote({ frequency: 440, gate: 0.1, sampleRate: 22050, profile: legacy });
    const mapped = renderNote({ frequency: 440, gate: 0.1, sampleRate: 22050, profile: alias });
    assert.deepEqual(mapped, direct);
  }
});

test('each modern profile retains the requested fundamental in real PCM', () => {
  const sampleRate = 48000;
  const fundamental = 440;
  const start = 9600;
  const length = 24000;
  for (const profile of ['reference', 'velours', 'bois', 'piano', 'harpe']) {
    const pcm = renderNote({ frequency: fundamental, gate: 0.8, profile, sampleRate, volume: 1 });
    const atFundamental = dftMagnitude(pcm, sampleRate, fundamental, start, length);
    const nearbyWrongPitch = dftMagnitude(pcm, sampleRate, 432, start, length);
    assert.ok(atFundamental > nearbyWrongPitch * 10, `${profile} lost its 440 Hz fundamental`);
    let peak = 0;
    for (const sample of pcm) peak = Math.max(peak, Math.abs(sample));
    assert.ok(peak <= 0.98, `${profile} exceeded headroom`);
    assert.equal(pcm[0], 0, `${profile} begins silently`);
    assert.equal(pcm.at(-1), 0, `${profile} ends silently`);
  }
});

test('harmonics above Nyquist are omitted while the fundamental remains', () => {
  const sampleRate = 16000;
  const pcm = renderNote({ frequency: 6000, gate: 0.75, sampleRate, profile: 'velours' });
  const start = 3200;
  const length = 8000;
  const fundamental = dftMagnitude(pcm, sampleRate, 6000, start, length);
  const aliasedSecond = dftMagnitude(pcm, sampleRate, 4000, start, length);
  assert.ok(fundamental > aliasedSecond * 100);
});

test('legacy-soft keeps the V1 waveform weights, gain and linear envelope', () => {
  const sampleRate = 22050;
  const frequency = 440;
  const gate = 0.2;
  const pcm = renderNote({ frequency, gate, profile: 'legacy-soft', sampleRate, volume: 1 });
  const index = 882; // 40 ms: past attack and before release in the V1 envelope.
  const phase = 2 * Math.PI * frequency * index / sampleRate;
  const expected = 0.5 * (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.08 * Math.sin(3 * phase)) / 1.3;
  nearlyEqual(pcm[index], expected, 1e-8);
});

test('renderPCM uses renderNote samples, project volume once, and engine duration', async () => {
  const sampleRate = 48000;
  const result = {
    duration: 0.65,
    settings: { volume: 0.4 },
    notes: [{ frequency: 440, time: 0.25, duration: 0.4, gate: 0.3 }],
  };
  const pcm = await renderPCM(result, { profile: 'velours', sampleRate });
  const oneNote = renderNote({ frequency: 440, gate: 0.3, profile: 'velours', sampleRate, volume: 0.4 });
  const begin = Math.round(0.25 * sampleRate);
  assert.deepEqual(pcm.samples.slice(begin, begin + oneNote.length), oneNote);
  assert.equal(pcm.samples.length, Math.ceil(result.duration * sampleRate - 1e-9));
  assert.equal(pcm.duration, pcm.samples.length / sampleRate);
  nearlyEqual(pcm.peak, Math.max(...pcm.samples.map(Math.abs)), 1e-7);

  const unitVolume = await renderPCM({ ...result, settings: { volume: 1 } }, { profile: 'velours', sampleRate });
  for (let i = begin; i < begin + oneNote.length; i += 137) {
    nearlyEqual(pcm.samples[i], unitVolume.samples[i] * 0.4, 2e-7);
  }
});

test('legacy render keeps its 50 ms queue silence and WAV is mono PCM16', async () => {
  const result = {
    duration: 0.2,
    settings: { volume: 0.5 },
    notes: [{ frequency: 440, time: 0, duration: 0.2, gate: 0.1 }],
  };
  const pcm = await renderPCM(result, { profile: 'legacy-sine', sampleRate: 22050 });
  assert.equal(pcm.samples.length, Math.ceil((result.duration + 0.05) * 22050 - 1e-9));
  assert.ok(pcm.samples.slice(Math.round(0.15 * 22050)).every((sample) => sample === 0));

  const wav = wavFromPCM({ samples: Float32Array.of(-1, -0.5, 0, 0.5, 1), sampleRate: 22050 });
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  assert.equal(new TextDecoder().decode(wav.slice(0, 4)), 'RIFF');
  assert.equal(new TextDecoder().decode(wav.slice(8, 12)), 'WAVE');
  assert.equal(view.getUint16(20, true), 1);
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint32(24, true), 22050);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getUint32(40, true), 10);
  assert.deepEqual(Array.from({ length: 5 }, (_, i) => view.getInt16(44 + i * 2, true)), [-32768, -16384, 0, 16384, 32767]);
});

test('reports progress, yields for cancellation, and rejects unsafe inputs', async () => {
  const result = {
    duration: 1.5,
    settings: { volume: 0.35 },
    notes: [{ frequency: 523.25, time: 0, duration: 1.5, gate: 1.2 }],
  };
  const progress = [];
  await renderPCM(result, { onProgress: (value) => progress.push(value) });
  assert.equal(progress[0], 0);
  assert.equal(progress.at(-1), 1);
  assert.ok(progress.every((value, index) => index === 0 || value >= progress[index - 1]));

  const controller = new AbortController();
  const pending = renderPCM(result, { signal: controller.signal });
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });

  assert.throws(() => renderNote({ frequency: 24000, gate: 0.1, sampleRate: 48000 }), /Nyquist/);
  await assert.rejects(renderPCM({ ...result, duration: 601 }), /600/);
  await assert.rejects(renderPCM({
    duration: 0.3,
    settings: { volume: 1 },
    notes: [
      { frequency: 440, time: 0, duration: 0.3, gate: 0.3 },
      { frequency: 440, time: 0, duration: 0.3, gate: 0.3 },
    ],
  }, { profile: 'reference' }), /marge de sécurité/);
  assert.throws(() => wavFromPCM({ samples: Float32Array.of(1.1), sampleRate: 48000 }), /dépasse/);
});

test('piano et harpe résonnent après la durée écrite, sans écrêtage', () => {
  const rate = 48000;
  for (const profile of ['piano', 'harpe']) {
    const pcm = renderNote({ frequency: 440, gate: 0.25, profile, sampleRate: rate, volume: 1 });
    assert.ok(pcm.length > rate * 1.5, `${profile} doit dépasser la durée écrite`);
    const afterGate = dftMagnitude(pcm, rate, 440, Math.round(0.4 * rate), 4800);
    assert.ok(afterGate > 5, `${profile} est inaudible après la frappe`);
  }
});

test('profils à résonance : export sans erreur de crête, limiteur doux, notes qui se chevauchent', async () => {
  const { renderPCM, softLimit } = await import('../src/audio.mjs');
  assert.ok(Math.abs(softLimit(0.1) - Math.tanh(0.1)) < 1e-12);
  assert.equal(softLimit(9), Math.tanh(2));
  const notes = Array.from({ length: 24 }, (_, i) => ({ time: i * 0.2, duration: 0.2, gate: 0.18, frequency: 220 * 2 ** ((i % 7) / 12) }));
  const result = { notes, duration: 4.8, settings: { volume: 1 } };
  for (const profile of ['piano', 'harpe']) {
    const pcm = await renderPCM(result, { profile, sampleRate: 22050 });
    assert.ok(pcm.peak <= 0.98 + 1e-9, `${profile} dépasse la marge : ${pcm.peak}`);
    assert.ok(pcm.duration > 4.8 + 2, `${profile} doit résonner après la dernière note`);
  }
});

test('piano : les partiels aigus sont atténués sur les hautes notes (son plus doux), la fondamentale reste', () => {
  const rate = 48000;
  const low = renderNote({ frequency: 220, gate: 0.5, profile: 'piano', sampleRate: rate, volume: 1 });
  const high = renderNote({ frequency: 1760, gate: 0.5, profile: 'piano', sampleRate: rate, volume: 1 });
  const ratio = (pcm, f) => dftMagnitude(pcm, rate, 3 * f, 4800, 9600) / dftMagnitude(pcm, rate, f, 4800, 9600);
  assert.ok(ratio(high, 1760) < ratio(low, 220) * 0.5, 'les harmoniques doivent être plus faibles sur la note aiguë');
  assert.ok(dftMagnitude(high, rate, 1760, 4800, 9600) > 5);
});

test('étouffement : une note rejouée coupe la résonance précédente de même hauteur', async () => {
  const { renderPCM } = await import('../src/audio.mjs');
  const rate = 22050;
  const one = { notes: [{ time: 0, duration: 0.25, gate: 0.2, frequency: 440 }], duration: 0.25, settings: { volume: 1 } };
  const two = { notes: [{ time: 0, duration: 0.25, gate: 0.2, frequency: 440 }, { time: 1, duration: 0.25, gate: 0.2, frequency: 440 }], duration: 1.25, settings: { volume: 1 } };
  const a = await renderPCM(one, { profile: 'harpe', sampleRate: rate });
  const b = await renderPCM(two, { profile: 'harpe', sampleRate: rate });
  const at = Math.round(0.95 * rate);
  assert.ok(Math.abs(a.samples[at]) > 0 || Math.abs(a.samples[at + 3]) > 0, 'la note seule résonne encore à 0,95 s');
  const second = await renderPCM({ notes: [{ time: 1, duration: 0.25, gate: 0.2, frequency: 440 }], duration: 1.25, settings: { volume: 1 } }, { profile: 'harpe', sampleRate: rate });
  let diff = 0;
  for (let i = Math.round(1.1 * rate); i < Math.round(1.6 * rate); i++) diff = Math.max(diff, Math.abs(b.samples[i] - second.samples[i]));
  assert.ok(diff < 1e-6, `la première note doit être éteinte après 1,08 s (écart ${diff})`);
  assert.ok(b.peak <= 0.98 + 1e-9);
});

test('timbre du brevet : harmoniques fournis par la molécule, fondamentale conservée, marge respectée', () => {
  const rate = 48000;
  const partials = [[1, 1], [2, 0.9], [3, 0.2], [4, 0.4]];
  const pcm = renderNote({ frequency: 440, gate: 0.6, profile: 'brevet', sampleRate: rate, volume: 1, partials });
  let peak = 0; for (const s of pcm) peak = Math.max(peak, Math.abs(s));
  assert.ok(peak <= 0.98);
  assert.ok(dftMagnitude(pcm, rate, 880, 4800, 9600) > dftMagnitude(pcm, rate, 1320, 4800, 9600) * 2, 'l’octave doit dominer la quinte');
  assert.throws(() => renderNote({ frequency: 440, gate: 0.2, profile: 'brevet', sampleRate: rate, partials: [[0, 1]] }), /invalides/);
});

test('vélocité : les temps faibles sont plus doux que les temps forts dans l’export', async () => {
  const { renderPCM } = await import('../src/audio.mjs');
  const rate = 22050;
  const notes = [{ time: 0, duration: 0.5, gate: 0.4, frequency: 440, velocity: 1 }, { time: 0.5, duration: 0.5, gate: 0.4, frequency: 440, velocity: 0.5 }];
  const pcm = await renderPCM({ notes, duration: 1, settings: { volume: 1 } }, { profile: 'reference', sampleRate: rate });
  const rms = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += pcm.samples[i] ** 2; return Math.sqrt(s / (b - a)); };
  const strong = rms(Math.round(0.1 * rate), Math.round(0.3 * rate)), weak = rms(Math.round(0.6 * rate), Math.round(0.8 * rate));
  assert.ok(Math.abs(weak / strong - 0.5) < 0.02, `rapport ${weak / strong}`);
});
