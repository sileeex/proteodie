import test from 'node:test';
import assert from 'node:assert/strict';
import { themeForHour, momentSuggestion, MOMENTS, nextThemeChange } from '../src/moment.mjs';
import { ATLAS_PROTEINS } from '../src/catalogue-data.mjs';

test('thème : nuit de 20 h à 6 h', () => {
  assert.equal(themeForHour(21), 'night');
  assert.equal(themeForHour(3), 'night');
  assert.equal(themeForHour(6), 'day');
  assert.equal(themeForHour(19), 'day');
});

test('suggestion : récepteur de la mélatonine le soir et la nuit, cytochrome c le matin, chaque heure couverte', () => {
  assert.equal(momentSuggestion(22).accession, 'P49286');
  assert.equal(momentSuggestion(2).accession, 'P49286');
  assert.equal(momentSuggestion(7).accession, 'P99999');
  for (let h = 0; h < 24; h++) assert.ok(momentSuggestion(h).accession);
  const known = new Set(ATLAS_PROTEINS.map((p) => p.accession));
  for (const m of MOMENTS) assert.ok(known.has(m.accession), `${m.accession} doit être disponible hors ligne`);
  assert.ok(MOMENTS.every((m) => !/soigne|guérit|traite/i.test(m.why)));
});

test('un choix jour/nuit manuel expire au prochain changement naturel (6 h ou 20 h)', () => {
  const evening = new Date(2026, 9, 7, 21, 30);
  const n1 = nextThemeChange(evening);
  assert.equal(n1.getHours(), 6);
  assert.equal(n1.getDate(), 8);
  const morning = new Date(2026, 9, 7, 9, 15);
  assert.equal(nextThemeChange(morning).getHours(), 20);
  assert.equal(nextThemeChange(new Date(2026, 9, 7, 20, 0)).getHours(), 6);
  assert.ok(MOMENTS.every((m) => m.label && m.hours));
});
