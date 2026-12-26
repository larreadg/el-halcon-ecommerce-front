import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  ArrowUpDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FilterXIcon,
  SearchXIcon,
  SlidersHorizontalIcon,
  TagIcon,
  XIcon,
} from 'lucide-react'
import { useLocation, useParams, useSearchParams } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldLabel } from '@/components/ui/field'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Buscador } from '@/components/catalogo/buscador'
import { ProductoCard, ProductoCardSkeleton } from '@/components/catalogo/producto-card'
import { NOMBRE_SITIO } from '@/config/sitio'
import { useArticulos } from '@/hooks/use-catalogo'
import { ApiError, esLimiteDePedidos } from '@/lib/api'
import { formatearCantidad } from '@/lib/formato'
import { inicial } from '@/lib/texto'
import { cn } from '@/lib/utils'
import type { FiltrosArticulos, OrdenArticulos, Referencia } from '@/types/catalogo'
import { SelectorReferencia } from './selector-referencia'
import { useNombreReferencia } from './use-nombre-referencia'

export type Alcance = 'general' | 'marca' | 'categoria'

const POR_PAGINA = 12

interface EstadoNavegacion {
  nombres?: Record<string, string>
  enfocarBusqueda?: boolean
}

interface CambiosQuery {
  q?: string | null
  marca?: Referencia | null
  categoria?: Referencia | null
  orden?: OrdenArticulos | null
  page?: number | null
}

const parseOrden = (valor: string | null): OrdenArticulos | null =>
  valor === 'precio_asc' || valor === 'precio_desc' ? valor : null

const parsePagina = (valor: string | null) => {
  const numero = Number(valor)
  return Number.isInteger(numero) && numero > 0 ? numero : 1
}

export function BuscarPage({ alcance }: { alcance: Alcance }) {
  const { id: idContexto = null } = useParams()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const resultadosRef = useRef<HTMLElement>(null)

  const estado = (location.state ?? {}) as EstadoNavegacion
  const nombresConocidos = estado.nombres ?? {}

  const q = params.get('q')?.trim() ?? ''
  const marcaFiltro = alcance === 'general' ? params.get('marca') : null
  const categoriaFiltro = alcance === 'general' ? params.get('categoria') : null
  const orden = parseOrden(params.get('orden'))
  const pagina = parsePagina(params.get('page'))

  const marcaIds = alcance === 'marca' && idContexto ? [idContexto] : marcaFiltro ? [marcaFiltro] : undefined
  const categoriaIds =
    alcance === 'categoria' && idContexto ? [idContexto] : categoriaFiltro ? [categoriaFiltro] : undefined

  const filtros: FiltrosArticulos = { page: pagina, pageSize: POR_PAGINA, buscar: q || null, orden, marcaIds, categoriaIds }
  const articulos = useArticulos(filtros)
  const items = articulos.data?.items
  const definitivos = articulos.isSuccess && !articulos.isPlaceholderData

  const nombreContexto = useNombreReferencia(
    alcance === 'marca' ? 'marca' : 'categoria',
    alcance === 'general' ? null : idContexto,
    items,
    definitivos,
    nombresConocidos,
  )
  const nombreMarca = useNombreReferencia('marca', marcaFiltro, items, definitivos, nombresConocidos)
  const nombreCategoria = useNombreReferencia('categoria', categoriaFiltro, items, definitivos, nombresConocidos)

  // Desde el acceso "Buscar" de mobile.
  useEffect(() => {
    if (estado.enfocarBusqueda) document.getElementById('busqueda-catalogo')?.focus()
  }, [estado.enfocarBusqueda])

  function navegar(cambios: CambiosQuery, opciones: { subir?: boolean } = {}) {
    const siguiente = new URLSearchParams(params)
    const nombres = { ...nombresConocidos }
    const fijar = (clave: string, valor: string | null | undefined) => {
      if (valor) siguiente.set(clave, valor)
      else siguiente.delete(clave)
    }

    if (cambios.q !== undefined) fijar('q', cambios.q?.trim() || null)
    if (cambios.orden !== undefined) fijar('orden', cambios.orden)
    if (cambios.marca !== undefined) {
      fijar('marca', cambios.marca?.id)
      if (cambios.marca) nombres[cambios.marca.id] = cambios.marca.nombre
    }
    if (cambios.categoria !== undefined) {
      fijar('categoria', cambios.categoria?.id)
      if (cambios.categoria) nombres[cambios.categoria.id] = cambios.categoria.nombre
    }
    // Cualquier cambio de filtro vuelve a la primera página.
    fijar('page', cambios.page && cambios.page > 1 ? String(cambios.page) : null)

    setParams(siguiente, { state: { nombres }, preventScrollReset: true })
    if (opciones.subir) resultadosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function limpiarFiltros() {
    navegar({ q: null, marca: null, categoria: null, orden: null })
  }

  const total = articulos.data?.total ?? 0
  const totalPaginas = Math.ceil(total / POR_PAGINA)
  const hayFiltros = Boolean(q || marcaFiltro || categoriaFiltro || orden)

  const textos = {
    general: { antetitulo: 'Catálogo', titulo: 'Buscar productos' },
    marca: { antetitulo: 'Marca', titulo: nombreContexto },
    categoria: { antetitulo: 'Categoría', titulo: nombreContexto },
  }[alcance]

  const mensajeVacio =
    alcance === 'marca'
      ? `No encontramos productos de ${nombreContexto ?? 'esta marca'} con los filtros actuales.`
      : alcance === 'categoria'
        ? `No encontramos productos en la categoría “${nombreContexto ?? 'elegida'}” con los filtros actuales.`
        : 'Probá con otro término o ajustá los filtros para ampliar la búsqueda.'

  const resumen = articulos.isPending
    ? 'Buscando productos…'
    : total === 0
      ? 'No encontramos productos con los filtros actuales.'
      : `Mostrando ${formatearCantidad((pagina - 1) * POR_PAGINA + 1)} a ${formatearCantidad(
          Math.min(pagina * POR_PAGINA, total),
        )} de ${formatearCantidad(total)} productos.`

  const tituloDocumento = textos.titulo ? `${textos.titulo} | ${NOMBRE_SITIO}` : NOMBRE_SITIO

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-5 md:gap-6 md:pt-10">
      <title>{tituloDocumento}</title>

      <header className="flex items-center gap-3 md:gap-4">
        {alcance === 'marca' ? (
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-brand-foreground md:size-14 md:text-2xl"
            aria-hidden="true"
          >
            {nombreContexto ? inicial(nombreContexto) : null}
          </span>
        ) : alcance === 'categoria' ? (
          <span
            className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground md:size-14"
            aria-hidden="true"
          >
            <TagIcon className="size-6" />
          </span>
        ) : null}
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-sm font-medium text-muted-foreground">{textos.antetitulo}</p>
          {textos.titulo ? (
            <h1 className="text-2xl font-bold tracking-tight text-balance text-brand sm:text-4xl">{textos.titulo}</h1>
          ) : (
            <Skeleton className="h-8 w-48 sm:h-10 sm:w-56" />
          )}
        </div>
      </header>

      <section
        aria-label="Búsqueda y filtros"
        className="flex flex-col gap-3 lg:gap-4 lg:rounded-2xl lg:border lg:bg-card lg:p-5"
      >
        <Buscador
          key={q}
          id="busqueda-catalogo"
          valorInicial={q}
          onBuscar={(termino) => navegar({ q: termino || null })}
          etiqueta="Buscar por nombre, código o marca"
        />

        {/* Celulares y tablets: filtros en una hoja inferior y orden al lado. */}
        <div className={cn('grid gap-2 lg:hidden', alcance === 'general' && 'grid-cols-2')}>
          {alcance === 'general' ? (
            <FiltrosMovil
              cantidad={Number(Boolean(marcaFiltro)) + Number(Boolean(categoriaFiltro))}
              total={articulos.isFetching ? null : total}
              onLimpiar={() => navegar({ marca: null, categoria: null })}
            >
              <Field className="gap-1.5">
                <FieldLabel htmlFor="filtro-marca-movil">Marca</FieldLabel>
                <SelectorReferencia
                  id="filtro-marca-movil"
                  tipo="marca"
                  valor={marcaFiltro}
                  nombre={nombreMarca}
                  onCambiar={(marca) => navegar({ marca })}
                  className="h-11"
                />
              </Field>
              <Field className="gap-1.5">
                <FieldLabel htmlFor="filtro-categoria-movil">Categoría</FieldLabel>
                <SelectorReferencia
                  id="filtro-categoria-movil"
                  tipo="categoria"
                  valor={categoriaFiltro}
                  nombre={nombreCategoria}
                  onCambiar={(categoria) => navegar({ categoria })}
                  className="h-11"
                />
              </Field>
            </FiltrosMovil>
          ) : null}
          <SelectorOrden
            valor={orden}
            onCambiar={(valor) => navegar({ orden: valor })}
            aria-label="Ordenar por"
            className="h-11! rounded-full"
            compacto
          />
        </div>

        {/* Escritorio: todo a la vista. */}
        <div
          className={cn(
            'hidden items-end gap-3 lg:grid',
            alcance === 'general' ? 'lg:grid-cols-[1fr_1fr_1fr_auto]' : 'lg:grid-cols-[minmax(0,20rem)_auto] lg:justify-between',
          )}
        >
          {alcance === 'general' ? (
            <>
              <Field className="gap-1.5">
                <FieldLabel htmlFor="filtro-marca">Marca</FieldLabel>
                <SelectorReferencia
                  id="filtro-marca"
                  tipo="marca"
                  valor={marcaFiltro}
                  nombre={nombreMarca}
                  onCambiar={(marca) => navegar({ marca })}
                />
              </Field>
              <Field className="gap-1.5">
                <FieldLabel htmlFor="filtro-categoria">Categoría</FieldLabel>
                <SelectorReferencia
                  id="filtro-categoria"
                  tipo="categoria"
                  valor={categoriaFiltro}
                  nombre={nombreCategoria}
                  onCambiar={(categoria) => navegar({ categoria })}
                />
              </Field>
            </>
          ) : null}

          <Field className="gap-1.5">
            <FieldLabel htmlFor="filtro-orden">Ordenar por</FieldLabel>
            <SelectorOrden id="filtro-orden" valor={orden} onCambiar={(valor) => navegar({ orden: valor })} className="h-10!" />
          </Field>

          <Button variant="ghost" className="h-10 justify-self-start lg:justify-self-end" onClick={limpiarFiltros} disabled={!hayFiltros}>
            <FilterXIcon data-icon="inline-start" />
            Limpiar filtros
          </Button>
        </div>
      </section>

      <section ref={resultadosRef} aria-label="Resultados" className="flex scroll-mt-24 flex-col gap-4">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {resumen}
          </p>
          <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 empty:hidden md:mx-0 md:flex-wrap md:px-0">
            {q ? <ChipFiltro etiqueta={`Búsqueda: ${q}`} onQuitar={() => navegar({ q: null })} /> : null}
            {marcaFiltro ? (
              <ChipFiltro etiqueta={`Marca: ${nombreMarca ?? '…'}`} onQuitar={() => navegar({ marca: null })} />
            ) : null}
            {categoriaFiltro ? (
              <ChipFiltro etiqueta={`Categoría: ${nombreCategoria ?? '…'}`} onQuitar={() => navegar({ categoria: null })} />
            ) : null}
          </div>
        </div>

        {articulos.isPending ? (
          <Grilla aria-busy>
            {Array.from({ length: POR_PAGINA }, (_, indice) => (
              <ProductoCardSkeleton key={indice} />
            ))}
          </Grilla>
        ) : articulos.isError ? (
          <EstadoError
            error={articulos.error}
            alcance={alcance}
            onReintentar={() => articulos.refetch()}
          />
        ) : total === 0 ? (
          <Empty className="rounded-2xl border border-dashed bg-card py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyTitle>Sin resultados</EmptyTitle>
              <EmptyDescription>{mensajeVacio}</EmptyDescription>
            </EmptyHeader>
            {hayFiltros ? (
              <EmptyContent>
                <Button className="rounded-full font-semibold" onClick={limpiarFiltros}>
                  Limpiar filtros
                </Button>
              </EmptyContent>
            ) : null}
          </Empty>
        ) : (
          <>
            <Grilla className={cn(articulos.isPlaceholderData && 'opacity-60 transition-opacity')}>
              {items?.map((articulo) => (
                <ProductoCard key={articulo.codigo} articulo={articulo} mostrarTaxonomia />
              ))}
            </Grilla>
            {totalPaginas > 1 ? (
              <Paginacion
                pagina={pagina}
                totalPaginas={totalPaginas}
                params={params}
                onIr={(destino) => navegar({ page: destino }, { subir: true })}
              />
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}

function Grilla({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4', className)} {...props} />
}

function ChipFiltro({ etiqueta, onQuitar }: { etiqueta: string; onQuitar: () => void }) {
  return (
    <Badge variant="secondary" className="h-8 max-w-[80vw] shrink-0 gap-1 pr-1 pl-3 text-sm md:h-7 md:max-w-full">
      <span className="truncate">{etiqueta}</span>
      <button
        type="button"
        onClick={onQuitar}
        aria-label={`Quitar filtro ${etiqueta}`}
        className="flex size-6 items-center justify-center rounded-full outline-none hover:bg-brand/10 focus-visible:ring-3 focus-visible:ring-ring/50 md:size-5"
      >
        <XIcon className="size-3.5" aria-hidden="true" />
      </button>
    </Badge>
  )
}

function EstadoError({
  error,
  alcance,
  onReintentar,
}: {
  error: unknown
  alcance: Alcance
  onReintentar: () => void
}) {
  // Un id de marca o categoría que no es válido responde 422.
  const contextoInvalido = alcance !== 'general' && error instanceof ApiError && error.status === 422
  const titulo = esLimiteDePedidos(error)
    ? 'Demasiadas búsquedas seguidas'
    : contextoInvalido
      ? `No encontramos esta ${alcance}`
      : 'No pudimos cargar el catálogo'
  const descripcion = esLimiteDePedidos(error)
    ? 'Esperá un minuto y volvé a intentar.'
    : contextoInvalido
      ? 'Puede que el enlace ya no sea válido.'
      : 'Revisá tu conexión y probá de nuevo.'

  return (
    <Empty className="rounded-2xl border border-dashed bg-card py-14">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        <EmptyDescription>{descripcion}</EmptyDescription>
      </EmptyHeader>
      {!contextoInvalido ? (
        <EmptyContent>
          <Button variant="outline" onClick={onReintentar}>
            Reintentar
          </Button>
        </EmptyContent>
      ) : null}
    </Empty>
  )
}

/** Páginas a mostrar: primera, última y dos alrededor de la actual. */
function ventanaDePaginas(actual: number, total: number): (number | 'salto')[] {
  const paginas = new Set([1, total, actual - 1, actual, actual + 1].filter((p) => p >= 1 && p <= total))
  const ordenadas = [...paginas].sort((a, b) => a - b)
  return ordenadas.flatMap((p, i) => (i > 0 && p - ordenadas[i - 1] > 1 ? ['salto' as const, p] : [p]))
}

function Paginacion({
  pagina,
  totalPaginas,
  params,
  onIr,
}: {
  pagina: number
  totalPaginas: number
  params: URLSearchParams
  onIr: (pagina: number) => void
}) {
  const hrefDe = (destino: number) => {
    const siguiente = new URLSearchParams(params)
    if (destino > 1) siguiente.set('page', String(destino))
    else siguiente.delete('page')
    const query = siguiente.toString()
    return query ? `?${query}` : '?'
  }
  const ir = (destino: number) => (evento: MouseEvent<HTMLAnchorElement>) => {
    evento.preventDefault()
    if (destino >= 1 && destino <= totalPaginas && destino !== pagina) onIr(destino)
  }

  const anteriorDeshabilitado = pagina === 1
  const siguienteDeshabilitado = pagina === totalPaginas

  return (
    <>
      <nav aria-label="Paginación" className="flex items-center justify-between gap-2 pt-2 sm:hidden">
        <Button
          asChild
          variant="outline"
          size="lg"
          className={cn('h-11 rounded-full bg-card px-4', anteriorDeshabilitado && 'pointer-events-none opacity-40')}
        >
          <a href={hrefDe(Math.max(1, pagina - 1))} onClick={ir(pagina - 1)} aria-disabled={anteriorDeshabilitado}>
            <ChevronLeftIcon data-icon="inline-start" />
            Anterior
          </a>
        </Button>
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatearCantidad(pagina)} de {formatearCantidad(totalPaginas)}
        </span>
        <Button
          asChild
          variant="outline"
          size="lg"
          className={cn('h-11 rounded-full bg-card px-4', siguienteDeshabilitado && 'pointer-events-none opacity-40')}
        >
          <a href={hrefDe(Math.min(totalPaginas, pagina + 1))} onClick={ir(pagina + 1)} aria-disabled={siguienteDeshabilitado}>
            Siguiente
            <ChevronRightIcon data-icon="inline-end" />
          </a>
        </Button>
      </nav>

    <Pagination className="hidden pt-4 sm:flex">
      <PaginationContent className="flex-wrap justify-center">
        <PaginationItem>
          <PaginationPrevious
            text="Anterior"
            href={hrefDe(Math.max(1, pagina - 1))}
            onClick={ir(pagina - 1)}
            aria-label="Página anterior"
            aria-disabled={pagina === 1}
            className={cn(pagina === 1 && 'pointer-events-none opacity-40')}
          />
        </PaginationItem>
        {ventanaDePaginas(pagina, totalPaginas).map((item, indice) =>
          item === 'salto' ? (
            <PaginationItem key={`salto-${indice}`} className="hidden sm:block">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item} className={cn(Math.abs(item - pagina) > 1 && item !== 1 && item !== totalPaginas && 'hidden sm:block')}>
              <PaginationLink
                href={hrefDe(item)}
                onClick={ir(item)}
                isActive={item === pagina}
                aria-label={`Página ${item}`}
                className="tabular-nums"
              >
                {formatearCantidad(item)}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext
            text="Siguiente"
            href={hrefDe(Math.min(totalPaginas, pagina + 1))}
            onClick={ir(pagina + 1)}
            aria-label="Página siguiente"
            aria-disabled={pagina === totalPaginas}
            className={cn(pagina === totalPaginas && 'pointer-events-none opacity-40')}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
    </>
  )
}

function SelectorOrden({
  id,
  valor,
  onCambiar,
  className,
  compacto = false,
  'aria-label': ariaLabel,
}: {
  id?: string
  valor: OrdenArticulos | null
  onCambiar: (valor: OrdenArticulos | null) => void
  className?: string
  compacto?: boolean
  'aria-label'?: string
}) {
  return (
    <Select value={valor ?? 'nombre'} onValueChange={(nuevo) => onCambiar(nuevo === 'nombre' ? null : parseOrden(nuevo))}>
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn('w-full bg-card', className)}>
        {compacto ? <ArrowUpDownIcon className="text-muted-foreground" aria-hidden="true" /> : null}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="nombre">Nombre (A-Z)</SelectItem>
          <SelectItem value="precio_asc">Menor precio</SelectItem>
          <SelectItem value="precio_desc">Mayor precio</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

/** Hoja inferior con los filtros de marca y categoría (celulares y tablets). */
function FiltrosMovil({
  cantidad,
  total,
  onLimpiar,
  children,
}: {
  cantidad: number
  /** null mientras se actualizan los resultados. */
  total: number | null
  onLimpiar: () => void
  children: ReactNode
}) {
  const [abierto, setAbierto] = useState(false)

  return (
    <Sheet open={abierto} onOpenChange={setAbierto}>
      <SheetTrigger asChild>
        <Button variant="outline" size="lg" className="h-11 rounded-full bg-card">
          <SlidersHorizontalIcon data-icon="inline-start" />
          Filtros
          {cantidad > 0 ? (
            <Badge className="h-5 min-w-5 rounded-full px-1.5 tabular-nums" aria-label={`${cantidad} activos`}>
              {cantidad}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0 rounded-t-3xl p-0">
        <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-muted" aria-hidden="true" />
        <SheetHeader className="px-4 pt-2 pb-3">
          <SheetTitle className="text-lg text-brand">Filtros</SheetTitle>
          <SheetDescription>Filtrá los productos por marca y categoría.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 overflow-y-auto px-4 pb-4">{children}</div>
        <SheetFooter className="flex-row gap-2 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <Button variant="ghost" size="lg" className="h-11 flex-1" onClick={onLimpiar} disabled={cantidad === 0}>
            <FilterXIcon data-icon="inline-start" />
            Limpiar
          </Button>
          <Button size="lg" className="h-11 flex-[2] rounded-full font-semibold" onClick={() => setAbierto(false)}>
            {total === null ? 'Buscando…' : total === 0 ? 'Sin resultados' : `Ver ${formatearCantidad(total)} productos`}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
