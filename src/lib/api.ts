import { env } from '@/config/env'

type Envelope<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } }

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export const esNoEncontrado = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.code === 'VALIDATION_ERROR')

export const esLimiteDePedidos = (error: unknown) =>
  error instanceof ApiError && error.status === 429

type Parametros = Record<string, string | number | null | undefined>

/**
 * GET al catálogo público de El Halcón. La empresa siempre va por RUC en la
 * ruta: /articulos-publicos/:ruc{path}.
 */
export async function apiGet<T>(
  path: string,
  parametros?: Parametros,
  signal?: AbortSignal,
): Promise<T> {
  const query = new URLSearchParams()
  for (const [clave, valor] of Object.entries(parametros ?? {})) {
    if (valor !== undefined && valor !== null && valor !== '') {
      query.set(clave, String(valor))
    }
  }

  const base = `${env.apiUrl}/articulos-publicos/${encodeURIComponent(env.empresaRuc)}`
  const url = `${base}${path}${query.size > 0 ? `?${query}` : ''}`

  const respuesta = await fetch(url, { signal, headers: { Accept: 'application/json' } })

  let cuerpo: Envelope<T> | null = null
  try {
    cuerpo = (await respuesta.json()) as Envelope<T>
  } catch {
    cuerpo = null
  }

  if (!respuesta.ok || !cuerpo || !cuerpo.ok) {
    const error = cuerpo && !cuerpo.ok ? cuerpo.error : null
    throw new ApiError(
      respuesta.status,
      error?.code ?? 'HTTP_ERROR',
      error?.message ?? `El servidor respondió ${respuesta.status}`,
      error?.details,
    )
  }

  return cuerpo.data
}
