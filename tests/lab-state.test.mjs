import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLabQuery, combineFactors } from '../src/lab-state.mjs';

test('lien du Labo : réglages valides lus, valeurs hors bornes ignorées', () => {
  const q = parseLabQuery('?acc=p01588&bpm=150&v=0.25&s=28&e=193&d=masse&tie=1&b=1&p=x:3&t=piano&hz=432');
  assert.deepEqual(q, { acc: 'P01588', tempo: 150, subdivision: 0.25, start: 28, end: 193, durMode: 'masse', tie: true, rhythmMode: 'brevet', tuning: 432, plan: 'x:3', profile: 'piano' });
  const bad = parseLabQuery('bpm=999&v=9&p=x:9&t=orgue&hz=300&d=Z5&pat=1 a 2&acc=<script>');
  assert.deepEqual(bad, {});
  const w = parseLabQuery('d=W1.5,G0.8');
  assert.equal(w.durMode, 'perso'); assert.deepEqual(w.custom, { G: 0.8, W: 1.5 });
  const p = parseLabQuery('pat=1 1 2');
  assert.equal(p.rhythmMode, 'pattern'); assert.equal(p.pattern, '1 1 2');
  const s = parseLabQuery('seq=mkta yi&name=test');
  assert.equal(s.seq, 'MKTAYI'); assert.equal(s.name, 'test');
});

test('facteurs par note : produit codons × rythme, bornes, null sans série', () => {
  assert.equal(combineFactors(3), null);
  assert.deepEqual(combineFactors(3, [1, 2, 1], [2, 2, 0.5]), [2, 4, 0.5]);
  assert.deepEqual(combineFactors(2, [100, 0.001]), [20, 0.05]);
  assert.deepEqual(combineFactors(2, null, [1.5]), [1.5, 1]);
});

test('commandes en français : réglages reconnus sans réseau', async () => {
  const { parseLabCommand } = await import('../src/lab-state.mjs');
  const a = parseLabCommand('Insuline humaine, 5 notes par seconde, durées par vrais codons, compare avec la souris et fais-moi écouter les deux');
  assert.equal(a.protein, 'P01308'); assert.equal(a.organism, 'Homo sapiens'); assert.equal(a.notesPerSecond, 5);
  assert.equal(a.durations, 'cds'); assert.equal(a.compareSpecies, 'Mus musculus'); assert.equal(a.tab, 'homologie'); assert.equal(a.play, 'AB');
  const b = parseLabCommand('tempo 140 bpm, chaîne mature, fusion, phrasé du brevet, 3 passages, piano');
  assert.deepEqual(b, { tempo: 140, fragment: 'mature', tie: true, patent: true, plan: 'x:3', timbre: 'piano' });
  const c = parseLabCommand('sans fusion, résidus 28 à 120, transpose +2, 432 Hz, motif 1 1 2');
  assert.equal(c.tie, false); assert.deepEqual(c.fragment, [28, 120]); assert.equal(c.transpose, 2); assert.equal(c.tuning, 432); assert.equal(c.pattern, '1 1 2');
  assert.equal(parseLabCommand('P69905').protein, 'P69905');
  assert.deepEqual(parseLabCommand('bonjour'), {});
});

test('essai personnel : répartition équilibrée et test de permutation', async () => {
  const { makeAllocation, permutationTest } = await import('../src/lab-state.mjs');
  let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const al = makeAllocation(10, rnd);
  assert.equal(al.length, 10); assert.equal(al.filter((x) => x === 'vraie').length, 5);
  for (let i = 0; i < 10; i += 2) assert.notEqual(al[i], al[i + 1]);
  const labels = ['vraie', 'temoin', 'vraie', 'temoin', 'vraie', 'temoin', 'vraie', 'temoin'];
  const strong = permutationTest([5, 0, 6, 1, 5, 0, 6, 1], labels, { iters: 2000, rnd });
  assert.equal(strong.diff, 5); assert.ok(strong.p < 0.05);
  const none = permutationTest([1, 1, 2, 2, 1, 1, 2, 2], labels, { iters: 2000, rnd });
  assert.equal(none.diff, 0); assert.ok(none.p > 0.5);
});
