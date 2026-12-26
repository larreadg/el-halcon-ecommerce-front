import { useMemo, type ReactNode } from 'react'
import { ArrowRightIcon, LayoutGridIcon, TagIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Buscador } from '@/components/catalogo/buscador'
import { FilaCarrusel } from '@/components/catalogo/fila-carrusel'
import { ProductoCard, ProductoCardSkeleton } from '@/components/catalogo/producto-card'
import { NOMBRE_SITIO, SENALES_CONFIANZA, colorMonograma } from '@/config/sitio'
import { useArticulos, useMarcas, useTodasLasCategorias } from '@/hooks/use-catalogo'
import { useExplorar, type PestaniaExplorar } from '@/layout/explorar-context'
import { inicial } from '@/lib/texto'
import type { Referencia } from '@/types/catalogo'
import { BannerCarousel } from './banner-carousel'

const CANTIDAD_EN_PORTADA = 24

/** `cantidad` elementos tomados a intervalos regulares, manteniendo el orden. */
function muestraRepartida<T>(lista: T[], cantidad: number): T[] {
  if (lista.length <= cantidad) return lista
  const paso = lista.length / cantidad
  return Array.from({ length: cantidad }, (_, indice) => lista[Math.floor(indice * paso)])
}

export function HomePage() {
  // No hay "destacados" en el back: la portada muestra el catálogo por precio.
  const productos = useArticulos({ pageSize: 12, orden: 'precio_desc' })
  // Las categorías se muestran repartidas a lo largo del alfabeto y no solo las
  // primeras (que empiezan todas con A). Son ~3 llamadas y la lista queda en
  // caché para el panel Explorar.
  const categorias = useTodasLasCategorias(true)
  const muestraCategorias = useMemo(() => muestraRepartida(categorias.data ?? [], CANTIDAD_EN_PORTADA), [categorias.data])
  const marcas = useMarcas({ pageSize: CANTIDAD_EN_PORTADA })

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pt-4 md:gap-14 md:pt-6">
      <title>{`${NOMBRE_SITIO} | Herramientas, materiales y más`}</title>

      <div className="flex flex-col gap-4">
        <Buscador id="busqueda-home" className="lg:hidden" />
        <BannerCarousel />
      </div>

      <section aria-label="Por qué elegirnos" className="grid grid-cols-2 gap-x-3 gap-y-4 md:grid-cols-4">
        {SENALES_CONFIANZA.map(({ icono: Icono, texto }) => (
          <div key={texto} className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-brand">
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <span className="text-sm leading-tight font-medium">{texto}</span>
          </div>
        ))}
      </section>

      <Seccion
        titulo="Productos"
        accion={
          <Button asChild variant="ghost" className="font-semibold text-brand">
            <Link to="/buscar/productos?orden=precio_desc">
              Ver todos
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        }
      >
        {productos.isPending ? (
          <FilaSkeleton cantidad={5} basisClassName="basis-[44%] sm:basis-1/3 lg:basis-1/4 xl:basis-1/5">
            <ProductoCardSkeleton />
          </FilaSkeleton>
        ) : productos.isError ? (
          <ErrorSeccion texto="No pudimos cargar los productos." onReintentar={() => productos.refetch()} />
        ) : (
          <FilaCarrusel
            etiqueta="Productos"
            elementos={productos.data.items.map((articulo) => ({
              key: articulo.codigo,
              contenido: <ProductoCard articulo={articulo} />,
            }))}
          />
        )}
      </Seccion>

      <section className="relative isolate overflow-hidden rounded-2xl border border-primary/30 bg-accent">
        <div className="flex flex-col gap-4 p-5 pl-7 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-brand sm:text-4xl">Promociones</h2>
            <p className="max-w-[48ch] text-accent-foreground">
              Los descuentos se marcan en cada producto, con el precio anterior tachado.
            </p>
          </div>
          <Button asChild size="lg" className="h-11 w-fit rounded-full bg-brand px-5 text-base font-semibold text-brand-foreground hover:bg-brand/90">
            <Link to="/buscar/productos">
              Ver catálogo
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </div>
        <div className="cinta-metrica absolute inset-y-0 left-0 w-2" aria-hidden="true" />
      </section>

      <Seccion titulo="Explorá por categoría" accion={<VerTodas pestania="categorias" />}>
        <FilaReferencias
          tipo="categorias"
          items={categorias.data ? muestraCategorias : undefined}
          total={categorias.data?.length}
          cargando={categorias.isPending}
          error={categorias.isError}
          onReintentar={() => categorias.refetch()}
        />
      </Seccion>

      <Seccion titulo="Nuestras marcas" accion={<VerTodas pestania="marcas" />}>
        <FilaReferencias
          tipo="marcas"
          items={marcas.data?.items}
          total={marcas.data?.total}
          cargando={marcas.isPending}
          error={marcas.isError}
          onReintentar={() => marcas.refetch()}
        />
      </Seccion>
    </div>
  )
}

function Seccion({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold tracking-tight text-brand sm:text-2xl">{titulo}</h2>
        {accion}
      </div>
      {children}
    </section>
  )
}

function VerTodas({ pestania }: { pestania: PestaniaExplorar }) {
  const { abrir } = useExplorar()
  return (
    <Button variant="ghost" className="font-semibold text-brand" onClick={() => abrir(pestania)}>
      Ver todas
      <ArrowRightIcon data-icon="inline-end" />
    </Button>
  )
}

function FilaSkeleton({
  cantidad,
  basisClassName,
  children,
}: {
  cantidad: number
  basisClassName: string
  children: ReactNode
}) {
  return (
    <div className="-ml-3 flex overflow-hidden py-1 md:-ml-4" aria-busy="true">
      {Array.from({ length: cantidad }, (_, indice) => (
        <div key={indice} className={`shrink-0 pl-3 md:pl-4 ${basisClassName}`}>
          {children}
        </div>
      ))}
    </div>
  )
}

function ErrorSeccion({ texto, onReintentar }: { texto: string; onReintentar: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span>{texto} Revisá tu conexión y probá de nuevo.</span>
      <Button variant="outline" onClick={onReintentar}>
        Reintentar
      </Button>
    </div>
  )
}

// En celulares se asoma la tarjeta siguiente; las marcas son más anchas porque
// muestran el nombre completo como logotipo.
const BASIS_REFERENCIAS = {
  categorias: 'basis-[31%] sm:basis-1/4 md:basis-1/5 lg:basis-1/6 xl:basis-[12.5%]',
  marcas: 'basis-[40%] sm:basis-1/4 md:basis-1/5 lg:basis-1/6 xl:basis-[12.5%]',
}

interface FilaReferenciasProps {
  tipo: PestaniaExplorar
  items: Referencia[] | undefined
  total: number | undefined
  cargando: boolean
  error: boolean
  onReintentar: () => void
}

function FilaReferencias({ tipo, items, total, cargando, error, onReintentar }: FilaReferenciasProps) {
  const { abrir } = useExplorar()
  const etiqueta = tipo === 'categorias' ? 'Categorías' : 'Marcas'

  if (cargando) {
    return (
      <FilaSkeleton cantidad={8} basisClassName={BASIS_REFERENCIAS[tipo]}>
        <Skeleton className="h-32 rounded-xl" />
      </FilaSkeleton>
    )
  }
  if (error || !items) {
    return <ErrorSeccion texto={`No pudimos cargar las ${etiqueta.toLowerCase()}.`} onReintentar={onReintentar} />
  }

  const restantes = (total ?? items.length) - items.length
  const elementos = items.map((referencia, indice) => ({
    key: referencia.id,
    contenido:
      tipo === 'categorias' ? <TarjetaCategoria categoria={referencia} indice={indice} /> : <TarjetaMarca marca={referencia} />,
  }))

  if (restantes > 0) {
    elementos.push({
      key: 'ver-todas',
      contenido: (
        <button
          type="button"
          onClick={() => abrir(tipo)}
          className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand/25 bg-card p-3 text-sm font-semibold text-brand outline-none hover:border-primary hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <LayoutGridIcon className="size-5 text-primary" aria-hidden="true" />
          Ver {restantes} más
        </button>
      ),
    })
  }

  return <FilaCarrusel etiqueta={etiqueta} elementos={elementos} basisClassName={BASIS_REFERENCIAS[tipo]} />
}

function TarjetaCategoria({ categoria, indice }: { categoria: Referencia; indice: number }) {
  const color = colorMonograma(indice)
  return (
    <Link
      to={`/buscar/categorias/${categoria.id}`}
      state={{ nombres: { [categoria.id]: categoria.nombre } }}
      className="group/ref flex h-32 flex-col items-center justify-center gap-3 rounded-xl border bg-card p-3 outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span
        className="flex size-12 items-center justify-center rounded-full text-lg font-bold transition-transform group-hover/ref:scale-105"
        style={{ backgroundColor: color.fondo, color: color.texto }}
        aria-hidden="true"
      >
        {inicial(categoria.nombre)}
      </span>
      <span className="line-clamp-2 text-center text-xs leading-tight font-semibold">{categoria.nombre}</span>
    </Link>
  )
}

function TarjetaMarca({ marca }: { marca: Referencia }) {
  return (
    <Link
      to={`/buscar/marcas/${marca.id}`}
      state={{ nombres: { [marca.id]: marca.nombre } }}
      className="group/ref relative flex h-32 flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-card p-3 outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="line-clamp-2 text-center text-[0.9375rem] leading-tight font-bold tracking-tight wrap-anywhere text-brand sm:text-lg">
        {marca.nombre}
      </span>
      <TagIcon
        className="absolute right-2 bottom-2 size-4 text-primary opacity-0 transition-opacity group-hover/ref:opacity-100"
        aria-hidden="true"
      />
    </Link>
  )
}
