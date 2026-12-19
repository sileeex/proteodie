import test from 'node:test';
import assert from 'node:assert/strict';
import { landscapeSVG } from '../src/landscape.mjs';

test('paysage : SVG valide, déterministe, différent selon la mélodie', () => {
  const a = landscapeSVG([60, 64, 67, 65, 69, 62, 71, 60]);
  const b = landscapeSVG([60, 64, 67, 65, 69, 62, 71, 60]);
  const c = landscapeSVG([57, 57, 74, 72, 60, 65, 69, 70]);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.match(a, /^<svg[^>]+viewBox="0 0 1600 1000"/);
  assert.match(a, /aria-hidden="true"/);
  assert.ok(!/NaN|undefined|Infinity/.test(a));
  assert.ok((a.match(/<path/g) || []).length > 28);
  assert.ok(!/NaN/.test(landscapeSVG([])));
  assert.ok(!/NaN/.test(landscapeSVG([69])));
});

test('paysage de nuit : ciel sombre, étoiles, lune ; différent du jour', () => {
  const day = landscapeSVG([60, 64, 67], { mode: 'day' });
  const night = landscapeSVG([60, 64, 67], { mode: 'night' });
  assert.notEqual(day, night);
  assert.match(night, /#0c1836/);
  assert.ok((night.match(/fill="#fff"/g) || []).length >= 80, 'des étoiles');
  assert.ok(!/NaN/.test(night));
  assert.equal(landscapeSVG([60], { mode: 'inconnu' }), landscapeSVG([60]));
});
