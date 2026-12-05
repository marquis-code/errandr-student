/**
 * A pharmacy's shared link should preview as that pharmacy.
 *
 * The app is a client-side SPA and Nitro serves `/` from the built index.html before middleware or render hooks run — which is why every storefront previewed as
 * "Errander" with the app icon in WhatsApp. The `request` hook is the one that fires before static assets, so this answers crawler requests there: it fetches the
 * shell from this same server (with a marker header so the fetch cannot recurse), swaps the app's title and social tags for the store's own, and returns it.
 *
 * Humans never hit this path — the user-agent check keeps the real app untouched.
 */
const CRAWLERS =
  /whatsapp|facebookexternalhit|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|googlebot|bingbot|embedly|pinterest|redditbot|applebot|skypeuripreview|iframely/i;

const RESERVED = ['www', 'student', 'vendor', 'admin', 'api', 'app', 'errandr-student', 'erranders'];

const escapeAttr = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const absolute = (url: string) => (!url ? '' : /^https?:\/\//i.test(url) ? url : `https://${String(url).replace(/^\/+/, '')}`);

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', async (event) => {
    try {
      if (getMethod(event) !== 'GET') return;
      if (getHeader(event, 'x-internal-preview')) return;

      const host = (getHeader(event, 'host') || '').split(':')[0];
      const parts = host.split('.');
      if (parts.length < 3 || RESERVED.includes(parts[0])) return;

      const ua = getHeader(event, 'user-agent') || '';
      if (!CRAWLERS.test(ua)) return;

      const path = getRequestURL(event).pathname;
      if (path !== '/' && path !== '/index.html') return;

      const subdomain = parts[0];
      const apiBase = (process.env.NUXT_PUBLIC_API_BASE || 'https://api.erranders.org')
        .replace(/\/api\/v1\/?$/, '')
        .replace(/\/$/, '');

      const vendor: any = await $fetch(`${apiBase}/api/v1/vendors/subdomain/${encodeURIComponent(subdomain)}`, { timeout: 5000 });
      if (!vendor?.storeName) return;

      const origin = `${getRequestProtocol(event)}://${host}`;
      const shell = await globalThis
        .fetch(`${origin}/`, { headers: { 'x-internal-preview': '1', accept: 'text/html' } })
        .then((res) => res.text());
      if (!shell.includes('</head>')) return;

      const image = absolute(vendor.logo || vendor.banner || '');
      const title = vendor.storeName;
      const description = vendor.description
        || `${vendor.storeName} on Erranders — ${vendor.category || 'campus'} delivered to your hostel.`;

      const tags = [
        `<meta name="description" content="${escapeAttr(description)}">`,
        `<link rel="canonical" href="${escapeAttr(origin)}/">`,
        `<meta property="og:site_name" content="Erranders">`,
        `<meta property="og:title" content="${escapeAttr(title)}">`,
        `<meta property="og:description" content="${escapeAttr(description)}">`,
        `<meta property="og:type" content="website">`,
        `<meta property="og:url" content="${escapeAttr(origin)}/">`,
        image ? `<meta property="og:image" content="${escapeAttr(image)}">` : '',
        image ? `<meta property="og:image:alt" content="${escapeAttr(title)}">` : '',
        `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
        `<meta name="twitter:title" content="${escapeAttr(title)}">`,
        `<meta name="twitter:description" content="${escapeAttr(description)}">`,
        image ? `<meta name="twitter:image" content="${escapeAttr(image)}">` : '',
      ].filter(Boolean);

      const cleaned = shell
        .replace(/<title>[\s\S]*?<\/title>/i, '')
        .replace(/<meta[^>]+property="og:[^"]*"[^>]*>/gi, '')
        .replace(/<meta[^>]+name="twitter:[^"]*"[^>]*>/gi, '')
        .replace(/<meta[^>]+name="description"[^>]*>/gi, '');

      // Structured data: the store as a place, so search engines have something better than a title.
      const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': vendor.category === 'pharmacy' ? 'Pharmacy' : 'Store',
        name: vendor.storeName,
        description,
        url: `${origin}/`,
        ...(image ? { image } : {}),
        ...(vendor.phone ? { telephone: String(vendor.phone) } : {}),
        ...(vendor.address ? { address: { '@type': 'PostalAddress', streetAddress: String(vendor.address) } } : {}),
      }).replace(/</g, '\\u003c');

      /*
       * The headless payload also carries the app's title. Some crawlers read it, so it is rewritten too rather than left to contradict the <title>.
       */
      const withTitle = cleaned
        .replace(/"title":"Errander"/g, `"title":${JSON.stringify(title)}`)
        .replace('</head>', `<title>${escapeAttr(title)}</title>${tags.join('')}<script type="application/ld+json">${jsonLd}</script></head>`);

      const html = withTitle;

      event.node.res.statusCode = 200;
      event.node.res.setHeader('content-type', 'text/html; charset=utf-8');
      event.node.res.setHeader('cache-control', 'public, max-age=300');
      event.node.res.end(html);
      event._handled = true;
    } catch (error) {
      // A preview card is never worth breaking a page for.
      console.warn('storefront preview skipped:', (error as any)?.message || error);
    }
  });
});
