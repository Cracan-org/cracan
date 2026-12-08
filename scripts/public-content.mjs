import { writeFile } from 'node:fs/promises';

const escapeHtml = (value) => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const escapeMarkdown = (value) => value.replace(/[\\[]*_<>]/g, '\\$&');
const markdown = (destination) => ({ source: destination, headers: [
  { key: 'Content-Type', value: 'text/markdown; charset=utf-8' },
] });

export async function writePublicContent(html, brand, help = null) {
  const site = `https://${brand.domain}`;
  const alternate = '<link rel="alternate" type="text/markdown" href="/home.md">';
  const heading = brand.title.join(' ');
  const links = brand.resources.map(([, label, , url]) => [label, url]);
  const linkList = (items) => items.map(([label, url]) =>
    `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`).join('');

  const homepage = `<main id="main" class="wrap">
    <p>${escapeHtml(brand.name)}</p>
    <h1>${escapeHtml(heading)}</h1>
    <p>${escapeHtml(brand.description)}</p>
    <section id="about"><h2>${escapeHtml(brand.heading)}</h2><p>${escapeHtml(brand.about)}</p></section>
    <nav aria-label="Main navigation"><a href="#events">Events</a></nav>
    <section id="events"><h2>Community events</h2><p>No events are listed right now.</p><a href="/volunteer">Volunteer for food handouts and neighborhood cleanups</a></section>
    <h2>Public resources</h2><ul>${linkList(links)}</ul>
    ${brand.notice ? `<p>${escapeHtml(brand.notice)}</p>` : ''}
  </main>`;
  const writePage = (path, content, metadata = '') =>
    writeFile(`dist/${path}`, html.replace('</head>', () => metadata + '</head>')
      .replace('<div id="root"></div>', () => `<div id="root">${content}</div>`));

  await writeFile('dist/app-shell.html', html);
  await writePage('index.html', homepage, alternate);
  await writeFile('dist/home.md', [
    `# ${escapeMarkdown(brand.name)}`, '', escapeMarkdown(heading), '',
    escapeMarkdown(brand.description), '', escapeMarkdown(brand.about), '',
    ...(brand.notice ? [escapeMarkdown(brand.notice), ''] : []),
    '## Public resources', '',
    ...links.map(([label, url]) => `- [${escapeMarkdown(label)}](${new URL(url, site).href})`), '',
  ].join('\n'));

  if (help) {
    await writePage('public-help.html', `<main id="main" class="wrap">
      <p><a href="/">${escapeHtml(brand.name)}</a></p>
      <h1>Get help</h1>
      <p>${escapeHtml(brand.notice)}</p>
      <h2>First steps</h2><ol>${help.firstSteps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
      <h2>Find legal help</h2><ul>${linkList(help.legalHelp.map(([name, , url]) => [name, url]))}</ul>
    </main>`);
  }
}

export const publicHeaders = [
  { source: '/', headers: [{ key: 'Link', value: '</home.md>; rel="alternate"; type="text/markdown"' }] },
  markdown('/home.md'),
];
