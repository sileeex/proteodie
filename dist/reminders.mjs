/* Rappels du programme de la journée : une heure par moment, un calendrier .ics (notifications du téléphone,
   même appli fermée) et des notifications de l'appli tant qu'elle est ouverte. Réglages gardés sur l'appareil ;
   pour le calendrier, seules les heures et les numéros UniProt passent par /api/rappels, sans être enregistrés. */
import {MOMENTS} from './moment.mjs';

export const REMINDER_KEY = 'proteodie-rappels-v1';
export const DEFAULT_TIMES = Object.freeze({ P99999: '08:00', P10797: '12:30', P02452: '16:00', P42759: '19:00', P49286: '21:30' });
// Un rappel manqué de plus de 90 minutes n'est plus signalé : il ne sert plus à rien.
export const LATE_MINUTES = 90;

const REM_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function defaultReminders() {
  return { on: {}, times: { ...DEFAULT_TIMES }, notify: false, fired: { day: '', accs: [] } };
}

export function checkedReminders(raw) {
  const r = defaultReminders();
  if (!raw || typeof raw !== 'object') return r;
  for (const m of MOMENTS) {
    if (raw.on?.[m.accession] === true) r.on[m.accession] = true;
    if (REM_TIME.test(raw.times?.[m.accession] || '')) r.times[m.accession] = raw.times[m.accession];
  }
  r.notify = raw.notify === true;
  if (typeof raw.fired?.day === 'string' && Array.isArray(raw.fired.accs)) r.fired = { day: raw.fired.day, accs: raw.fired.accs.filter((a) => typeof a === 'string').slice(0, 10) };
  return r;
}

export function remDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function minutesOf(time) {
  const m = REM_TIME.exec(time || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function timeLabelFr(time) {
  const m = REM_TIME.exec(time || '');
  return m ? `${Number(m[1])} h ${m[2]}` : '';
}

/** Rappels actifs, triés par heure. */
export function activeReminders(r) {
  return MOMENTS.filter((m) => r.on[m.accession]).map((m) => ({ moment: m, time: r.times[m.accession] })).sort((a, b) => minutesOf(a.time) - minutesOf(b.time));
}

/** Rappels arrivés à échéance aujourd'hui et pas encore signalés (dans la fenêtre de 90 minutes). */
export function dueReminders(r, now = new Date()) {
  const fired = r.fired.day === remDayKey(now) ? r.fired.accs : [];
  const t = now.getHours() * 60 + now.getMinutes();
  return activeReminders(r).filter(({ moment, time }) => {
    const at = minutesOf(time);
    return !fired.includes(moment.accession) && t >= at && t - at <= LATE_MINUTES;
  });
}

export function markFired(r, accs, now = new Date()) {
  const day = remDayKey(now), prev = r.fired.day === day ? r.fired.accs : [];
  return { ...r, fired: { day, accs: [...new Set([...prev, ...accs])] } };
}

/** Prochain rappel (aujourd'hui ou demain). */
export function nextReminder(r, now = new Date()) {
  const list = activeReminders(r);
  if (!list.length) return null;
  const t = now.getHours() * 60 + now.getMinutes();
  const today = list.find(({ time }) => minutesOf(time) > t);
  return today ? { ...today, tomorrow: false } : { ...list[0], tomorrow: true };
}

function remIcsText(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

// Lignes de 75 octets au plus (RFC 5545), en coupant sans briser un caractère UTF-8.
function remFold(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let cur = '', size = 0, limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).length;
    if (size + n > limit) { out.push(cur); cur = ''; size = 0; limit = 74; }
    cur += ch; size += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

function remStamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * Calendrier .ics : un événement quotidien de 10 minutes par rappel, avec alerte à l'heure, dès aujourd'hui.
 * Heure « flottante » (sans fuseau) : elle suit l'heure locale du téléphone, y compris en voyage.
 * names : { accession: nom lisible } ; base : adresse de l'appli.
 */
export function buildICS(r, { names = {}, base = '', now = new Date() } = {}) {
  const list = activeReminders(r);
  const ymd = remDayKey(now).replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Protéodie//Rappels//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Protéodie · rappels d’écoute'];
  for (const { moment, time } of list) {
    const [h, m] = time.split(':');
    const name = names[moment.accession] || moment.accession;
    const url = base ? `${base}#/studio?acc=${moment.accession}` : '';
    lines.push('BEGIN:VEVENT', `UID:proteodie-rappel-${moment.accession}@proteodie-studio`, `DTSTAMP:${remStamp(now)}`,
      `DTSTART:${ymd}T${h}${m}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      `SUMMARY:${remIcsText(`Protéodie · ${moment.label} : ${name}`)}`,
      `DESCRIPTION:${remIcsText(`${moment.why}${url ? `\nÉcouter : ${url}` : ''}\nSuggestion thématique, sans effet démontré.`)}`,
      ...(url ? [`URL:${url}`] : []), 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${remIcsText(`Écouter ${name}`)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(remFold).join('\r\n') + '\r\n';
}
