import test from 'node:test';
import assert from 'node:assert/strict';

// Charge la page du Labo dans un faux navigateur minimal : aucun plantage au démarrage, rendu HTML produit.
async function boot(search) {
  const el = { innerHTML: '', set outerHTML(v) {}, children: [], classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, style: { setProperty() {} }, setAttribute() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({}) };
  const store = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
  Object.assign(globalThis, {
    location: { search, hash: '', pathname: '/labo', origin: 'https://site.test', href: 'https://site.test/labo' + search },
    history: { replaceState() {} }, localStorage: store(), sessionStorage: store(), scrollY: 0, scrollTo() {}, innerWidth: 1280,
    requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame() {},
    document: { getElementById: () => el, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} } }, activeElement: null },
    fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }),
  });
  await import('../src/labo-main.mjs?' + encodeURIComponent(search));
  await new Promise((r) => setTimeout(r, 30));
  return el.innerHTML;
}

for (const q of ['', '?acc=P01308&bpm=150', '?acc=P02452&d=masse&tie=1', '?seq=MKTAYIAKQRQISFVKSHFSRQLEERLGLIEVQ&name=test&b=1&tb=us&tr=2']) {
  test(`Labo : démarrage sans erreur (${q || 'sans lien'})`, async () => {
    const html = await boot(q);
    assert.match(html, /lx-voices/);
    assert.match(html, /Stimulation/);
    assert.ok(!/NaN|undefined/.test(html.replace(/data-[a-z-]+="[^"]*"/g, '')), 'pas de NaN ni undefined dans le rendu');
  });
}
