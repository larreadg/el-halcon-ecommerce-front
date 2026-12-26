import type { Config, Context } from '@netlify/edge-functions'

/**
 * Vista previa al compartir /item/:codigo. Solo actúa con los bots que no
 * ejecutan JavaScript (WhatsApp, Facebook, Telegram…); las personas reciben el
 * SPA sin cambios.
 *
 * Usa las mismas variables de entorno que el build (configurarlas en Netlify):
 *   VITE_API_URL      https://<back>/api/v1
 *   VITE_ASSETS_URL   https://<back>
 *   VITE_EMPRESA_RUC  RUC de El Halcón
 */

declare const Netlify: { env: { get(nombre: string): string | undefined } }

const SITE_NAME = 'El Halcón Ferretería'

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
  'pinterest',
]

const esBot = (userAgent: string) => {
  const ua = userAgent.toLowerCase()
  return BOT_PATTERNS.some((patron) => ua.includes(patron))
}

const escHtml = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const gs = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 })

interface Imagen {
  url: string
  ancho: number
  alto: number
}

interface Articulo {
  codigo: string
  nombre: string
  descripcion: string | null
  marca: { nombre: string } | null
  precioVenta: string
  imagen: Imagen | null
  oferta: { porcentaje: string; precioConOferta: string } | null
}

export default async function handler(req: Request, context: Context): Promise<Response> {
  if (!esBot(req.headers.get('user-agent') ?? '')) return context.next()

  const apiUrl = Netlify.env.get('VITE_API_URL')?.replace(/\/+$/, '')
  const assetsUrl = (Netlify.env.get('VITE_ASSETS_URL') ?? '').replace(/\/+$/, '')
  const ruc = Netlify.env.get('VITE_EMPRESA_RUC')
  if (!apiUrl || !/^https?:\/\//.test(apiUrl) || !ruc) return context.next()

  const codigo = decodeURIComponent(new URL(req.url).pathname.split('/').filter(Boolean)[1] ?? '')
  if (!codigo) return context.next()

  try {
    const respuesta = await fetch(
      `${apiUrl}/articulos-publicos/${encodeURIComponent(ruc)}/${encodeURIComponent(codigo)}`,
      { headers: { Accept: 'application/json' } },
    )
    if (!respuesta.ok) return context.next()

    const cuerpo = (await respuesta.json()) as { ok: boolean; data?: Articulo }
    const articulo = cuerpo.ok ? cuerpo.data : undefined
    if (!articulo) return context.next()

    const precio = articulo.oferta
      ? `Gs. ${gs.format(Number(articulo.oferta.precioConOferta))} (antes Gs. ${gs.format(Number(articulo.precioVenta))})`
      : `Gs. ${gs.format(Number(articulo.precioVenta))}`
    const resumen = [precio, articulo.descripcion ?? articulo.marca?.nombre].filter(Boolean).join(' — ')
    const descripcion = escHtml(resumen.length > 200 ? `${resumen.slice(0, 199)}…` : resumen)
    const titulo = escHtml(articulo.nombre)
    const pageUrl = escHtml(req.url)
    const imagen = articulo.imagen
      ? escHtml(/^https?:\/\//.test(articulo.imagen.url) ? articulo.imagen.url : `${assetsUrl}${articulo.imagen.url}`)
      : ''

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${titulo} | ${SITE_NAME}</title>
  <meta name="description" content="${descripcion}" />
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content="${SITE_NAME}" />
  <meta property="og:locale" content="es_PY" />
  <meta property="og:title" content="${titulo}" />
  <meta property="og:description" content="${descripcion}" />
  <meta property="og:url" content="${pageUrl}" />
  ${
    imagen
      ? `<meta property="og:image" content="${imagen}" />
  <meta property="og:image:width" content="${articulo.imagen?.ancho}" />
  <meta property="og:image:height" content="${articulo.imagen?.alto}" />
  <meta property="og:image:alt" content="${titulo}" />`
      : ''
  }
  <meta name="twitter:card" content="${imagen ? 'summary_large_image' : 'summary'}" />
  <meta name="twitter:title" content="${titulo}" />
  <meta name="twitter:description" content="${descripcion}" />
  ${imagen ? `<meta name="twitter:image" content="${imagen}" />` : ''}
</head>
<body></body>
</html>`

    return new Response(html, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    })
  } catch {
    // Si la API falla, el bot recibe el SPA normal (sin metadatos del producto).
    return context.next()
  }
}

export const config: Config = {
  path: '/item/:codigo',
}
