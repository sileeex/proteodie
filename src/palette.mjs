/* Recherche globale (⌘K / Ctrl+K) : pages, sujets, protéines, timbres, et question à l'expert. */
import { normalize } from './expert.mjs';

export function buildItems({ navs, topics, proteins, profiles }) {
  const items = [];
  for (const [id, , label] of navs) items.push({ type: 'Page', label, hint: '', keywords: id, action: { kind: 'page', id } });
  for (const t of topics) items.push({ type: 'Sujet', label: t.title, hint: t.subtitle, keywords: [t.id, ...(t.aliases || [])].join(' '), action: { kind: 'topic', id: t.id } });
  for (const p of proteins) items.push({ type: 'Protéine', label: p.name, hint: [p.gene, p.accession, p.organism].filter(Boolean).join(' · '), keywords: [p.gene, p.accession, p.originalName].filter(Boolean).join(' '), action: { kind: 'protein', accession: p.accession } });
  for (const [id, label] of profiles) items.push({ type: 'Timbre', label, hint: 'Changer le son du lecteur', keywords: `timbre son ${id}`, action: { kind: 'profile', id } });
  return items;
}

export function searchItems(items, query, limit = 7) {
  const terms = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (!terms.length) return items.filter((i) => i.type === 'Page').slice(0, limit);
  const scored = [];
  for (const item of items) {
    const label = normalize(item.label);
    const hay = `${label} ${normalize(item.hint)} ${normalize(item.keywords)}`;
    if (!terms.every((term) => hay.includes(term))) continue;
    let score = 0;
    for (const term of terms) {
      if (label.startsWith(term)) score += 40;
      else if (label.split(/[^a-z0-9]+/).some((w) => w.startsWith(term))) score += 25;
      else if (label.includes(term)) score += 12;
      else score += 4;
    }
    if (item.type === 'Sujet') score += 3;
    scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
