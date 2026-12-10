import fs from 'node:fs';
import path from 'node:path';

/**
 * Nuxt is a client-rendered SPA. `useHead()` adds tags in the browser, but
 * crawlers and social preview bots read the generated HTML before Vue mounts.
 * This hook keeps the static shell SEO-friendly for the public Wrapped page.
 */
const file = path.join(process.cwd(), '.output/public/wrapped/index.html');
if (!fs.existsSync(file)) {
  console.warn('[wrapped-seo] wrapped/index.html not found; skipping');
  process.exit(0);
}

let html = fs.readFileSync(file, 'utf8');
const title = 'Erranders Wrapped 2026 — Your year on campus';
const description = 'See your year on Erranders: orders, cravings, favourite vendors, your Errand Ninja and your campus personality — wrapped.';

html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
html = html.replace(/<meta name="description"[^>]*>/g, '');
html = html.replace(/<meta name="robots"[^>]*>/g, '');
html = html.replace(/<link rel="canonical"[^>]*>/g, '');

const tags = `
<meta name="description" content="${description}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#f26a2e">
<link rel="canonical" href="https://www.erranders.org/wrapped">
<meta property="og:site_name" content="Erranders">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="https://www.erranders.org/wrapped">
<meta property="og:image" content="https://www.erranders.org/og/wrapped.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="https://www.erranders.org/og/wrapped.png">
`;

html = html.replace('</head>', `${tags}</head>`);
fs.writeFileSync(file, html);
console.log('[wrapped-seo] injected metadata into /wrapped');
