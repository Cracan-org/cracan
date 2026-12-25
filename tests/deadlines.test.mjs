import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addLimit, calculate, calendarFile, daysBetween, isoDate, parseDate, rules, rulesFor, today } from '../src/deadlines.js';
import { deadlinesEn, deadlinesEs } from '../src/deadline-text.js';

const on = parseDate;
const run = (options) => Object.fromEntries(calculate({ now: on('2026-01-10'), federal: false, ...options, happened: on(options.happened), denied: options.denied ? on(options.denied) : null })
  .map(item => [item.id, item.date ? `${isoDate(item.date)} ${item.status}` : item.status]));

test('dates: real calendar dates only, and short months use the earlier day', () => {
  for (const bad of ['', null, undefined, '2026-02-30', '2025-02-29', '2026-13-01', '2026-00-10', '0026-01-01', '01/02/2026']) assert.equal(parseDate(bad), null, String(bad));
  const add = (from, limit) => isoDate(addLimit(on(from), limit));
  assert.equal(add('2026-01-15', { months: 6 }), '2026-07-15');
  assert.equal(add('2025-08-31', { months: 6 }), '2026-02-28');
  assert.equal(add('2023-08-31', { months: 6 }), '2024-02-29');
  assert.equal(add('2025-07-10', { months: 6 }), '2026-01-10');
  assert.equal(add('2024-02-29', { years: 1 }), '2025-02-28');
  assert.equal(add('2024-02-29', { years: 2 }), '2026-02-28');
  assert.equal(add('2025-12-31', { days: 45 }), '2026-02-14');
  assert.equal(add('2026-01-01', { days: 300 }), '2026-10-28');
  assert.equal(add('2026-01-01', { days: 180 }), '2026-06-30');
  assert.equal(daysBetween(on('2026-03-07'), on('2026-03-09')), 2, 'daylight saving change does not lose a day');
  assert.equal(isoDate(today(new Date(2026, 0, 5, 23, 59))), '2026-01-05', 'uses the local calendar day');
});

test('California police: 6-month claim, 2-year federal lawsuit', () => {
  assert.deepEqual(run({ situation: 'government', place: 'california', happened: '2025-12-01' }), {
    govClaim: '2026-06-01 open', sec1983: '2027-12-01 open',
  });
});

test('California police: a missed claim shows the late-claim route until 1 year', () => {
  assert.deepEqual(run({ situation: 'government', place: 'california', happened: '2025-03-01' }), {
    govClaim: '2025-09-01 passed', lateClaim: '2026-03-01 open', sec1983: '2027-03-01 open',
  });
  assert.equal(run({ situation: 'government', place: 'california', happened: '2024-06-01' }).lateClaim, '2025-06-01 passed');
});

test('a denial letter starts the 6-month lawsuit clock and drops the claim that was already filed', () => {
  assert.deepEqual(run({ situation: 'government', place: 'california', happened: '2025-03-01', denied: '2025-10-05' }), {
    claimLawsuit: '2026-04-05 open', sec1983: '2027-03-01 open',
  });
  assert.deepEqual(run({ situation: 'government', place: 'us', federal: true, happened: '2024-01-20', denied: '2025-07-15' }), {
    ftcaLawsuit: '2026-01-15 soon',
  });
});

test('jobs, housing and businesses use the right agency limits', () => {
  assert.deepEqual(run({ situation: 'job', place: 'california', happened: '2026-01-01' }), { eeoc300: '2026-10-28 open', crdJob: '2029-01-01 open' });
  assert.deepEqual(run({ situation: 'job', place: 'us', happened: '2026-01-01' }), { eeoc180: '2026-06-30 open' });
  for (const place of ['california', 'us']) assert.deepEqual(run({ situation: 'job', place, federal: true, happened: '2026-01-01' }), { eeoCounselor: '2026-02-15 open' });
  assert.deepEqual(run({ situation: 'housing', place: 'california', happened: '2025-02-01' }), { hudComplaint: '2026-02-01 soon', crdOther: '2026-02-01 soon', housingLawsuit: '2027-02-01 open' });
  assert.deepEqual(run({ situation: 'housing', place: 'us', happened: '2025-02-01' }), { hudComplaint: '2026-02-01 soon', housingLawsuit: '2027-02-01 open' });
  assert.deepEqual(run({ situation: 'business', place: 'california', happened: '2025-02-01' }), { crdOther: '2026-02-01 soon' });
});

test('never invents a date where the limit depends on the state', () => {
  assert.deepEqual(run({ situation: 'government', place: 'us', happened: '2025-12-01' }), { stateOfficer: 'unknown' });
  assert.deepEqual(run({ situation: 'business', place: 'us', happened: '2025-12-01' }), { stateBusiness: 'unknown' });
});

test('the last day still counts, the next day does not', () => {
  const status = now => calculate({ situation: 'business', place: 'california', happened: on('2025-05-05'), now: on(now) })[0];
  assert.deepEqual([status('2026-05-05').daysLeft, status('2026-05-05').status], [0, 'soon']);
  assert.deepEqual([status('2026-05-06').daysLeft, status('2026-05-06').status], [-1, 'passed']);
  assert.equal(status('2026-04-04').status, 'open');
  assert.equal(status('2026-04-05').status, 'soon');
});

test('results are soonest first, and every rule has English and Spanish wording', () => {
  const used = new Set(['lateClaim']);
  for (const situation of ['government', 'job', 'housing', 'business']) for (const place of ['california', 'us']) for (const federal of [true, false]) {
    rulesFor({ situation, place, federal }).forEach(id => used.add(id));
    const dates = calculate({ situation, place, federal, happened: on('2025-04-30'), denied: on('2025-06-30'), now: on('2026-01-10') }).filter(i => i.date).map(i => isoDate(i.date));
    assert.deepEqual(dates, [...dates].sort());
  }
  assert.deepEqual([...used].sort(), Object.keys(rules).sort(), 'every rule is reachable');
  for (const t of [deadlinesEn, deadlinesEs]) {
    assert.deepEqual(Object.keys(t.rules).sort(), Object.keys(rules).sort(), t.lang);
    for (const [id, entry] of Object.entries(t.rules)) {
      assert.equal(entry.length, 5, `${t.lang} ${id}`);
      assert.ok(entry.every(Boolean) && entry[4].startsWith('https://'), `${t.lang} ${id}`);
    }
  }
  assert.deepEqual(Object.keys(deadlinesEn).sort(), Object.keys(deadlinesEs).sort());
  // The stated limit must match the number the calculator uses, in both languages.
  for (const [id, rule] of Object.entries(rules)) if (rule) {
    const n = String(rule.days ?? rule.months ?? rule.years);
    for (const t of [deadlinesEn, deadlinesEs]) assert.match(t.rules[id][1], new RegExp(`\\b${n}\\b`), `${t.lang} ${id}`);
  }
});

test('calendar file is valid, neutral, and only reminds in the future', () => {
  const file = calendarFile([
    { id: 'govClaim', date: on('2026-06-01'), daysLeft: 142, title: deadlinesEn.calendarTitle, note: 'File a claim; city, county, or state\nConfirm with a lawyer. ' + 'ñ'.repeat(80) },
    { id: 'crdOther', date: on('2026-12-31'), daysLeft: 5, title: deadlinesEs.calendarTitle, note: 'x' },
  ], { stamp: new Date('2026-01-10T12:00:00.000Z') });
  assert.ok(file.startsWith('BEGIN:VCALENDAR\r\n') && file.endsWith('END:VCALENDAR\r\n'));
  assert.ok(!/[^\r]\n/.test(file), 'CRLF line endings');
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  const flat = file.replaceAll('\r\n ', '');
  assert.ok(flat.includes('DTSTART;VALUE=DATE:20260601') && flat.includes('DTEND;VALUE=DATE:20260602'));
  assert.ok(flat.includes('DTEND;VALUE=DATE:20270101'), 'year rollover');
  assert.ok(flat.includes('DTSTAMP:20260110T120000Z'));
  assert.ok(flat.includes('File a claim\\; city\\, county\\, or state\\nConfirm'));
  assert.equal(flat.match(/TRIGGER/g).length, 4, '30, 7 and 1 days, then only 1 day');
  assert.doesNotMatch(flat.match(/SUMMARY:.*/g).join(), /police|claim|rights|policía|derechos/i);
});
