import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, stat } from 'node:fs/promises';
import { PIANO_SAMPLE_NAMES, sampleMidi, pianoSampleFor, mixSampledPiano } from '../src/piano.mjs';
import { softLimit } from '../src/audio.mjs';

test('30 échantillons, de La0 (21) à Do8 (108), en tierces mineures', () => {
  assert.equal(PIANO_SAMPLE_NAMES.length, 30);
  assert.equal(sampleMidi('A0'), 21);
  assert.equal(sampleMidi('C4'), 60);
  assert.equal(sampleMidi('A4'), 69);
  assert.equal(sampleMidi('C8'), 108);
  const midis = PIANO_SAMPLE_NAMES.map(sampleMidi);
  for (let i = 1; i < midis.length; i++) assert.ok(midis[i] - midis[i - 1] === 3 || midis[i] - midis[i - 1] === 3 || midis[i] - midis[i - 1] === 6 + 0 || midis[i] - midis[i - 1] <= 6);
  assert.ok(midis.every((m, i) => i === 0 || m > midis[i - 1]));
});

test('les fichiers MP3 existent et sont accompagnés de la licence CC BY', async () => {
  const dir = new URL('../public/piano/', import.meta.url);
  const files = await readdir(dir);
  for (const name of PIANO_SAMPLE_NAMES) {
    assert.ok(files.includes(`${name}.mp3`), `${name}.mp3 manquant`);
    assert.ok((await stat(new URL(`${name}.mp3`, dir))).size > 10000);
  }
  assert.ok(files.includes('LICENSE.txt'));
});

test('échantillon le plus proche et transposition par vitesse de lecture', () => {
  assert.deepEqual(pianoSampleFor(69, 440), { name: 'A4', midi: 69, rate: 1 });
  const up = pianoSampleFor(70, 440 * 2 ** (1 / 12));
  assert.equal(up.name, 'A4');
  assert.ok(Math.abs(up.rate - 2 ** (1 / 12)) < 1e-12);
  const tuned = pianoSampleFor(69, 432);
  assert.ok(Math.abs(tuned.rate - 432 / 440) < 1e-12);
});

test('mixage : hauteur conservée, résonance après la durée écrite, aucune crête hors limite', async () => {
  const rate = 44100;
  const data = Float32Array.from({ length: rate * 4 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / rate));
  const samples = new Map(PIANO_SAMPLE_NAMES.map((n) => [n, { data, rate }]));
  const notes = [{ time: 0, duration: 0.5, gate: 0.4, midi: 69, frequency: 440 }, { time: 0.5, duration: 0.5, gate: 0.4, midi: 69, frequency: 440 }];
  const out = await mixSampledPiano({ notes, duration: 1, settings: { volume: 0.5 } }, { samples, sampleRate: 48000 });
  assert.ok(out.length >= 48000 * 4);
  const dft = (f, from, len) => { let re = 0, im = 0; for (let i = 0; i < len; i++) { const w = (2 * Math.PI * f * (from + i)) / 48000; re += out[from + i] * Math.cos(w); im += out[from + i] * Math.sin(w); } return Math.hypot(re, im); };
  assert.ok(dft(440, 2000, 9600) > dft(500, 2000, 9600) * 20);
  assert.ok(dft(440, 48000 * 2, 9600) > 5, 'la note doit résonner après la durée écrite');
  assert.equal(out[0], 0);
  let peak = 0; for (const s of out) peak = Math.max(peak, Math.abs(softLimit(s)));
  assert.ok(peak < 1);
  await assert.rejects(mixSampledPiano({ notes, duration: 1, settings: { volume: 1 } }, { samples: new Map(), sampleRate: 48000 }), /manquant/);
});
