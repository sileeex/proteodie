import test from 'node:test';
import assert from 'node:assert/strict';
import { LabRhythm } from '../src/lab-rhythm.mjs';
import { generate } from '../src/engine.mjs';

test('moteur du Lab 4.4 : les 24 comptes du tableau du brevet sont reproduits', () => {
  const b = LabRhythm.benchmark();
  assert.equal(b.pass, true);
  assert.equal(b.compared_counts, 24);
});

test('propositions de phrasés : témoin régulier, durées totales conservées, aucun effet revendiqué', () => {
  const seq = LabRhythm.REFERENCE.sequence;
  const r = generate({ sequence: seq, name: 'cyt' }, { tempo: 120, subdivision: 0.5 });
  const p = { sequence: seq, notes: r.notes, settings: { mode: 'A' }, total_seconds: r.duration };
  const a = LabRhythm.analyze(p);
  const props = LabRhythm.proposals(p, a, true);
  assert.equal(props.candidates[0].kind, 'regular_control');
  for (const c of props.candidates) assert.ok(Math.abs(c.total_seconds - r.duration) < 1e-6);
  assert.equal(a.clinical_recommendation, null);
});
