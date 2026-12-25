// Filing-deadline rules for /deadlines and /es/plazos. Everything runs in the
// visitor's browser: nothing they enter is stored or sent.
//
// Dates are {y, m, d} calendar dates, never timestamps, so time zones cannot
// move a deadline. Wherever the law could be read two ways we show the EARLIER
// date. Wording and sources for each id live in deadline-text.js. Last checked
// against those sources December 2026.

export const rules = {
  lateClaim: {years: 1},                     // Cal. Gov. Code 911.4
  govClaim: {months: 6},                     // Cal. Gov. Code 911.2
  claimLawsuit: {months: 6, from: 'denied'}, // Cal. Gov. Code 945.6
  sec1983: {years: 2},                       // 42 USC 1983 with Cal. Code Civ. Proc. 335.1
  ftcaClaim: {years: 2},                     // 28 USC 2401(b)
  ftcaLawsuit: {months: 6, from: 'denied'},  // 28 USC 2401(b)
  eeoCounselor: {days: 45},                  // federal employees and applicants
  eeoc300: {days: 300},                      // states with their own agency, such as California
  eeoc180: {days: 180},                      // the shortest EEOC limit
  crdJob: {years: 3},                        // Cal. Civil Rights Department, employment
  crdOther: {years: 1},                      // Cal. Civil Rights Department, most other cases
  hudComplaint: {years: 1},                  // 42 USC 3610
  housingLawsuit: {years: 2},                // 42 USC 3613
  stateOfficer: null,                        // depends on the state: no date we can compute
  stateBusiness: null,
};

// situation: 'government' | 'job' | 'housing' | 'business'
// place: 'california' | 'us'      federal: was it the federal government?
export function rulesFor({situation, place, federal}) {
  const ca = place === 'california';
  switch (situation) {
    case 'government':
      if (federal) return ['ftcaClaim', 'ftcaLawsuit'];
      return ca ? ['govClaim', 'claimLawsuit', 'sec1983'] : ['stateOfficer'];
    case 'job':
      if (federal) return ['eeoCounselor'];
      return ca ? ['eeoc300', 'crdJob'] : ['eeoc180'];
    case 'housing': return ca ? ['hudComplaint', 'crdOther', 'housingLawsuit'] : ['hudComplaint', 'housingLawsuit'];
    case 'business': return ca ? ['crdOther'] : ['stateBusiness'];
    default: return [];
  }
}

export const asksFederal = situation => situation === 'government' || situation === 'job';

const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const toUtc = ({y, m, d}) => Date.UTC(y, m - 1, d);
const fromUtc = ms => {const t = new Date(ms); return {y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate()};};
export const dayMs = 86_400_000;
export const daysBetween = (a, b) => Math.round((toUtc(b) - toUtc(a)) / dayMs);

// Parses the yyyy-mm-dd value of <input type="date">. Returns null for anything
// that is not a real calendar date.
export function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m) && y >= 1900 ? {y, m, d} : null;
}
export const isoDate = ({y, m, d}) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
export const today = (now = new Date()) => ({y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate()});

// Month and year limits land on the same day number. If that month is shorter
// (August 31 plus six months), use its last day, which is the earlier reading.
export function addLimit(date, {days = 0, months = 0, years = 0}) {
  if (days) return fromUtc(toUtc(date) + days * dayMs);
  const total = date.y * 12 + (date.m - 1) + months + years * 12;
  const y = Math.floor(total / 12), m = total % 12 + 1;
  return {y, m, d: Math.min(date.d, daysInMonth(y, m))};
}

export function calculate({situation, place, federal, happened, denied = null, now = today()}) {
  const items = [];
  const add = id => {
    // A denial letter means the claim was already filed.
    if (denied && (id === 'govClaim' || id === 'ftcaClaim')) return;
    const rule = rules[id];
    if (!rule) return items.push({id, date: null, daysLeft: null, status: 'unknown'});
    const start = rule.from === 'denied' ? denied : happened;
    if (!start) return; // no denial letter yet, so that clock has not started
    const date = addLimit(start, rule), daysLeft = daysBetween(now, date);
    items.push({id, date, daysLeft, status: daysLeft < 0 ? 'passed' : daysLeft <= 30 ? 'soon' : 'open'});
  };
  rulesFor({situation, place, federal}).forEach(add);
  // A missed California claim can still be rescued by asking to file late.
  if (items.some(item => item.id === 'govClaim' && item.status === 'passed')) add('lateClaim');
  return items.sort((a, b) => (a.date ? toUtc(a.date) : -1) - (b.date ? toUtc(b.date) : -1));
}

const icsEscape = text => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
// Calendar lines may be at most 75 bytes; longer ones continue on the next line.
function fold(line) {
  const out = [];
  let current = '', size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    if (size + bytes > 73) {out.push(current); current = ' '; size = 1;}
    current += char; size += bytes;
  }
  return [...out, current].join('\r\n');
}

// One all-day event per upcoming deadline, with reminders 30, 7 and 1 days
// before. Titles stay neutral because calendars are often shared.
export function calendarFile(events, {stamp = new Date()} = {}) {
  const compact = date => isoDate(date).replaceAll('-', '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CRACAN//Deadline calculator//EN', 'CALSCALE:GREGORIAN'];
  for (const {id, date, daysLeft, title, note} of events) {
    lines.push('BEGIN:VEVENT', `UID:${id}-${compact(date)}@cracan.org`,
      `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;VALUE=DATE:${compact(date)}`, `DTEND;VALUE=DATE:${compact(addLimit(date, {days: 1}))}`,
      `SUMMARY:${icsEscape(title)}`, `DESCRIPTION:${icsEscape(note)}`, 'TRANSP:TRANSPARENT');
    for (const before of [30, 7, 1]) if (daysLeft > before) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEscape(title)}`, `TRIGGER:-P${before}D`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
