import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCA, profileTracks, compositionChart, pitchHistogram, intervalHistogram, timeShare, dotPlot, plddtColor, KYTE_DOOLITTLE } from '../src/lab-viz.mjs';
import { generate } from '../src/engine.mjs';

test('structure : lecture des Cα et du pLDDT (format PDB AlphaFold)', () => {
  const pdb = 'ATOM      2  CA  MET A   1      42.017 -47.259  13.653  1.00 43.06           C  \nATOM      3  C   MET A   1      42.500 -46.000  13.000  1.00 43.06           C  \nATOM     10  CA  GLY A   2      39.264 -48.296  11.202  1.00 92.25           C  ';
  const ca = parseCA(pdb);
  assert.equal(ca.length, 2); assert.equal(ca[1].res, 2); assert.equal(ca[1].b, 92.25); assert.equal(ca[0].x, 42.017);
  assert.equal(plddtColor(95), '#0053d6'); assert.equal(plddtColor(30), '#ff7d45');
  assert.equal(Object.keys(KYTE_DOOLITTLE).length, 20);
});

test('graphiques : SVG valides, sans NaN', () => {
  const rec = { sequence: 'MGVHECPAWLWLLLSLLSLPLGLPVLGAPPRLICDSRVLERYLLEAKEA', name: 't' };
  const a = generate(rec, {}), b = generate(rec, { table: 'historical-b' });
  const svgs = [profileTracks({ sequence: rec.sequence, start: 5, end: 40, codonW: rec.sequence.split('').map(() => 0.5), factors: rec.sequence.split('').map(() => 1.2) }), compositionChart(rec.sequence), pitchHistogram(a, b), intervalHistogram(a), timeShare(a), dotPlot(rec.sequence, rec.sequence)];
  for (const s of svgs) { assert.match(s, /^<(svg|div)/); assert.ok(!/NaN|undefined|Infinity/.test(s), s.slice(0, 120)); }
  assert.match(svgs[0], /id="lx-pl"/); assert.match(svgs[0], /Mélodie · voix A/);
});

test('mélodies alignées et suivi d’écoute : rendu valide', async () => {
  const { alignedMelodies, listeningChart } = await import('../src/lab-viz.mjs');
  const m = alignedMelodies('MKL-IDG', 'MRLLIN-');
  assert.match(m, /<svg/); assert.match(m, /même note, acides aminés différents \(\d+\)/); assert.ok(!/NaN|undefined/.test(m));
  const c = listeningChart([{ at: new Date().toISOString(), played: 125 }, { at: new Date(Date.now() - 86400000).toISOString(), played: 400 }], 300);
  assert.match(c, /limite 5 min/); assert.match(c, /#b91c1c/); assert.ok(!/NaN|undefined/.test(c));
});
