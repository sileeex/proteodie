import test from 'node:test';
import assert from 'node:assert/strict';
import { buildItems, searchItems } from '../src/palette.mjs';
import { ATLAS_TOPICS, ATLAS_PROTEINS } from '../src/catalogue-data.mjs';

const navs = [['catalogue', 'search', 'Explorer'], ['atelier', 'wave', 'Studio'], ['expert', 'chat', 'Chat'], ['parametres', 'gear', 'Paramètres']];
const items = buildItems({ navs, topics: ATLAS_TOPICS, proteins: ATLAS_PROTEINS, profiles: [['piano', 'Piano'], ['reference', 'Référence pure']] });

test('requête vide : pages d’abord', () => {
  assert.ok(searchItems(items, '').every((i) => i.type === 'Page'));
});

test('accents, gènes et accessions sont trouvés', () => {
  assert.equal(searchItems(items, 'collagene')[0].type, 'Sujet');
  assert.ok(searchItems(items, 'CYCS').some((i) => i.type === 'Protéine' || i.type === 'Sujet'));
  assert.ok(searchItems(items, 'cytochrome c').some((i) => /cytochrome/i.test(i.label)));
  assert.ok(searchItems(items, 'P49286').some((i) => i.action.kind === 'protein'));
  assert.equal(searchItems(items, 'piano')[0].action.kind, 'profile');
  assert.deepEqual(searchItems(items, 'zzzzzz'), []);
});

test('les actions portent l’identifiant à ouvrir', () => {
  const topic = searchItems(items, 'DMT')[0];
  assert.equal(topic.action.kind, 'topic');
  assert.ok(ATLAS_TOPICS.some((t) => t.id === topic.action.id));
});
