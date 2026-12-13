import {chromium, expect} from '@playwright/test';
// Chapter request flow against the emulators. Demo data only.
const base = process.env.APP_URL || 'http://127.0.0.1:4174';
const authPort = process.env.VITE_AUTH_PORT || 9099;
await fetch(`http://127.0.0.1:${authPort}/emulator/v1/projects/demo-four-sites/accounts`, {method: 'DELETE'});
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1280, height: 1000}});
const errors = []; page.on('pageerror', e => errors.push(e.message));
try {
  await page.goto(base + '/chapters');
  await page.getByRole('heading', {name: 'Oakland, California, USA'}).waitFor();
  await page.waitForLoadState('networkidle'); // let Firebase finish loading its sign-in frame
  const next = page.waitForEvent('popup');
  await page.getByRole('button', {name: 'Continue with Google'}).click();
  const popup = await next; await popup.waitForLoadState('networkidle');
  await popup.getByText('Add new account').click();
  await popup.locator('#email-input').fill('chapter-test@example.com');
  await popup.locator('#display-name-input').fill('Chapter Tester');
  await popup.getByRole('button', {name: 'Sign in with Google.com', exact: true}).click();
  await page.waitForURL(base + '/chapters');
  await expect(page.getByLabel('Your name')).toHaveValue('Chapter Tester');
  await page.getByLabel('City', {exact: true}).fill('Lagos');
  await page.getByLabel('Country', {exact: true}).fill('Nigeria');
  await page.getByLabel('Why does your city need a chapter?').fill('People need support after police abuse.');
  await page.getByRole('button', {name: 'Send my request'}).click();
  await page.getByRole('status').filter({hasText: 'Thank you'}).waitFor();
  await page.reload();
  await expect(page.getByLabel('City', {exact: true})).toHaveValue('Lagos');
  await page.getByLabel(/organizing experience/).fill('Ran tenant meetings');
  await page.getByRole('button', {name: 'Update my request'}).click();
  await page.getByRole('status').filter({hasText: 'updated'}).waitFor();
  page.once('dialog', d => d.accept());
  await page.getByRole('button', {name: 'Withdraw my request'}).click();
  await page.getByRole('status').filter({hasText: 'withdrawn'}).waitFor();
  await page.reload();
  await expect(page.getByRole('button', {name: 'Send my request'})).toBeVisible();
  await page.setViewportSize({width: 390, height: 844});
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('Chapters page overflows on mobile');
  if (errors.length) throw Error(errors.join('\n'));
  console.log('PASS: sign in, request, reload persistence, update, withdraw, mobile layout.');
} finally {await browser.close();}
