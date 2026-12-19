/* Paysage génératif : un coucher de soleil sur des terrasses dont les courbes suivent la mélodie de la protéine en cours.
   SVG pur, déterministe (mêmes notes → même paysage), sans image externe. */

const PALETTES = {
  day: { sky: ['#f7cf4f', '#f4a93a', '#ec7a35', '#d9503a', '#a33f56', '#6f3554'], clouds: ['#f9dc72', '#ef8a3a', '#d54b3b', '#9b3a57'], light: [185, 210, 74], dark: [44, 96, 33], edge: '#2b5a22', hills: ['#7d3f55', '#3f6b2d'], bushes: ['#2f5f22', '#3c7428'], orb: '#fde9a3' },
  night: { sky: ['#0c1836', '#16264f', '#2b3166', '#4a3a6e', '#6b4470', '#3a2c55'], clouds: ['#26336a', '#36397a', '#55427a', '#3a2f5c'], light: [66, 116, 104], dark: [10, 36, 34], edge: '#061a17', hills: ['#2c2850', '#173a34'], bushes: ['#0d2722', '#12322b'], orb: '#f3efd6' },
};
// Teinte d'une terrasse : du vert tendre (loin) au vert profond (près), avec une alternance légère pour marquer les gradins.
function fieldColor(k, bands, pal) {
  const t = Math.min(1, k / (bands - 1)) * 0.85 + (k % 2) * 0.06;
  const c = pal.light.map((v, i) => Math.round(v + (pal.dark[i] - v) * t));
  return `rgb(${c.join(',')})`;
}

function contourOf(midis, length = 48) {
  if (!midis.length) return Array.from({ length }, (_, i) => Math.sin(i / 5) * 0.4);
  const values = Array.from({ length }, (_, i) => midis[Math.floor((i / length) * midis.length) % midis.length]);
  const min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const norm = values.map((v) => (v - min) / span - 0.5);
  return norm.map((_, i) => (norm[Math.max(0, i - 1)] + 2 * norm[i] + norm[Math.min(length - 1, i + 1)]) / 4);
}

// Courbe lisse (Catmull-Rom → Bézier) à travers des points [x, y].
function smoothPath(points) {
  let d = `M${points[0][0].toFixed(1)},${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/** Retourne le SVG du paysage pour une suite de notes MIDI. */
export function landscapeSVG(midis = [], { width = 1600, height = 1000, mode = 'day' } = {}) {
  const pal = PALETTES[mode] || PALETTES.day;
  const contour = contourOf(midis);
  const W = width, H = height;
  const sky = pal.sky.map((c, i) => `<stop offset="${(i / (pal.sky.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('');
  const clouds = [
    { y: 150, a: 26, color: pal.clouds[0], o: 0.9 }, { y: 225, a: 30, color: pal.clouds[1], o: 0.85 },
    { y: 300, a: 22, color: pal.clouds[2], o: 0.8 }, { y: 360, a: 18, color: pal.clouds[3], o: 0.7 },
  ].map((c, k) => {
    const pts = Array.from({ length: 13 }, (_, i) => [(i / 12) * W, c.y + Math.sin(i * 0.9 + k) * c.a + contour[(i * 3 + k * 5) % contour.length] * c.a]);
    return `<path class="cloud" style="--i:${k}" d="${smoothPath(pts)} L${W},${H} L0,${H} Z" fill="${c.color}" opacity="${c.o}"/>`;
  }).join('');
  const hills = `<path d="${smoothPath([[0, 470], [W * 0.22, 420], [W * 0.45, 455], [W * 0.7, 395], [W, 440]])} L${W},${H} L0,${H} Z" fill="${pal.hills[0]}" opacity=".55"/>
    <path d="${smoothPath([[0, 500], [W * 0.3, 470], [W * 0.62, 490], [W * 0.85, 455], [W, 470]])} L${W},${H} L0,${H} Z" fill="${pal.hills[1]}"/>`;
  const bands = 14, top = 480, step = (H - top) / bands;
  let terraces = '';
  for (let k = 0; k < bands; k++) {
    const y0 = top + k * step;
    const amp = 18 + k * 4.2;
    const tilt = (k % 2 ? -1 : 1) * 0.06;
    const pts = Array.from({ length: 17 }, (_, i) => {
      const x = (i / 16) * W;
      const c = contour[(i * 3 + k * 7) % contour.length];
      return [x, y0 + c * amp + (x - W / 2) * tilt];
    });
    const path = smoothPath(pts);
    terraces += `<g class="terrace" style="--i:${k}"><path d="${path} L${W},${H} L0,${H} Z" fill="${fieldColor(k, bands, pal)}"/><path d="${path}" fill="none" stroke="${pal.edge}" stroke-opacity=".55" stroke-width="${(3 + k * 0.5).toFixed(1)}" transform="translate(0,${(4 + k * 0.6).toFixed(1)})"/></g>`;
  }
  const bushes = Array.from({ length: 7 }, (_, i) => {
    const x = (i / 6) * W, r = 90 + (i % 3) * 40;
    return `<circle cx="${x.toFixed(0)}" cy="${(H + 30 - (i % 2) * 30).toFixed(0)}" r="${r}" fill="${pal.bushes[i % 2]}"/>`;
  }).join('');
    let stars = '';
  if (mode === 'night') {
    let seed = 7 + midis.length;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 90; i++) stars += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 330).toFixed(0)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  const glow = mode === 'night' ? `<circle cx="${(W * 0.48).toFixed(0)}" cy="118" r="90" fill="#f3efd6" opacity=".08"/><circle cx="${(W * 0.48).toFixed(0)}" cy="118" r="48" fill="#f3efd6" opacity=".12"/>` : '';
  return `<svg class="scene-art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">${sky}</linearGradient></defs><rect width="${W}" height="${H}" fill="url(#scene-sky)"/>${stars}${glow}<circle class="orb" cx="${(W * 0.48).toFixed(0)}" cy="118" r="26" fill="${pal.orb}"/>${clouds}${hills}${terraces}${bushes}</svg>`;
}
