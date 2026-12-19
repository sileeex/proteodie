import test from 'node:test';
import assert from 'node:assert/strict';
import { checkedReminders, dueReminders, markFired, nextReminder, buildICS, timeLabelFr, LATE_MINUTES } from '../src/reminders.mjs';

const at = (h, m = 0) => new Date(2026, 9, 8, h, m);

test('rappels : valeurs contrôlées, heures invalides remplacées par défaut', () => {
  const r = checkedReminders({ on: { P99999: true, XXX: true, P49286: 'oui' }, times: { P99999: '07:15', P49286: '25:00' }, notify: 1 });
  assert.deepEqual(r.on, { P99999: true });
  assert.equal(r.times.P99999, '07:15');
  assert.equal(r.times.P49286, '21:30');
  assert.equal(r.notify, false);
  assert.equal(timeLabelFr('07:15'), '7 h 15');
});

test('rappels : échéance, une seule fois par jour, oubli au-delà de 90 minutes', () => {
  let r = checkedReminders({ on: { P99999: true, P49286: true }, times: { P99999: '08:00', P49286: '21:30' } });
  assert.deepEqual(dueReminders(r, at(7, 59)), []);
  assert.deepEqual(dueReminders(r, at(8, 0)).map((x) => x.moment.accession), ['P99999']);
  r = markFired(r, ['P99999'], at(8, 0));
  assert.deepEqual(dueReminders(r, at(8, 30)), []);
  assert.deepEqual(dueReminders(r, new Date(2026, 9, 9, 8, 10)).map((x) => x.moment.accession), ['P99999'], 'le lendemain, le rappel revient');
  assert.deepEqual(dueReminders(checkedReminders({ on: { P99999: true } }), at(8, LATE_MINUTES + 1)), []);
});

test('rappels : prochain rappel aujourd’hui ou demain', () => {
  const r = checkedReminders({ on: { P99999: true, P49286: true } });
  assert.equal(nextReminder(r, at(12)).moment.accession, 'P49286');
  const n = nextReminder(r, at(22));
  assert.equal(n.moment.accession, 'P99999');
  assert.equal(n.tomorrow, true);
  assert.equal(nextReminder(checkedReminders({}), at(12)), null);
});

test('rappels : calendrier .ics quotidien avec alerte, lignes repliées', () => {
  const r = checkedReminders({ on: { P49286: true, P99999: true }, times: { P99999: '08:05' } });
  const ics = buildICS(r, { names: { P49286: 'Récepteur de la mélatonine MT2, protéine liée aux rythmes circadiens' }, base: 'https://proteodie-studio.vercel.app/', now: at(10) });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2);
  assert.match(ics, /DTSTART:20261008T080500\r\n/);
  assert.match(ics, /RRULE:FREQ=DAILY/);
  assert.match(ics, /BEGIN:VALARM\r\nACTION:DISPLAY/);
  assert.match(ics, /URL:https:\/\/proteodie-studio\.vercel\.app\/#\/studio\?acc=P49286/);
  assert.ok(ics.indexOf('P99999') < ics.indexOf('UID:proteodie-rappel-P49286'), 'triés par heure');
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
  assert.ok(!/Z\r\nDURATION/.test(ics), 'heure flottante, sans fuseau');
});

test('rappels : /api/rappels renvoie un calendrier à partir des seules heures', async () => {
  const { default: handler, remindersFromQuery } = await import('../api/rappels.mjs');
  assert.deepEqual(Object.keys(remindersFromQuery('P99999-0815,BAD,P49286-2560').on), ['P99999']);
  const headers = {}; let body = '';
  handler({ url: '/api/rappels?r=P49286-2130', headers: { host: 'proteodie-studio.vercel.app' } }, { setHeader: (k, v) => { headers[k] = v; }, end: (b) => { body = b; } });
  assert.match(headers['Content-Type'], /text\/calendar/);
  assert.match(body, /SUMMARY:Protéodie · Soir et nuit : Récepteur de la mélatonine MT2/);
  assert.match(body, /T213000/);
});
