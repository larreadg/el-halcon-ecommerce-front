import type { Config, Context } from '@netlify/edge-functions';

const API_BASE  = 'https://seguridad.personal.com.py/ehadm/api/public';
const IMG_BASE  = 'https://seguridad.personal.com.py/ehadm/';
const SITE_NAME = 'El Halcón';

// User-Agents de scrapers conocidos que NO ejecutan JavaScript
const BOT_PATTERNS = [
  'whatsapp',
  'facebookexternalhit',
  'facebookcatalog',
  'telegrambot',
  'twitterbot',
  'linkedinbot',
  'slackbot',
  'discordbot',
  'applebot',
  'embedly',
  'ia_archiver',
  'rogerbot',
  'showyoubot',
  'outbrain',
  'pinterest',
];

function isBot(userAgent: string): boolean {
  const ua = userAgent.toLowerCase();
  return BOT_PATTERNS.some(p => ua.includes(p));
}

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req: Request, context: Context): Promise<Response> {
  const ua = req.headers.get('user-agent') ?? '';

  // Usuarios normales: dejar pasar al SPA Angular sin tocar nada
  if (!isBot(ua)) {
    return context.next();
  }

  // Extraer ID del producto de la URL (/item/:id)
  const url     = new URL(req.url);
  const parts   = url.pathname.split('/').filter(Boolean);
  const itemIdx = parts.indexOf('item');
  const id      = itemIdx !== -1 ? parts[itemIdx + 1] : null;

  if (!id || isNaN(Number(id))) {
    return context.next();
  }

  try {
    const res = await fetch(`${API_BASE}/productos/${id}`, {
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) return context.next();

    const json     = await res.json();
    const producto = json?.data;

    if (!producto) return context.next();

    const title       = escHtml(producto.nombre ?? SITE_NAME);
    const description = escHtml(
      (producto.descripcion && producto.descripcion !== producto.nombre
        ? producto.descripcion
        : `${producto.nombre} — ${producto.marca_nombre ?? ''} | ${SITE_NAME}`
      ).trim()
    );
    const image    = producto.imagenes?.length > 0
      ? escHtml(IMG_BASE + producto.imagenes[0].imagen)
      : '';
    const pageUrl  = escHtml(req.url);
    const price    = String(producto.precio_final ?? producto.precio ?? '');
    const currency = 'PYG';

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${title} | ${SITE_NAME}</title>
  <meta name="description" content="${description}" />

  <!-- Open Graph -->
  <meta property="og:type"        content="product" />
  <meta property="og:site_name"   content="${SITE_NAME}" />
  <meta property="og:title"       content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url"         content="${pageUrl}" />
  ${image ? `<meta property="og:image"       content="${image}" />
  <meta property="og:image:alt"   content="${title}" />` : ''}
  ${price ? `<meta property="product:price:amount"   content="${price}" />
  <meta property="product:price:currency" content="${currency}" />` : ''}

  <!-- Twitter / X -->
  <meta name="twitter:card"        content="summary_large_image" />
  <meta name="twitter:title"       content="${title}" />
  <meta name="twitter:description" content="${description}" />
  ${image ? `<meta name="twitter:image" content="${image}" />` : ''}
</head>
<body></body>
</html>`;

    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });

  } catch {
    // Si la API falla, el bot recibe el SPA normal (sin OG tags de producto)
    return context.next();
  }
}

export const config: Config = {
  path: '/item/:id',
};
