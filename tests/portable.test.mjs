import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// La version autonome (un seul fichier HTML) concatène les modules : aucun nom de premier niveau ne doit se répéter.
test('version autonome : modules concaténés sans conflit de noms ni erreur de syntaxe', async () => {
  const build = await readFile(new URL('../build.mjs', import.meta.url), 'utf8');
  const names = JSON.parse(build.match(/const names=(\[[^\]]+\])/)[1].replace(/'/g, '"'));
  const code = (await Promise.all(names.map((n) => readFile(new URL(`../src/${n}`, import.meta.url), 'utf8'))))
    .map((s) => s.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '')).join('\n');
  const file = join(await mkdtemp(join(tmpdir(), 'proteodie-')), 'portable.mjs');
  await writeFile(file, code);
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr.split('\n').slice(0, 6).join('\n'));
  assert.match(build, /replace\('<script type="module" src="app.mjs"><\/script>',\(\)=>/, 'remplacement par fonction : « $& » du code reste littéral');
});
