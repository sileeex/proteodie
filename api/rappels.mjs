// Calendrier des rappels d'écoute : /api/rappels?r=P99999-0800,P49286-2130
// Servi en text/calendar pour que le téléphone propose directement « Ajouter au calendrier ».
// Ne reçoit que des heures et des numéros UniProt ; rien n'est enregistré.
import { checkedReminders, buildICS } from '../src/reminders.mjs';
import { ATLAS_PROTEINS } from '../src/catalogue-data.mjs';
import { PLANT_PROTEINS } from '../src/vegetal-data.mjs';

const NAMES = { P49286: 'Récepteur de la mélatonine MT2' };

export function remindersFromQuery(raw) {
  const on = {}, times = {};
  for (const item of String(raw || '').split(',').slice(0, 10)) {
    const m = /^([A-Z0-9]{6,10})-([0-2]\d)([0-5]\d)$/.exec(item.trim());
    if (!m) continue;
    on[m[1]] = true;
    times[m[1]] = `${m[2]}:${m[3]}`;
  }
  return checkedReminders({ on, times });
}

export default function handler(req, res) {
  const url = new URL(req.url, 'https://proteodie-studio.vercel.app');
  const r = remindersFromQuery(url.searchParams.get('r'));
  const names = {};
  for (const p of [...ATLAS_PROTEINS, ...PLANT_PROTEINS]) names[p.accession] = NAMES[p.accession] || p.name;
  const base = `https://${req.headers?.host || 'proteodie-studio.vercel.app'}/`;
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="proteodie-rappels.ics"');
  res.setHeader('Cache-Control', 'no-store');
  res.end(buildICS(r, { names, base }));
}
