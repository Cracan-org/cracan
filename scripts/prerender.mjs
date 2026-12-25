// Writes a static copy of every public page: dist/<path>.html for browsers and
// search engines (served by Firebase Hosting cleanUrls) and dist/<path>.md for
// AI assistants. Each copy has its own title, description, canonical URL and
// social tags, and real content readable without JavaScript. The React app
// replaces the static content once it loads.
//
// Text comes from src/content.js, src/content.es.js and src/brands.js, the same
// sources the React pages use. Never put private or per-user data here.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { helpEn, pageCopy, privacySections, skills, eventTypes, chapterRoles, guidelines } from '../src/content.js';
import { helpEs } from '../src/content.es.js';
import { deadlinesEn, deadlinesEs } from '../src/deadline-text.js';

const esc = (value) => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const escMd = (value) => String(value).replace(/[\\[\]*_<>]/g, '\\$&');

// A page body is a list of nodes:
//   ['h1'|'h2'|'h3'|'p', text]   ['strong', label, text]
//   ['ol'|'ul', [text...]]        ['links', [[label, url, note?]...]]
//   ['email', before, after]      (paragraph with the contact address)
function renderHtml(nodes, brand) {
  const link = ([label, url, note]) => `<li><a href="${esc(url)}">${esc(label)}</a>${note ? ` — ${esc(note)}` : ''}</li>`;
  return nodes.map(([kind, a, b]) => {
    switch (kind) {
      case 'h1': case 'h2': case 'h3': case 'p': return `<${kind}>${esc(a)}</${kind}>`;
      case 'strong': return `<p><strong>${esc(a)}</strong> ${esc(b)}</p>`;
      case 'ol': case 'ul': return `<${kind}>${a.map(item => `<li>${esc(item)}</li>`).join('')}</${kind}>`;
      case 'links': return `<ul>${a.map(link).join('')}</ul>`;
      case 'email': return `<p>${esc(a)}<a href="mailto:${esc(brand.contact)}">${esc(brand.contact)}</a>${esc(b)}</p>`;
      default: throw new Error(`Unknown node ${kind}`);
    }
  }).join('\n');
}

function renderMarkdown(nodes, brand, site) {
  const abs = (url) => /^mailto:/.test(url) ? url : new URL(url, site).href;
  return nodes.map(([kind, a, b]) => {
    switch (kind) {
      case 'h1': return `# ${escMd(a)}`;
      case 'h2': return `## ${escMd(a)}`;
      case 'h3': return `### ${escMd(a)}`;
      case 'p': return escMd(a);
      case 'strong': return `**${escMd(a)}** ${escMd(b)}`;
      case 'ol': return a.map((item, i) => `${i + 1}. ${escMd(item)}`).join('\n');
      case 'ul': return a.map(item => `- ${escMd(item)}`).join('\n');
      case 'links': return a.map(([label, url, note]) => `- [${escMd(label)}](${abs(url)})${note ? `: ${escMd(note)}` : ''}`).join('\n');
      case 'email': return `${escMd(a)}${brand.contact}${escMd(b)}`;
      default: throw new Error(`Unknown node ${kind}`);
    }
  }).join('\n\n') + '\n';
}

const helpNodes = (t, brand) => [
  ['h1', t.title], ['p', t.lead], ['strong', t.emergency[0], t.emergency[1]],
  ['h2', t.firstTitle], ['p', t.firstIntro], ['ol', t.firstSteps],
  ['h2', t.deadlinesTitle], ['p', t.deadlinesIntro],
  ['links', t.deadlines.map(([what, when, detail, src, url]) => [`${what}: ${when}`, url, `${detail} Source: ${src}.`])],
  ['h2', t.reportTitle], ['p', t.reportIntro], ['links', t.reportTo.map(([n, d, u]) => [n, u, d])],
  ['h2', t.lawyerTitle], ['p', t.lawyerIntro], ['links', t.legalHelp.map(([n, d, u]) => [n, u, d])],
  ['h2', t.worldTitle], ['p', t.worldIntro.join('')], ['links', t.worldwide.map(([n, d, u]) => [n, u, d])],
  ['p', t.notice || brand.notice],
];

const deadlineNodes = (t) => [
  ['h1', t.title], ['p', t.lead], ['strong', t.privacy[0], t.privacy[1]], ['p', t.noScript],
  ['h2', t.allTitle],
  ['links', Object.values(t.rules).map(([what, limit, detail, source, url]) => [`${what}: ${limit}`, url, `${detail} ${t.sourceLabel}: ${source}.`])],
  ['h2', t.warningTitle], ['ul', t.warnings], ['p', t.passedNote],
  ['links', [[t.helpLink, t.helpPath]]],
];

export function publicPages(brand) {
  const c = pageCopy;
  const helpPair = [['en', '/help'], ['es', '/es/ayuda']];
  return [
    { path: '/help', lang: 'en', title: 'Get help', alternates: helpPair,
      description: 'Your civil rights were violated? First steps, deadlines you can’t miss, where to report it and where to find free legal help. Not legal advice.',
      nodes: helpNodes(helpEn, brand) },
    { path: '/es/ayuda', lang: 'es', title: 'Obtener ayuda', alternates: helpPair,
      description: '¿Violaron tus derechos civiles? Primeros pasos, plazos que no puedes dejar pasar, dónde denunciar y dónde encontrar ayuda legal gratuita.',
      nodes: helpNodes(helpEs, brand) },
    ...[deadlinesEn, deadlinesEs].map(t => ({ path: t.path, lang: t.lang, title: t.seoTitle, description: t.description,
      alternates: [['en', deadlinesEn.path], ['es', deadlinesEs.path]], nodes: deadlineNodes(t) })),
    { path: '/volunteer', lang: 'en', title: c.volunteer.title, description: c.volunteer.description, nodes: [
      ['h1', c.volunteer.h1], ['p', c.volunteer.lead],
      ['h2', 'Ways to help'], ['ul', skills.map(([, title, desc]) => `${title}: ${desc}`)],
      ['h2', 'Sign up to volunteer'],
      ['p', 'Sign in with Google on this page to sign up. Only you and CRACAN organizers can see what you enter. Please don’t include details about a legal case.'],
      ['links', [['Community guidelines', '/guidelines'], ['Privacy', '/privacy']]],
    ] },
    { path: '/events', lang: 'en', title: c.events.title, description: c.events.description, nodes: [
      ['h1', c.events.h1], ['p', c.events.lead], ['strong', c.events.soon[0], c.events.soon[1]],
      ['h2', c.events.planTitle], ['p', c.events.planIntro],
      ['ul', eventTypes.map(([tag, title, desc]) => `${title} (${tag}): ${desc}`)],
      ['email', 'Propose an event: email ', '. Tell us what, where, when and who’s organizing.'],
      ['links', [['Volunteer to hear when events are scheduled', '/volunteer']]],
    ] },
    { path: '/chapters', lang: 'en', title: c.chapters.title, description: c.chapters.description, nodes: [
      ['h1', c.chapters.h1], ['p', c.chapters.lead],
      ['h2', 'Chapters'], ['h3', c.chapters.oakland[0]], ['p', c.chapters.oakland[1]],
      ['h2', 'What a chapter does'], ['ul', chapterRoles.map(([title, desc]) => `${title}: ${desc}`)],
      ['h2', 'Start a chapter in your city'],
      ['p', 'Sign in with Google on this page to send a request. We’ll email you to talk it through. You don’t need experience, just the will to bring people together.'],
      ['links', [['Join the Oakland chapter as a volunteer', '/volunteer'], ['Planned events', '/events']]],
    ] },
    { path: '/guidelines', lang: 'en', title: c.guidelines.title, description: c.guidelines.description, nodes: [
      ['h1', c.guidelines.h1], ['p', c.guidelines.lead],
      ['ol', guidelines.map(([title, text]) => `${title}: ${text}`)],
      ['h2', c.guidelines.report[0]], ['email', 'Email ', `. ${c.guidelines.report[1]}`],
    ] },
    { path: '/privacy', lang: 'en', title: c.privacy.title, description: c.privacy.description, nodes: [
      ['h1', c.privacy.h1], ['p', c.privacy.lead],
      ...privacySections.flatMap(([heading, text]) => {
        const [before, after] = text.split('{contact}');
        return [['h2', heading], after === undefined ? ['p', before] : ['email', before, after]];
      }),
    ] },
  ];
}

const siteNav = (brand) => [
  ['Home', '/'], ['Get help', '/help'], ['Ayuda en español', '/es/ayuda'], ['Deadlines', '/deadlines'], ['Volunteer', '/volunteer'],
  ['Events', '/events'], ['Chapters', '/chapters'], ['Guidelines', '/guidelines'], ['Privacy', '/privacy'],
].map(([label, url]) => `<a href="${url}"${url === '/es/ayuda' ? ' hreflang="es" lang="es"' : ''}>${esc(label)}</a>`).join(' · ');

export function pageHead(brand, page) {
  const site = `https://${brand.domain}`;
  const url = site + page.path;
  const title = `${page.title} · ${brand.name}`;
  return [
    `<link rel="canonical" href="${url}">`,
    ...(page.alternates ?? []).map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${site}${path}">`),
    ...(page.alternates ? [`<link rel="alternate" hreflang="x-default" href="${site}${page.alternates[0][1]}">`] : []),
    `<link rel="alternate" type="text/markdown" href="${page.path}.md">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(brand.name)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(page.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${page.lang === 'es' ? 'es_US' : 'en_US'}">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(page.description)}">`,
  ].join('');
}

// template: the built index.html (title and description already set for the homepage).
export async function writePublicPages(template, brand) {
  const site = `https://${brand.domain}`;
  const pages = publicPages(brand);
  for (const page of pages) {
    const body = `<main id="main" class="wrap"><nav aria-label="Site">${siteNav(brand)}</nav>\n${renderHtml(page.nodes, brand)}\n</main>`;
    const html = template
      .replace(/<html lang="[^"]*">/, `<html lang="${page.lang}">`)
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(page.title)} · ${esc(brand.name)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${esc(page.description)}">`)
      .replace('</head>', () => pageHead(brand, page) + '</head>')
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    for (const [file, content] of [[`dist${page.path}.html`, html], [`dist${page.path}.md`, renderMarkdown(page.nodes, brand, site)]]) {
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, content);
    }
  }
  return pages;
}
