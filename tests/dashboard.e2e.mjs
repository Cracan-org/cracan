import {mkdir} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const base=process.env.APP_URL||'http://127.0.0.1:4174';
const authPort=process.env.VITE_AUTH_PORT||9099;
const shots = process.env.SHOT_DIR || 'screenshots';
await mkdir(shots, {recursive:true});
const browser=await chromium.launch({executablePath: process.env.TEST_BROWSER || undefined});
await fetch(`http://127.0.0.1:${authPort}/emulator/v1/projects/demo-four-sites/accounts`,{method:'DELETE'});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const newsletterActions = [];
let newsletter = 'off';
await page.route('http://127.0.0.1:5001/demo-four-sites/us-west2/newsletterSubscription', route => {
  newsletterActions.push(route.request().postDataJSON().data.action);
  if (newsletter === 'error') return route.fulfill({status:503, json:{}});
  return route.fulfill({json:{result:{subscribed: newsletter === 'on', eligible:true, email:'dashboard-test@example.com'}}});
});
// Keep this test off the system clipboard.
await page.addInitScript(() => {
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async text => {
    if (window.blockCopy) throw new Error('Clipboard blocked');
    window.copied = text;
  }}});
});
try{
 await page.goto(base+'/dashboard');
 await page.waitForLoadState('networkidle');
 const next=page.waitForEvent('popup');
 await page.getByRole('button',{name:'Continue with Google'}).click();
 const popup=await next;await popup.waitForLoadState('networkidle');await popup.getByText('Add new account').click();
 await popup.locator('#email-input').fill('dashboard-test@example.com');
 await popup.locator('#display-name-input').fill('Test User');
 await popup.getByRole('button',{name:'Sign in with Google.com',exact:true}).click();
 await page.getByRole('heading',{name:'Hello, Test.'}).waitFor();
 const involvement = page.getByRole('region',{name:'Your involvement'});
 const share = page.getByRole('region',{name:'Share with a neighbor'});
 await expect(involvement).toContainText('Not subscribed');
 await expect(involvement).toContainText('Offer your time or skills');
 await expect(involvement).toContainText('Join a chapter');
 for (const [name, href] of Object.entries({
   Volunteer: '/volunteer', Chapters: '/chapters', Events: '/events', Newsletter: '/newsletter',
 })) {
   await expect(page.locator('.dashboard-shortcuts').getByRole('link',{name: new RegExp(name)})).toHaveAttribute('href',href);
 }
 const menuButton = page.getByRole('button',{name:'Open menu'});
 await menuButton.click();
 const drawer = page.getByRole('dialog',{name:'Dashboard menu'});
 await expect(drawer).toBeVisible();
 await expect(drawer.getByRole('link',{name:'Admin tools'})).toHaveCount(0);
 await page.keyboard.press('Escape');
 await expect(drawer).toBeHidden();
 await expect(menuButton).toBeFocused();
 for (const section of [involvement, share]) {
   await menuButton.click();
   await drawer.getByRole('link',{name:await section.getByRole('heading').innerText()}).click();
   await expect(section).toBeFocused();
 }
 for (const [language,links] of [
   ['English',[['Get help guide','/help'],['Deadline calculator','/deadlines']]],
   ['Español',[['Guía de ayuda','/es/ayuda'],['Calculadora de plazos','/es/plazos']]],
 ]) {
   await share.getByRole('button',{name:language}).click();
   for (const [title,path] of links) {
     await expect(share.getByRole('link',{name:title})).toHaveAttribute('href',path);
     const copy = share.getByRole('button',{name:'Copy link to '+title});
     await copy.click();
     await expect(copy).toContainText('Copied');
     expect(await page.evaluate(()=>window.copied)).toBe('https://cracan.org'+path);
   }
 }
 await page.evaluate(()=>{window.blockCopy=true;});
 await share.getByRole('button',{name:'Copy link to Guía de ayuda'}).click();
 await expect(share.getByLabel('Copy this link manually')).toHaveValue('https://cracan.org/es/ayuda');
 await share.getByRole('button',{name:'English'}).click();
 await expect(share.getByRole('textbox')).toHaveCount(0);

 await involvement.getByRole('link',{name:/Volunteer/}).click();
 await page.getByLabel('City and country').fill('Oakland, USA');
 await page.getByLabel('Translation',{exact:true}).check();
 await page.getByLabel('A few hours a month').check();
 await page.getByRole('button',{name:'Sign me up'}).click();
 await expect(page.getByRole('status')).toContainText('Thank you');
 await page.getByRole('link',{name:'My dashboard'}).click();
 await expect(involvement).toContainText('Signed up');
 await expect(involvement).toContainText('A few hours a month');
 await involvement.getByRole('link',{name:/Chapters/}).click();
 await page.getByLabel('City',{exact:true}).fill('Berkeley');
 await page.getByLabel('Country',{exact:true}).fill('USA');
 await page.getByLabel('Why does your city need a chapter?').fill('Organize community events.');
 await page.getByRole('button',{name:'Send my request'}).click();
 await expect(page.getByRole('status')).toContainText('Thank you');
 newsletter = 'error';
 await page.getByRole('link',{name:'My dashboard'}).click();
 await expect(involvement).toContainText('Status unavailable');
 await expect(involvement).toContainText('Submitted');
 await expect(involvement).toContainText('Signed up');
 newsletter = 'on';
 await involvement.getByRole('button',{name:'Refresh involvement'}).click();
 await expect(involvement).toContainText('Subscribed');
 expect(new Set(newsletterActions)).toEqual(new Set(['status']));

 await menuButton.click();
 await drawer.getByRole('link',{name:'Profile & account'}).click();
 await expect(drawer).toBeHidden();
 await expect(page.locator('#dashboard-profile')).toBeFocused();
 await page.evaluate(() => window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
 await expect.poll(async () => (await page.locator('.site-header').boundingBox())?.y).toBe(0);
 await page.getByLabel('Display name',{exact:true}).fill('Alex Rivera');
 await page.getByLabel('What would you like to explore?').fill('Explore community resources');
 await page.getByRole('button',{name:'Save profile',exact:true}).click();
 await page.getByRole('status').filter({hasText:'Saved to your account.'}).waitFor();
 await expect(page.getByRole('heading',{name:'Hello, Alex.'})).toBeVisible();
 await page.getByLabel('What would you like to explore?').fill('Unsubmitted draft');
 await page.getByRole('button',{name:'Save Get help now',exact:true}).click();
 await expect(page.getByRole('button',{name:'Unsave Get help now',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByLabel('What would you like to explore?')).toHaveValue('Unsubmitted draft');
 await page.getByRole('link',{name:/Saved resources/}).click();
 await expect(page.getByRole('button',{name:'Saved (1)',exact:true})).toHaveAttribute('aria-pressed','true');
 const resources = page.getByRole('region',{name:'Your resources',exact:true});
 await expect(resources.getByRole('article')).toHaveCount(1);
 await expect(resources.getByRole('link',{name:'Get help now'})).toBeVisible();
 await page.reload();
 await expect(page.getByLabel('Display name',{exact:true})).toHaveValue('Alex Rivera');
 await expect(page.getByLabel('What would you like to explore?')).toHaveValue('Explore community resources');
 await expect(page.getByRole('button',{name:'Unsave Get help now',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(involvement).toContainText('Subscribed');
 await expect(involvement).toContainText('Signed up');
 await expect(involvement).toContainText('Submitted');
 await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
 await page.screenshot({path:shots+'/dashboard-tested.png',fullPage:true});
 for (const width of [1100,1024,1001,820,768,320,375,390]) {
   await page.setViewportSize({width,height:844});
   await share.getByRole('button',{name:'Español'}).click();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth), 'dashboard width at '+width).toBeLessThanOrEqual(width);
 }
 await page.mouse.move(0,0);
 await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
 await page.screenshot({path:shots+'/dashboard-mobile.png',fullPage:true});
 await menuButton.click();
 await expect(drawer).toBeVisible();
 await expect.poll(async () => Math.round((await drawer.boundingBox())?.x ?? -1000)).toBe(0);
 await drawer.getByRole('button',{name:'Close menu'}).click();
 await expect(drawer).toBeHidden();
 await page.evaluate(() => window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
 await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
 await expect.poll(async () => (await page.locator('.site-header').boundingBox())?.y).toBe(0);
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Dashboard overflows mobile viewport');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Clear my dashboard data'}).click();
 await page.getByRole('status').filter({hasText:'Dashboard data cleared.'}).waitFor();
 await page.reload();await expect(page.getByLabel('What would you like to explore?')).toHaveValue('');
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
 await page.waitForURL(base+'/');
 await page.goto(base+'/dashboard');await page.getByRole('heading',{name:'Welcome back.'}).waitFor();
 console.log('PASS: dashboard sign-in, participation, subscription status and retry, bilingual links and manual copy, profile draft isolation, bookmarks, drawer, responsive layouts, clear data, sign-out. Demo data only.');
}finally{await browser.close();}
