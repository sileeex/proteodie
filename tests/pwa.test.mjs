import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

test('appli installable : manifeste valide, icônes présentes, service hors ligne sans cache du chat', async () => {
  const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192') && manifest.icons.some((i) => i.sizes === '512x512'));
  for (const icon of manifest.icons) assert.ok((await stat(new URL('../public/' + icon.src, import.meta.url))).size > 300);
  const sw = await readFile(new URL('../src/sw.js', import.meta.url), 'utf8');
  assert.match(sw, /__BUILD__/);
  assert.match(sw, /startsWith\('\/api\/'\)/);
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
  assert.match(html, /rel="manifest"/);
});
