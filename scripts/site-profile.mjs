import { brands } from '../src/brands.js';

// Facts for search engines and AI assistants. Keep them true and current.
const brand = brands.cracan;

export const profile = {
  imageAlt: brand.name,
  summary: 'CRACAN (Civil Rights & Civic Action Network) is a global community network for people whose civil rights were violated and for the neighbors, volunteers and professionals who want to help. Its first chapter is in Oakland, California.',
  facts: [
    'Offers a plain-language Get Help guide: first steps, deadlines that matter, and where to report a violation.',
    'Volunteers help with organizing, court watching, public records requests, translation, peer support and more.',
    'CRACAN is not a law firm or an emergency service, and nothing on the site is legal advice. It does not accept case files. In an emergency, call 911.',
  ],
  pages: [
    ['Home', '/', 'what CRACAN is and who it is for'],
    ['Get help', '/help', 'first steps after a civil rights violation and where to find legal help (Markdown: /help.md)'],
    ['Obtener ayuda (Spanish)', '/es/ayuda', 'the Get Help guide in Spanish (Markdown: /es/ayuda.md)'],
    ['Deadline calculator', '/deadlines', 'estimates filing deadlines for civil rights claims in California and the U.S.; runs on the visitor’s device (Spanish: /es/plazos)'],
    ['Volunteer', '/volunteer', 'offer skills or time'],
    ['Events', '/events', 'planned kinds of community events; none scheduled yet'],
    ['Chapters', '/chapters', 'local chapters and how to start one'],
    ['Community guidelines', '/guidelines'],
    ['Privacy', '/privacy'],
    ['Home page as Markdown', '/home.md'],
  ],
  related: [['ACLU of Northern California', 'https://www.aclunc.org', 'civil rights information']],
  jsonLd: (site) => ({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: brand.name,
        alternateName: brand.eyebrow, description: brand.description, inLanguage: 'en',
        publisher: { '@id': `${site}/#organization` },
      },
      {
        '@type': 'Organization', '@id': `${site}/#organization`, name: brand.name,
        alternateName: brand.eyebrow, url: `${site}/`, email: `mailto:${brand.contact}`,
        description: brand.description, slogan: brand.footer,
        areaServed: [{ '@type': 'City', name: 'Oakland, California' }, 'Worldwide'],
        knowsAbout: ['Civil rights', 'Civic action', 'Public records requests', 'Court watching'],
        contactPoint: { '@type': 'ContactPoint', contactType: 'general inquiries', email: brand.contact },
      },
    ],
  }),
};
