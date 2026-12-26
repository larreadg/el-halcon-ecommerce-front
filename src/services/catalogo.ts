import { apiGet } from '@/lib/api'
import type {
  Articulo,
  ArticuloDetalle,
  Categoria,
  Empresa,
  FiltrosArticulos,
  FiltrosReferencias,
  Marca,
  Paginado,
  Sucursal,
} from '@/types/catalogo'

/** Máximo que acepta el back por página. */
export const PAGE_SIZE_MAXIMO = 100

const ORDENES = {
  precio_asc: { orden: 'precio', sentido: 'asc' },
  precio_desc: { orden: 'precio', sentido: 'desc' },
} as const

export function listarArticulos(filtros: FiltrosArticulos, signal?: AbortSignal) {
  const orden = filtros.orden ? ORDENES[filtros.orden] : undefined

  return apiGet<Paginado<Articulo>>(
    '',
    {
      page: filtros.page,
      pageSize: filtros.pageSize,
      buscar: filtros.buscar?.trim(),
      marcaIds: filtros.marcaIds?.length ? filtros.marcaIds.join(',') : undefined,
      categoriaIds: filtros.categoriaIds?.length ? filtros.categoriaIds.join(',') : undefined,
      orden: orden?.orden,
      sentido: orden?.sentido,
    },
    signal,
  )
}

export function obtenerArticulo(codigo: string, signal?: AbortSignal) {
  return apiGet<ArticuloDetalle>(`/${encodeURIComponent(codigo)}`, undefined, signal)
}

export function listarMarcas(filtros: FiltrosReferencias, signal?: AbortSignal) {
  return apiGet<Paginado<Marca>>(
    '/marcas',
    { page: filtros.page, pageSize: filtros.pageSize, buscar: filtros.buscar?.trim() },
    signal,
  )
}

export function listarCategorias(filtros: FiltrosReferencias, signal?: AbortSignal) {
  return apiGet<Paginado<Categoria>>(
    '/categorias',
    { page: filtros.page, pageSize: filtros.pageSize, buscar: filtros.buscar?.trim() },
    signal,
  )
}

/**
 * Trae todas las páginas de una lista de referencias. Las marcas son ~500 y las
 * categorías ~250, así que son pocas llamadas. Usarlo solo donde hace falta la
 * lista completa: el back limita a 60 pedidos por minuto por IP.
 */
export async function listarTodas<T>(
  listar: (filtros: FiltrosReferencias, signal?: AbortSignal) => Promise<Paginado<T>>,
  signal?: AbortSignal,
): Promise<T[]> {
  const primera = await listar({ page: 1, pageSize: PAGE_SIZE_MAXIMO }, signal)
  const paginas = Math.ceil(primera.total / PAGE_SIZE_MAXIMO)
  if (paginas <= 1) return primera.items

  const resto = await Promise.all(
    Array.from({ length: paginas - 1 }, (_, i) =>
      listar({ page: i + 2, pageSize: PAGE_SIZE_MAXIMO }, signal),
    ),
  )
  return [...primera.items, ...resto.flatMap((pagina) => pagina.items)]
}

export function obtenerEmpresa(signal?: AbortSignal) {
  return apiGet<Empresa>('/empresa', undefined, signal)
}

export function listarSucursales(signal?: AbortSignal) {
  return apiGet<Sucursal[]>('/sucursales', undefined, signal)
}
