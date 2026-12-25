import { readFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
// Deadline calculator in a real browser. Serve a build at APP_URL first, for
// example with: npx vite preview --port 4173
const base = process.env.APP_URL || 'http://127.0.0.1:4173';
const shots = process.env.SHOT_DIR;
const browser = await chromium.launch({ executablePath: process.env.TEST_BROWSER || undefined });
const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, acceptDownloads: true, timezoneId: 'America/Los_Angeles' });
const page = await context.newPage();
// 11:30 p.m. Pacific is already the next day in UTC. Counting must follow the local day.
await page.clock.setFixedTime(new Date('2026-01-10T23:30:00-08:00'));
const errors = [], requests = [];
page.on('pageerror', e => errors.push(e.message));
page.on('request', r => requests.push(`${r.method()} ${r.url()} ${r.postData() ?? ''}`));
const pick = name => page.getByRole('radio', { name }).check();
const results = page.locator('.result');
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
try {
  await page.goto(base + '/help');
  await page.getByRole('link', { name: 'Work out my deadlines' }).click();
  await expect(page).toHaveURL(base + '/deadlines');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How long do you have to file?');
  await page.waitForLoadState('networkidle');
  requests.length = 0;

  await pick(/Police or another government agency/);
  await pick('California');
  await pick('City, county or state');
  await page.getByLabel('When did it happen?').fill('2025-07-20');
  await expect(results).toHaveCount(2);
  await expect(results.nth(0)).toContainText('January 20, 2026');
  await expect(results.nth(0)).toContainText('10 days left');
  await expect(results.nth(1)).toContainText('July 20, 2027');
  if (shots) await page.screenshot({ path: `${shots}/deadlines-desktop.png`, fullPage: true });

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Add upcoming dates' }).click()]);
  const ics = await readFile(await download.path(), 'utf8');
  if (download.suggestedFilename() !== 'deadlines.ics' || !ics.includes('DTSTART;VALUE=DATE:20260120') || ics.match(/BEGIN:VEVENT/g).length !== 2) throw Error('Calendar file is wrong');

  await page.getByLabel(/letter denying your claim/).fill('2025-12-01');
  await expect(results.nth(0)).toContainText('Sue after the agency denied your claim');
  await expect(results.nth(0)).toContainText('June 1, 2026');
  await page.getByLabel(/letter denying your claim/).fill('');

  await page.getByLabel('When did it happen?').fill('2025-02-01');
  await expect(results.filter({ hasText: 'This date has passed' })).toHaveCount(1);
  await expect(results.filter({ hasText: 'accept a late claim' })).toContainText('February 1, 2026');
  await expect(page.getByText('Don’t give up because a date has passed')).toBeVisible();

  await page.getByLabel('When did it happen?').fill('2027-02-01');
  await expect(page.getByRole('alert')).toContainText('in the future');
  await expect(results).toHaveCount(0);

  await page.getByLabel('When did it happen?').fill('2026-01-10');
  await pick('Another U.S. state or territory');
  await expect(results).toContainText(['Depends on your state']);
  await pick('Outside the U.S.');
  await expect(results).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'See international resources' })).toBeVisible();

  // Nothing entered may leave the device or stay behind.
  const leaked = requests.filter(r => /2025-0[27]|2025-12|2026-01|government|california/i.test(r));
  if (leaked.length) throw Error('Answers were sent: ' + leaked.join('\n'));
  if (page.url() !== base + '/deadlines') throw Error('Answers reached the address bar');
  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
  if (/2025-|2026-|government/.test(stored)) throw Error('Answers were stored: ' + stored);

  await page.getByRole('link', { name: 'Leer en español' }).click();
  await expect(page).toHaveURL(base + '/es/plazos');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await pick(/Me discriminaron en el trabajo/);
  await pick('California');
  await pick('El gobierno federal');
  await page.getByLabel('¿Cuándo pasó?').fill('2026-01-01');
  await expect(results).toContainText(['15 de febrero de 2026']);
  await expect(results).toContainText(['Quedan 36 días']);

  await page.setViewportSize({ width: 390, height: 844 });
  if (await overflow()) throw Error('Spanish page overflows on phones');
  await page.goto(base + '/deadlines');
  await pick(/in housing/);
  await pick('California');
  await page.getByLabel('When did it happen?').fill('2024-12-20');
  await expect(results).toHaveCount(3);
  if (await overflow()) throw Error('Page overflows on phones');
  if (shots) await page.screenshot({ path: `${shots}/deadlines-mobile.png`, fullPage: true });
  await page.getByRole('link', { name: 'Find legal help' }).click();
  await expect(page).toHaveURL(base + '/help');
  if (errors.length) throw Error(errors.join('\n'));
  console.log('PASS: dates, denial letter, late claim, calendar file, privacy, Spanish, phone layout.');
} finally { await browser.close(); }
