import { keepPreviousData, useQuery } from '@tanstack/react-query'

import {
  listarArticulos,
  listarCategorias,
  listarMarcas,
  listarSucursales,
  listarTodas,
  obtenerArticulo,
  obtenerEmpresa,
} from '@/services/catalogo'
import type { FiltrosArticulos, FiltrosReferencias } from '@/types/catalogo'

const DIEZ_MINUTOS = 10 * 60 * 1000

export const claves = {
  empresa: ['empresa'] as const,
  sucursales: ['sucursales'] as const,
  articulos: (filtros: FiltrosArticulos) => ['articulos', filtros] as const,
  articulo: (codigo: string) => ['articulo', codigo.toUpperCase()] as const,
  marcas: (filtros: FiltrosReferencias) => ['marcas', filtros] as const,
  categorias: (filtros: FiltrosReferencias) => ['categorias', filtros] as const,
  todasLasMarcas: ['marcas', 'todas'] as const,
  todasLasCategorias: ['categorias', 'todas'] as const,
}

export function useEmpresa() {
  return useQuery({
    queryKey: claves.empresa,
    queryFn: ({ signal }) => obtenerEmpresa(signal),
    staleTime: DIEZ_MINUTOS,
  })
}

export function useSucursales() {
  return useQuery({
    queryKey: claves.sucursales,
    queryFn: ({ signal }) => listarSucursales(signal),
    staleTime: DIEZ_MINUTOS,
  })
}

export function useArticulos(filtros: FiltrosArticulos) {
  return useQuery({
    queryKey: claves.articulos(filtros),
    queryFn: ({ signal }) => listarArticulos(filtros, signal),
    placeholderData: keepPreviousData,
  })
}

export function useArticulo(codigo: string | undefined) {
  return useQuery({
    queryKey: claves.articulo(codigo ?? ''),
    queryFn: ({ signal }) => obtenerArticulo(codigo!, signal),
    enabled: Boolean(codigo),
  })
}

export function useMarcas(filtros: FiltrosReferencias, enabled = true) {
  return useQuery({
    queryKey: claves.marcas(filtros),
    queryFn: ({ signal }) => listarMarcas(filtros, signal),
    staleTime: DIEZ_MINUTOS,
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useCategorias(filtros: FiltrosReferencias, enabled = true) {
  return useQuery({
    queryKey: claves.categorias(filtros),
    queryFn: ({ signal }) => listarCategorias(filtros, signal),
    staleTime: DIEZ_MINUTOS,
    placeholderData: keepPreviousData,
    enabled,
  })
}

/** Lista completa: solo para el panel Explorar y como último recurso. */
export function useTodasLasMarcas(enabled: boolean) {
  return useQuery({
    queryKey: claves.todasLasMarcas,
    queryFn: ({ signal }) => listarTodas(listarMarcas, signal),
    staleTime: DIEZ_MINUTOS,
    enabled,
  })
}

export function useTodasLasCategorias(enabled: boolean) {
  return useQuery({
    queryKey: claves.todasLasCategorias,
    queryFn: ({ signal }) => listarTodas(listarCategorias, signal),
    staleTime: DIEZ_MINUTOS,
    enabled,
  })
}
