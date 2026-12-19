import test from 'node:test';
import assert from 'node:assert/strict';
import { GENETIC_CODE, translate, checkCDS, codonUsage, codonFactors, relativeAdaptiveness, alignGlobal, musicalHomology, blosum62, cai } from '../src/bio.mjs';
import { TABLE_A } from '../src/engine.mjs';

test('code génétique standard : 64 codons, 3 stops, traduction', () => {
  assert.equal(Object.keys(GENETIC_CODE).length, 64);
  assert.equal(Object.values(GENETIC_CODE).filter((x) => x === '*').length, 3);
  assert.equal(GENETIC_CODE.ATG, 'M'); assert.equal(GENETIC_CODE.TGG, 'W'); assert.equal(GENETIC_CODE.TAA, '*');
  assert.equal(translate('ATGGCCTGGTAA').protein, 'MAW*');
  assert.equal(translate('>x\naug gcc\nuaa').protein, 'MA*');
});

test('vérification CDS : exacte, stop final, écarts signalés', () => {
  const ok = checkCDS('ATGGCCAAGTGGTAG', 'MAKW');
  assert.equal(ok.ok, true); assert.equal(ok.stop, true); assert.deepEqual(ok.codons, ['ATG', 'GCC', 'AAG', 'TGG']);
  const bad = checkCDS('ATGGCCAAGTGG', 'MAQW');
  assert.equal(bad.ok, false); assert.equal(bad.mismatches[0].position, 3);
  assert.equal(checkCDS('ATGGCCAAGTG', 'MAK').ok, false);
  assert.throws(() => checkCDS('ATGXYZ', 'M'), /Bases non reconnues/);
});

test('usage des codons et durée par codon (rare = plus long)', () => {
  assert.equal(relativeAdaptiveness('CTG'), 1);
  assert.ok(relativeAdaptiveness('CTA') < 0.2);
  const f = codonFactors(['CTG', 'CTA', 'ATG'], 1);
  assert.equal(f[0], 1); assert.ok(f[1] > 1.8); assert.equal(f[2], 1);
  assert.deepEqual(codonFactors(['CTA'], 0), [1]);
  const u = codonUsage(['CTG', 'CTG', 'CTA', 'GCC']);
  const leu = u.rows.find((r) => r.aa === 'L');
  assert.equal(leu.total, 3);
  assert.ok(Math.abs(leu.codons.find((c) => c.codon === 'CTG').rscu - 4) < 1e-9);
  assert.ok(cai(['CTG', 'GCC']) > 0.99);
});

test('alignement BLOSUM62 : identité, trous, homologie musicale', () => {
  assert.equal(blosum62('W', 'W'), 11); assert.equal(blosum62('A', 'R'), -1);
  const same = alignGlobal('MKTAYIAKQR', 'MKTAYIAKQR');
  assert.equal(same.identity, 1); assert.equal(same.gaps, 0);
  const gap = alignGlobal('MKTAYIAKQRQISFVKSHFSRQ', 'MKTAYIAKQRISFVKSHFSRQ');
  assert.equal(gap.a.replace(/-/g, ''), 'MKTAYIAKQRQISFVKSHFSRQ');
  assert.equal(gap.b.replace(/-/g, ''), 'MKTAYIAKQRISFVKSHFSRQ');
  assert.equal(gap.gaps, 1); assert.equal(gap.identical, 21);
  const h = musicalHomology('LKD', 'IKN', TABLE_A);
  assert.equal(h.sameResidue, 1 / 3); assert.equal(h.sameNote, 1); assert.ok(Math.abs(h.noteOnly - 2 / 3) < 1e-9);
  assert.throws(() => alignGlobal('A'.repeat(3000), 'A'.repeat(3000)), /trop longues/);
});
