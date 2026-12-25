import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { brands } from '../src/brands.js';
import { helpEn } from '../src/content.js';

const escHtml = (value) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const brand = brands.cracan;
let origin = process.env.PRODUCTION_CHECK === '1' ? `https://${brand.domain}` : null;
if (!origin) {
  const hub = process.env.FIREBASE_EMULATOR_HUB;
  assert.ok(hub, 'Run through npm run test:hosting');
  const emulators = await fetch(`http://${hub}/emulators`).then(response => response.json());
  origin = `http://127.0.0.1:${emulators.hosting.port}`;
}
const request = (path, options) => fetch(origin + path, { ...options, signal: AbortSignal.timeout(10000) });

test('Hosting release identifies the built commit', async () => {
  const response = await request('/version.txt');
  assert.equal(response.status, 200);
  assert.equal(await response.text(), execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }));
});

test('homepage exposes public content without JavaScript and links its Markdown alternate', async () => {
  const response = await request('/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/html/i);
  assert.equal(response.headers.get('link'), '</home.md>; rel="alternate"; type="text/markdown"');
  const html = await response.text();
  assert.ok(html.includes(`<h1>${brand.title.join(' ').replaceAll("'", "&#39;")}</h1>`));
  assert.ok(html.includes(brand.description));
  assert.match(html, /href="#events"/);
  assert.match(html, /id="events"><h2>Community events/);
  assert.ok(html.includes('<link rel="alternate" type="text/markdown" href="/home.md">'));

  const alternate = await request('/home.md');
  assert.equal(alternate.status, 200);
  assert.match(alternate.headers.get('content-type'), /^text\/markdown(?:;|$)/i);
  const md = await alternate.text();
  assert.ok(md.startsWith(`# ${brand.name}\n`));
  assert.ok(md.includes(brand.description));

  const htmlAgain = await request('/', { headers: { Accept: 'text/markdown' } });
  assert.match(htmlAgain.headers.get('content-type'), /^text\/html/i);
});

test('unknown discovery and asset URLs return 404 while app deep links load', async () => {
  for (const path of ['/.well-known/api-catalog', '/.well-known/unimplemented.json', '/assets/missing.js', '/unknown-page']) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
    assert.doesNotMatch(await response.text(), /id="root"/, path);
  }
  const app = await readFile('dist/app-shell.html', 'utf8');
  assert.match(app, /<meta name="robots" content="noindex">/);
  for (const path of ['/dashboard', '/newsletter']) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex', path);
    assert.equal(await response.text(), app, path);
  }
});

test('robots exclusions and canonical sitemap still work', async () => {
  const response = await request('/robots.txt');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/plain/i);
  const robots = await response.text();
  // Private routes use noindex, which crawlers must be allowed to fetch to see.
  assert.doesNotMatch(robots, /^Disallow: \/(dashboard|newsletter)/m);
  assert.match(robots, /^Content-Signal: search=yes, ai-input=yes, ai-train=yes$/m);
  assert.ok(robots.includes(`Sitemap: https://${brand.domain}/sitemap.xml`));
  const sitemap = await request('/sitemap.xml');
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  assert.ok(xml.includes(`<loc>https://${brand.domain}/</loc>`));
  assert.doesNotMatch(xml, /\/dashboard|\/newsletter/);
});

test('public help is readable on direct requests without JavaScript', async () => {
  const response = await request('/help');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.ok(html.includes(`<h1>${escHtml(helpEn.title)}</h1>`));
  assert.ok(html.includes(escHtml(helpEn.firstSteps[0])));
  assert.ok(html.includes(escHtml(helpEn.lawyerTitle)));
});

// Every indexable page in the sitemap must be its own document: unique title,
// description and content, exactly one self-referencing canonical, a Markdown
// alternate, and one URL form (no trailing slash, no .html).
test('every sitemap URL is a unique, prerendered page with its own canonical', async () => {
  const xml = await (await request('/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.ok(urls.length >= 8, 'sitemap lists the public pages');
  const seen = { title: new Set(), description: new Set(), h1: new Set() };
  for (const url of urls) {
    const path = new URL(url).pathname;
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), /^text\/html/i, path);
    assert.equal(response.headers.get('x-robots-tag'), null, path);
    const html = await response.text();
    const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)].map(m => m[1]);
    assert.deepEqual(canonicals, [url], `${path} canonical`);
    assert.doesNotMatch(html, /name="robots" content="noindex"/, path);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    const h1 = html.match(/<h1>([^<]+)/)?.[1];
    for (const [key, value] of Object.entries({ title, description, h1 })) {
      assert.ok(value, `${path} ${key}`);
      assert.ok(!seen[key].has(value), `${path} duplicate ${key}: ${value}`);
      seen[key].add(value);
    }
    if (path === '/') continue;
    assert.match(html, /<meta property="og:url" content="[^"]+">/, path);
    assert.ok(html.includes(`<meta property="og:url" content="${url}">`), `${path} og:url`);
    const md = await request(`${path}.md`);
    assert.equal(md.status, 200, `${path}.md`);
    assert.match(md.headers.get('content-type'), /^text\/markdown/i, `${path}.md`);
    assert.equal(response.headers.get('link'), `<${path}.md>; rel="alternate"; type="text/markdown"`, path);
    for (const variant of [`${path}/`, `${path}.html`]) {
      const redirect = await request(variant, { redirect: 'manual' });
      assert.equal(redirect.status, 301, variant);
      assert.equal(new URL(redirect.headers.get('location'), origin).pathname, path, variant);
    }
  }
});

test('English and Spanish pages are reciprocal translations', async () => {
  const site = `https://${brand.domain}`;
  for (const [en, es] of [['/help', '/es/ayuda'], ['/deadlines', '/es/plazos']]) for (const [path, lang] of [[en, 'en'], [es, 'es']]) {
    const html = await (await request(path)).text();
    assert.ok(html.includes(`<html lang="${lang}">`), path);
    assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${site}${en}">`), path);
    assert.ok(html.includes(`<link rel="alternate" hreflang="es" href="${site}${es}">`), path);
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${site}${en}">`), path);
  }
});

test('security.txt is served as plain text with the approved reporting channels', async () => {
  const path = '/.well-known/security.txt';
  const response = await request(path);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/plain;\s*charset=utf-8$/i);
  const body = await response.text();
  const source = await readFile('public/.well-known/security.txt', 'utf8');
  assert.equal(body, source);
  assert.ok(body.includes('Contact: https://mailxto.com/zdhn3fit2a\n'));
  assert.ok(body.includes('Contact: https://flowcrypt.com/me/w3develops\n'));
  assert.ok(body.includes(`Canonical: https://${brand.domain}${path}\n`));
  const expiry = Date.parse(body.match(/^Expires: (.+)$/m)?.[1]);
  assert.ok(expiry > Date.now(), 'Renew the disclosure file before it expires');
  assert.ok(expiry - Date.now() < 366 * 24 * 60 * 60 * 1000, 'Expiry must be less than one year away');
});

test('homepage carries canonical, social and JSON-LD metadata, and llms.txt summarizes the site', async () => {
  const html = await (await request('/')).text();
  assert.ok(html.includes(`<link rel="canonical" href="https://${brand.domain}/">`));
  assert.match(html, /<meta property="og:title" content="[^"]+">/);
  assert.match(html, /<meta name="twitter:card" content="summary(?:_large_image)?">/);
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ld, 'JSON-LD block missing');
  const graph = JSON.parse(ld[1])['@graph'];
  assert.ok(graph.some(node => node['@type'] === 'WebSite' && node.url === `https://${brand.domain}/`));
  const shell = await readFile('dist/app-shell.html', 'utf8');
  assert.doesNotMatch(shell, /rel="canonical"/);

  const llms = await request('/llms.txt');
  assert.equal(llms.status, 200);
  assert.match(llms.headers.get('content-type'), /^text\/plain/i);
  const text = await llms.text();
  assert.ok(text.startsWith(`# ${brand.name}\n\n> `));
  assert.ok(text.includes(`https://${brand.domain}/`));
});
