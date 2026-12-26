const sinBarraFinal = (valor: string) => valor.replace(/\/+$/, '')

const empresaRuc = import.meta.env.VITE_EMPRESA_RUC?.trim()

if (!empresaRuc) {
  throw new Error(
    'Falta VITE_EMPRESA_RUC: el catálogo necesita el RUC de El Halcón para consultar al back.',
  )
}

export const env = {
  empresaRuc,
  apiUrl: sinBarraFinal(import.meta.env.VITE_API_URL || '/api/v1'),
  assetsUrl: sinBarraFinal(import.meta.env.VITE_ASSETS_URL || ''),
  siteUrl: sinBarraFinal(import.meta.env.VITE_SITE_URL || ''),
} as const
