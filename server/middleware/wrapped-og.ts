/**
 * Wrapped link previews.
 *
 * The student app is a client-rendered SPA, so crawlers receive the empty shell
 * before Vue can add `useHead()` tags. This middleware answers crawler requests
 * for `/wrapped` and shared Wrapped links with a rewritten shell — humans still
 * get the normal app.
 */
const CRAWLERS =
  /whatsapp|facebookexternalhit|twitterbot|telegrambot|linkedinbot|slackbot|discordbot|googlebot|bingbot|embedly|pinterest|redditbot|applebot|skypeuripreview|iframely/i;

const escape = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export default defineEventHandler(async (event) => {
  if (event.method !== 'GET') return;
  if (getHeader(event, 'x-internal-preview')) return;

  const url = getRequestURL(event);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const isWrapped = path === '/wrapped';
  const isShare = path.startsWith('/wrapped/share/');
  if (!isWrapped && !isShare) return;

  const userAgent = getHeader(event, 'user-agent') || '';
  if (!CRAWLERS.test(userAgent)) return;

  const token = isShare
    ? path.split('/').filter(Boolean).pop() || ''
    : url.searchParams.get('share') || '';

  const apiBase = (process.env.NUXT_PUBLIC_API_BASE || 'https://api.erranders.org')
    .replace(/\/api\/v1\/?$/, '')
    .replace(/\/$/, '');

  const origin = `${getRequestProtocol(event)}://${(getHeader(event, 'host') || 'www.erranders.org').split(':')[0]}`;
  const genericImage = `${origin}/og/wrapped.png`;

  let title = 'Erranders Wrapped 2026 — Your year on campus';
  let description = 'See your year on Erranders: orders, cravings, favourite vendors, your Errand Ninja and your campus personality — wrapped.';
  let image = genericImage;
  let robots = 'index, follow';

  if (token) {
    try {
      const shared: any = await $fetch(`${apiBase}/api/v1/wrapped/public/${encodeURIComponent(token)}`, {
        timeout: 5000,
      });
      const rawName = String(shared?.profile?.firstName || 'A student').trim();
      const person = rawName.charAt(0).toUpperCase() + rawName.slice(1);
      title = `${person}’s Erranders Wrapped ${shared?.year || 2026}`;
      description = `${shared?.personality?.title || 'Campus story'} · ${shared?.stats?.orders || 0} orders · ${shared?.topVendor?.name || 'campus favourites'} · ${shared?.topRunner?.name || 'an Errand Ninja'} on the delivery.`;
      image = genericImage;
      robots = 'noindex, follow';
    } catch {
      // Keep generic tags if the token is invalid or the API is down.
    }
  }

  const pageUrl = `${origin}${path}${isWrapped && token ? `?share=${encodeURIComponent(token)}` : ''}`;
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<meta name="robots" content="${robots}">`,
    `<link rel="canonical" href="${escape(pageUrl)}">`,
    `<meta property="og:site_name" content="Erranders">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(pageUrl)}">`,
    `<meta property="og:image" content="${escape(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escape(title)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${escape(image)}">`,
  ].join('\n    ');

  let shell = '';
  try {
    shell = await globalThis
      .fetch(`${origin}${path}`, {
        headers: { 'x-internal-preview': '1', accept: 'text/html', 'user-agent': 'node' },
      })
      .then((res) => res.text());
  } catch {
    return new Response(`<!doctype html><html><head>${tags}</head><body></body></html>`, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': token ? 'noindex, follow' : 'index, follow',
      },
    });
  }

  if (!shell || !shell.includes('</head>')) {
    return new Response(`<!doctype html><html><head>${tags}</head><body></body></html>`, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': token ? 'noindex, follow' : 'index, follow',
      },
    });
  }

  const cleaned = shell
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta[^>]+name="description"[^>]*>/gi, '')
    .replace(/<meta[^>]+name="robots"[^>]*>/gi, '')
    .replace(/<meta[^>]+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/<meta[^>]+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace(/<link[^>]+rel="canonical"[^>]*>/gi, '')
    .replace(/<\/head>/i, `${tags}\n</head>`);

  return new Response(cleaned, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': token ? 'noindex, follow' : 'index, follow',
    },
  });
});
