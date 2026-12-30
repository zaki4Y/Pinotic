// Post-build step: generates static HTML entry points for product and legal
// pages (each with its own title, meta tags, OpenGraph image and JSON-LD),
// plus sitemap.xml and robots.txt using SITE_URL from src/config.ts.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRODUCTS } from '../src/data/products.ts';
import { LEGAL_DOCS } from '../src/legal.ts';
import { SITE_URL } from '../src/config.ts';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, 'dist');
const HOME_URL = `${SITE_URL}/`;

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

function replaceOnce(html, regex, replacement, label) {
  if (!regex.test(html)) {
    throw new Error(`[prerender] Could not find ${label} in dist/index.html`);
  }
  return html.replace(regex, replacement);
}

function replaceMeta(html, attr, key, value) {
  const regex = new RegExp(
    `<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`
  );
  return replaceOnce(
    html,
    regex,
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`,
    `meta ${attr}="${key}"`
  );
}

function replaceTitle(html, title) {
  return replaceOnce(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(title)}</title>`,
    '<title>'
  );
}

function replaceCanonical(html, url) {
  return replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    'canonical link'
  );
}

function replacePreload(html, imagePath) {
  const regex =
    /<link\s+rel="preload"\s+as="image"\s+href="[^"]*"\s+type="image\/webp"\s+fetchpriority="high"\s*\/>\s*/;
  if (imagePath === null) {
    return replaceOnce(html, regex, '', 'hero preload link');
  }
  const ext = imagePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/webp';
  return replaceOnce(
    html,
    regex,
    `<link rel="preload" as="image" href="${escapeHtml(imagePath)}" type="${ext}" fetchpriority="high" />\n    `,
    'hero preload link'
  );
}

function withPageMeta(
  baseHtml,
  { title, description, url, image, imageWidth, imageHeight, imageAlt, ogType = 'website' }
) {
  let html = replaceTitle(baseHtml, title);
  html = replaceMeta(html, 'name', 'description', description);
  html = replaceCanonical(html, url);
  html = replaceMeta(html, 'property', 'og:url', url);
  html = replaceMeta(html, 'property', 'og:type', ogType);
  html = replaceMeta(html, 'property', 'og:title', title);
  html = replaceMeta(html, 'property', 'og:description', description);
  if (image) {
    html = replaceMeta(html, 'property', 'og:image', image);
    html = replaceMeta(html, 'property', 'og:image:width', String(imageWidth));
    html = replaceMeta(html, 'property', 'og:image:height', String(imageHeight));
    html = replaceMeta(html, 'property', 'og:image:alt', imageAlt);
    html = replaceMeta(html, 'name', 'twitter:image', image);
  }
  html = replaceMeta(html, 'name', 'twitter:title', title);
  html = replaceMeta(html, 'name', 'twitter:description', description);
  return html;
}

function jsonLdScript(data) {
  const json = JSON.stringify(data, null, 2).replaceAll('<', '\\u003c');
  return `<script type="application/ld+json">\n${json}\n    </script>`;
}

const rawTemplate = await readFile(join(dist, 'index.html'), 'utf8');
// Keep the home page's canonical/OG/JSON-LD URLs in sync with SITE_URL.
const baseTemplate = rawTemplate.replaceAll(
  'https://pinotic.vercel.app',
  SITE_URL
);
await writeFile(join(dist, 'index.html'), baseTemplate, 'utf8');

// --- Product pages -------------------------------------------------------
for (const product of PRODUCTS) {
  const url = `${SITE_URL}/produits/${product.id}`;
  const image = `${SITE_URL}${product.image}`;
  const title = `${product.name} — PINOTIC`;
  const description = `${product.description} Paiement à la livraison, expédition 24–48h au Maroc.`;

  let html = withPageMeta(baseTemplate, {
    title,
    description,
    url,
    image,
    imageWidth: 864,
    imageHeight: 1152,
    imageAlt: product.name,
    ogType: 'product',
  });
  html = replacePreload(html, product.image);
  html = replaceOnce(
    html,
    /<\/head>/,
    `    <meta property="product:price:amount" content="${product.price}" />\n    <meta property="product:price:currency" content="MAD" />\n  </head>`,
    '</head>'
  );

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [image],
    description: product.description,
    sku: product.id,
    category: product.category,
    brand: { '@type': 'Brand', name: 'PINOTIC' },
    offers: {
      '@type': 'Offer',
      url,
      price: String(product.price),
      priceCurrency: 'MAD',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  };
  html = replaceOnce(
    html,
    /<\/head>/,
    `    ${jsonLdScript(schema)}\n  </head>`,
    '</head>'
  );

  const dir = join(dist, 'produits', product.id);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), html, 'utf8');
}

// --- Legal pages ---------------------------------------------------------
for (const doc of LEGAL_DOCS) {
  const url = `${SITE_URL}/${doc.slug}`;
  const title = `${doc.title} — PINOTIC`;
  const description = doc.description;

  let html = withPageMeta(baseTemplate, {
    title,
    description,
    url,
  });
  html = replacePreload(html, null);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: doc.title,
    description: doc.description,
    url,
    inLanguage: 'fr-MA',
    isPartOf: { '@type': 'WebSite', name: 'PINOTIC', url: HOME_URL },
  };
  html = replaceOnce(
    html,
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    jsonLdScript(schema),
    'JSON-LD block'
  );

  const dir = join(dist, doc.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), html, 'utf8');
}

// --- sitemap.xml & robots.txt -------------------------------------------
const sitemapEntries = [
  { loc: HOME_URL, changefreq: 'weekly', priority: '1.0' },
  ...PRODUCTS.map((product) => ({
    loc: `${SITE_URL}/produits/${product.id}`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
  ...LEGAL_DOCS.map((doc) => ({
    loc: `${SITE_URL}/${doc.slug}`,
    changefreq: 'yearly',
    priority: '0.3',
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
await writeFile(
  join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
  'utf8'
);

console.log(
  `[prerender] Generated ${PRODUCTS.length} product pages, ${LEGAL_DOCS.length} legal pages, sitemap.xml and robots.txt for ${SITE_URL}`
);
