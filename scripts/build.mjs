import { execFileSync } from 'node:child_process';
import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { brands } from '../src/brands.js';
import { publicHeaders, writePublicContent } from './public-content.mjs';
import { llmsTxt, seoHead } from './seo.mjs';
import { profile } from './site-profile.mjs';
import { writePublicPages } from './prerender.mjs';

// Builds the CRACAN site into dist/ and writes firebase.json for it.
const key = 'cracan';
const brand = brands[key];
const config = JSON.parse(await readFile(`config/${key}.json`, 'utf8'));
if (config.projectId !== brand.project) throw new Error(`Wrong Firebase project for ${key}`);
await build({ define: { __SITE__: JSON.stringify(key), __FIREBASE__: JSON.stringify(config) }, build: { outDir: 'dist', emptyOutDir: true } });

const htmlPath = 'dist/index.html';
let html = await readFile(htmlPath, 'utf8');
html = html
  .replace('<title>A new beginning</title>', `<title>${brand.name} — ${brand.eyebrow.replaceAll('&', '&amp;')}</title>`)
  .replace('A new place for ideas, community, and meaningful action.', brand.description);
await writePublicContent(html, brand);
// Static, indexable copies of every other public page (see scripts/prerender.mjs).
const publicPageList = await writePublicPages(html, brand);

// Canonical, social cards and JSON-LD go on the public homepage only, not the app shell.
const homepage = await readFile('dist/index.html', 'utf8');
await writeFile('dist/index.html', homepage.replace('</head>', () => seoHead(brand, profile) + '</head>'));

// Real robots.txt and sitemap (otherwise the SPA rewrite serves index.html for them).
const site = `https://${brand.domain}`;
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\n\nSitemap: ${site}/sitemap.xml\n`);
// Private routes are kept out of search by noindex (meta tag and X-Robots-Tag), not robots.txt,
// so crawlers can see the directive.
const priority = { '/help': '0.9', '/es/ayuda': '0.9', '/deadlines': '0.9', '/es/plazos': '0.9', '/volunteer': '0.8', '/events': '0.7', '/chapters': '0.7', '/guidelines': '0.5', '/privacy': '0.3' };
const pages = [['/', '1.0'], ...publicPageList.map(({ path }) => [path, priority[path] ?? '0.5'])];
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' });
await writeFile('dist/version.txt', revision);
await writeFile('dist/llms.txt', llmsTxt(brand, profile));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([p, pr]) => `  <url><loc>${site}${p}</loc><changefreq>monthly</changefreq><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);

await writeFile('firebase.json', JSON.stringify({
  hosting: {
    site: brand.project, public: 'dist', ignore: ['**/.!(well-known)', '**/.!(well-known)/**', '.well-known/!(security.txt)', '.well-known/!(security.txt)/**'],
    // Public pages are real files (dist/help.html …) served at /help by cleanUrls.
    // Trailing slashes and .html URLs redirect to the one canonical form.
    cleanUrls: true,
    trailingSlash: false,
    rewrites: ['/dashboard', '/newsletter'].map(path => ({ source: path, destination: '/app-shell.html' })),
    headers: [
      ...publicHeaders,
      ...publicPageList.map(({ path }) => ({ source: path, headers: [
        { key: 'Link', value: `<${path}.md>; rel="alternate"; type="text/markdown"` },
      ] })),
      { source: '**/*.md', headers: [{ key: 'Content-Type', value: 'text/markdown; charset=utf-8' }] },
      ...['/dashboard', '/newsletter', '/app-shell'].map(source => ({ source, headers: [
        { key: 'X-Robots-Tag', value: 'noindex' },
      ] })),
      { source: '/.well-known/security.txt', headers: [
        { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
      ] },
      { source: '**', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        { key: 'Content-Security-Policy', value: `default-src 'self'; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://apis.google.com https://www.gstatic.com https://www.google.com/recaptcha/; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://cloudflareinsights.com/cdn-cgi/rum https://*.googleapis.com https://www.google.com/recaptcha/ https://*.firebaseio.com wss://*.firebaseio.com https://us-west2-${brand.project}.cloudfunctions.net; frame-src https://*.firebaseapp.com https://accounts.google.com https://apis.google.com https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'` },
      ] },
      { source: '/assets/**', headers: [{ key: 'Cache-Control', value: 'public,max-age=31536000,immutable' }] },
    ],
  },
  firestore: { rules: 'firestore.rules' },
  auth: { providers: { googleSignIn: {
    oAuthBrandDisplayName: brand.name, supportEmail: 'w3develops@gmail.com',
    authorizedRedirectUris: [
      `https://${brand.project}.firebaseapp.com/__/auth/handler`,
      `https://${brand.project}.web.app/__/auth/handler`,
      `https://${brand.domain}/__/auth/handler`,
      `https://www.${brand.domain}/__/auth/handler`,
    ],
  } } },
  emulators: { firestore: { host: '127.0.0.1', port: 8080 }, auth: { host: '127.0.0.1', port: 9099 }, ui: { enabled: false }, singleProjectMode: true },
}, null, 2) + '\n');
