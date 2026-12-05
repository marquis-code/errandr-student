/**
 * A pharmacy's link should look like that pharmacy in a chat, not like the app.
 *
 * The preview WhatsApp and X build comes from the first `og:*` tags in the head. Nuxt already emitted the app's defaults by the time this hook runs, so appending
 * vendor tags was not enough — scrapers keep the first title, which is why every storefront shared the Errander card. This removes the defaults, then writes the
 * store's own title, description and logo.
 *
 * It also fixed a quiet 404: the API base is https://api.erranders.org, without /api/v1, so the lookup had never succeeded and the plugin had never injected anything.
 */
const escapeAttr = (value: string) =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const absolute = (url: string) => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${String(url).replace(/^\/+/, '')}`;
};

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', async (html, { event }) => {
    try {
      const host = (getRequestHeader(event, 'host') || '').split(':')[0];
      if (!host || host.includes('vercel.app')) return;

      const parts = host.split('.');
      const isLocalhost = host === 'localhost' || host === '127.0.0.1';
      const reserved = ['www', 'student', 'vendor', 'admin', 'api', 'app', 'errandr-student', 'erranders'];
      if (isLocalhost || parts.length < 3 || reserved.includes(parts[0])) return;

      const subdomain = parts[0];
      const config = useRuntimeConfig();
      const apiBase = String(config.public.apiBase || 'https://api.erranders.org').replace(/\/+$/, '');
      const endpoint = apiBase.endsWith('/api/v1')
        ? `${apiBase}/vendors/subdomain/${encodeURIComponent(subdomain)}`
        : `${apiBase}/api/v1/vendors/subdomain/${encodeURIComponent(subdomain)}`;

      const res = await fetch(endpoint, { headers: { accept: 'application/json' } });
      if (!res.ok) return;
      const vendor: any = await res.json();
      if (!vendor?.storeName) return;

      const siteName = 'Erranders';
      const title = `${vendor.storeName}`;
      const description = vendor.description
        || `${vendor.storeName} on Erranders — ${vendor.category || 'campus'} delivered to your hostel.`;
      const image = absolute(vendor.logo || vendor.banner || '');
      const url = `https://${host}/`;

      // Remove the app's defaults so the store's tags are the ones scrapers read first.
      html.head = (html.head || []).filter((tag: string) => !/property="og:|name="twitter:|<title>/i.test(tag));

      html.head.push(
        `<title>${escapeAttr(title)}</title>`,
        `<meta name="description" content="${escapeAttr(description)}">`,
        `<link rel="canonical" href="${escapeAttr(url)}">`,
        `<meta property="og:site_name" content="${escapeAttr(siteName)}">`,
        `<meta property="og:title" content="${escapeAttr(title)}">`,
        `<meta property="og:description" content="${escapeAttr(description)}">`,
        `<meta property="og:type" content="website">`,
        `<meta property="og:url" content="${escapeAttr(url)}">`,
        image ? `<meta property="og:image" content="${escapeAttr(image)}">` : '',
        image ? `<meta property="og:image:alt" content="${escapeAttr(vendor.storeName)}">` : '',
        `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
        `<meta name="twitter:title" content="${escapeAttr(title)}">`,
        `<meta name="twitter:description" content="${escapeAttr(description)}">`,
        image ? `<meta name="twitter:image" content="${escapeAttr(image)}">` : '',
      );
    } catch (error) {
      // A preview card is not worth failing a page render for.
      console.warn('storefront OG tags skipped:', (error as any)?.message || error);
    }
  });
});
