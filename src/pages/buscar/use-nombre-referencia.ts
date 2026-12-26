import { useTodasLasCategorias, useTodasLasMarcas } from '@/hooks/use-catalogo'
import type { Articulo } from '@/types/catalogo'

/**
 * El back no tiene "marca por id". El nombre se resuelve, en orden:
 * 1. del estado de la navegación (los enlaces lo pasan),
 * 2. de los artículos ya cargados (todos comparten esa marca o categoría),
 * 3. como último recurso, de la lista completa (varias llamadas).
 */
export function useNombreReferencia(
  tipo: 'marca' | 'categoria',
  id: string | null,
  articulos: Articulo[] | undefined,
  articulosDefinitivos: boolean,
  nombresConocidos: Record<string, string>,
) {
  const desdeEstado = id ? nombresConocidos[id] : undefined
  const desdeArticulos =
    id && !desdeEstado
      ? tipo === 'marca'
        ? articulos?.find((articulo) => articulo.marca?.id === id)?.marca?.nombre
        : articulos?.flatMap((articulo) => articulo.categorias).find((categoria) => categoria.id === id)?.nombre
      : undefined

  const necesitaLista = Boolean(id) && !desdeEstado && !desdeArticulos && articulosDefinitivos
  const marcas = useTodasLasMarcas(necesitaLista && tipo === 'marca')
  const categorias = useTodasLasCategorias(necesitaLista && tipo === 'categoria')
  const lista = tipo === 'marca' ? marcas.data : categorias.data
  const desdeLista = necesitaLista ? lista?.find((referencia) => referencia.id === id)?.nombre : undefined

  return desdeEstado ?? desdeArticulos ?? desdeLista ?? null
}
