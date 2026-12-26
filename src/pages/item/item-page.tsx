import { useMemo, useState } from 'react'
import { ChevronDownIcon, ChevronUpIcon, CopyIcon, PackageXIcon, RefreshCwIcon } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ProductoImagen } from '@/components/catalogo/producto-imagen'
import { WhatsappIcon } from '@/components/catalogo/whatsapp-icon'
import { NOMBRE_SITIO } from '@/config/sitio'
import { useArticulo, useEmpresa } from '@/hooks/use-catalogo'
import { esLimiteDePedidos, esNoEncontrado } from '@/lib/api'
import { formatearDescuento, formatearGs, preciosDe, urlPublicaArticulo, urlWhatsapp } from '@/lib/formato'
import { copiarTexto } from '@/lib/texto'
import { cn } from '@/lib/utils'
import type { ArticuloDetalle, ImagenDetalle } from '@/types/catalogo'

export function ItemPage() {
  const { codigo } = useParams()
  const articulo = useArticulo(codigo)

  if (articulo.isPending) return <ItemSkeleton />

  if (articulo.isError) {
    if (esNoEncontrado(articulo.error)) return <NoEncontrado />
    return (
      <Contenedor>
        <title>{NOMBRE_SITIO}</title>
        <Empty className="rounded-2xl border border-dashed bg-card py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <RefreshCwIcon />
            </EmptyMedia>
            <EmptyTitle>
              {esLimiteDePedidos(articulo.error) ? 'Demasiadas consultas seguidas' : 'No pudimos cargar el producto'}
            </EmptyTitle>
            <EmptyDescription>
              {esLimiteDePedidos(articulo.error)
                ? 'Esperá un minuto y volvé a intentar.'
                : 'Revisá tu conexión y probá de nuevo.'}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => articulo.refetch()}>
              Reintentar
            </Button>
          </EmptyContent>
        </Empty>
      </Contenedor>
    )
  }

  return <DetalleArticulo key={articulo.data.codigo} articulo={articulo.data} />
}

function Contenedor({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-6 md:pt-8">{children}</div>
}

function DetalleArticulo({ articulo }: { articulo: ArticuloDetalle }) {
  const { data: empresa } = useEmpresa()
  const precios = preciosDe(articulo)
  const categoria = articulo.categorias[0]

  const imagenes: ImagenDetalle[] = useMemo(() => {
    if (articulo.imagenes.length > 0) return articulo.imagenes
    return articulo.imagen ? [{ ...articulo.imagen, principal: true }] : []
  }, [articulo])

  const [activa, setActiva] = useState(() => Math.max(0, imagenes.findIndex((imagen) => imagen.principal)))
  const imagenPrincipal = imagenes[activa] ?? null

  const whatsapp = urlWhatsapp(
    empresa?.whatsapp,
    `Hola! Quiero consultar por ${articulo.nombre} (código ${articulo.codigo}).\n${urlPublicaArticulo(articulo.codigo)}`,
  )

  async function copiarCodigo() {
    if (await copiarTexto(articulo.codigo)) toast.success('Código copiado', { description: articulo.codigo })
    else toast.error('No se pudo copiar el código', { description: articulo.codigo })
  }

  return (
    <Contenedor>
      <title>{`${articulo.nombre} | ${NOMBRE_SITIO}`}</title>
      <BarraProducto final={precios.final} venta={precios.descuento ? precios.venta : null} whatsapp={whatsapp} />
      <meta
        name="description"
        content={articulo.descripcion?.slice(0, 160) ?? `${articulo.nombre}. Consultá precio y stock por WhatsApp.`}
      />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Inicio</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/buscar/productos">Catálogo</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {categoria ? (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={`/buscar/categorias/${categoria.id}`} state={{ nombres: { [categoria.id]: categoria.nombre } }}>
                    {categoria.nombre}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          ) : null}
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem className="hidden min-w-0 md:inline-flex">
            <BreadcrumbPage className="max-w-[40ch] truncate">{articulo.nombre}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        {/* Galería */}
        <section aria-label="Imágenes del producto" className="flex flex-col-reverse gap-3 lg:flex-row">
          {imagenes.length > 1 ? (
            <div className="scrollbar-none flex gap-2 overflow-x-auto lg:max-h-[34rem] lg:flex-col lg:overflow-y-auto">
              {imagenes.map((imagen, indice) => (
                <button
                  key={imagen.url}
                  type="button"
                  onClick={() => setActiva(indice)}
                  aria-label={`Ver imagen ${indice + 1} de ${imagenes.length}`}
                  aria-pressed={indice === activa}
                  className={cn(
                    'size-16 shrink-0 overflow-hidden rounded-lg border-2 bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:size-20',
                    indice === activa ? 'border-primary' : 'border-transparent hover:border-border',
                  )}
                >
                  <ProductoImagen imagen={imagen} alt="" />
                </button>
              ))}
            </div>
          ) : null}

          <div className="relative aspect-square flex-1 overflow-hidden rounded-2xl border bg-card">
            <ProductoImagen
              imagen={imagenPrincipal}
              alt={articulo.nombre}
              marca={articulo.marca?.nombre}
              tamanio="completa"
              prioridad
              className="p-4"
            />
            {precios.descuento ? (
              <Badge className="absolute top-3 left-3 h-7 bg-oferta px-3 text-sm font-semibold text-oferta-foreground">
                {formatearDescuento(precios.descuento)}
              </Badge>
            ) : null}
          </div>
        </section>

        {/* Información */}
        <section aria-label="Información del producto" className="flex flex-col gap-5">
          {articulo.categorias.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {articulo.categorias.map((cat) => (
                <Badge key={cat.id} variant="outline" asChild className="bg-card">
                  <Link to={`/buscar/categorias/${cat.id}`} state={{ nombres: { [cat.id]: cat.nombre } }}>
                    {cat.nombre}
                  </Link>
                </Badge>
              ))}
            </div>
          ) : null}

          <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance text-brand sm:text-3xl">
            {articulo.nombre}
          </h1>

          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Código</dt>
            <dd className="flex items-center gap-1 font-semibold tabular-nums">
              {articulo.codigo}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    onClick={copiarCodigo}
                    aria-label="Copiar código del producto"
                    className="md:size-7"
                  >
                    <CopyIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copiar código</TooltipContent>
              </Tooltip>
            </dd>
            {articulo.marca ? (
              <>
                <dt className="text-muted-foreground">Marca</dt>
                <dd>
                  <Link
                    to={`/buscar/marcas/${articulo.marca.id}`}
                    state={{ nombres: { [articulo.marca.id]: articulo.marca.nombre } }}
                    className="font-semibold text-brand underline-offset-4 hover:underline"
                  >
                    {articulo.marca.nombre}
                  </Link>
                </dd>
              </>
            ) : null}
            <dt className="text-muted-foreground">Unidad</dt>
            <dd className="font-medium">{articulo.unidad.nombre}</dd>
          </dl>

          <div className="flex flex-col gap-1 rounded-2xl bg-secondary p-4 sm:p-5">
            {precios.descuento ? (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground tabular-nums line-through">{formatearGs(precios.venta)}</span>
                <Badge className="bg-oferta font-semibold text-oferta-foreground">
                  {formatearDescuento(precios.descuento)}
                </Badge>
              </div>
            ) : null}
            <span className="text-3xl font-bold tracking-tight text-brand tabular-nums sm:text-4xl">{formatearGs(precios.final)}</span>
            <p className="text-sm text-muted-foreground">Confirme la cotización al realizar la compra.</p>
          </div>

          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="group/cta hidden items-center gap-4 rounded-2xl bg-whatsapp px-5 py-4 text-whatsapp-foreground outline-none hover:bg-whatsapp/90 focus-visible:ring-4 focus-visible:ring-ring/50 lg:flex"
            >
              <WhatsappIcon className="size-8 shrink-0" />
              <span className="flex flex-col">
                <span className="text-lg font-bold">Consultar por WhatsApp</span>
                <span className="text-sm text-whatsapp-foreground/80">
                  Pedí stock, medios de pago y cotización personalizada
                </span>
              </span>
            </a>
          ) : (
            <Skeleton className="hidden h-20 rounded-2xl lg:block" />
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Descripcion texto={articulo.descripcion} />
        <aside className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
          <h2 className="text-lg font-bold text-brand">Resumen comercial</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-muted-foreground marker:text-primary">
            <li>Consultá por stock y plazo de entrega en tiempo real.</li>
            <li>Solicitá cotización del producto con el código exacto.</li>
            <li>Coordiná compra y retiro directamente con el equipo comercial.</li>
          </ul>
        </aside>
      </div>
    </Contenedor>
  )
}

function Descripcion({ texto }: { texto: string | null }) {
  const [expandida, setExpandida] = useState(false)
  const parrafos = (texto ?? '')
    .split(/\r?\n+/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean)
  const larga = parrafos.length > 3 || parrafos.join(' ').length > 450

  return (
    <article className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
      <h2 className="text-lg font-bold text-brand">Descripción</h2>
      {parrafos.length > 0 ? (
        <>
          <div className={cn('flex max-w-[70ch] flex-col gap-3 text-pretty', larga && !expandida && 'line-clamp-5')}>
            {parrafos.map((parrafo, indice) => (
              <p key={indice}>{parrafo}</p>
            ))}
          </div>
          {larga ? (
            <Button variant="ghost" size="sm" className="w-fit" onClick={() => setExpandida(!expandida)} aria-expanded={expandida}>
              {expandida ? 'Ver menos' : 'Ver más'}
              {expandida ? <ChevronUpIcon data-icon="inline-end" /> : <ChevronDownIcon data-icon="inline-end" />}
            </Button>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No hay descripción disponible para este producto todavía.</p>
      )}
    </article>
  )
}

function NoEncontrado() {
  return (
    <Contenedor>
      <title>{`Producto no encontrado | ${NOMBRE_SITIO}`}</title>
      <Empty className="rounded-2xl border border-dashed bg-card py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <PackageXIcon />
          </EmptyMedia>
          <EmptyTitle>No encontramos este producto</EmptyTitle>
          <EmptyDescription>Puede que haya sido despublicado o que el enlace ya no sea válido.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild className="rounded-full font-semibold">
            <Link to="/buscar/productos">Volver al catálogo</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </Contenedor>
  )
}

function ItemSkeleton() {
  return (
    <Contenedor>
      <Skeleton className="h-4 w-56" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10" aria-busy="true">
        <Skeleton className="aspect-square rounded-2xl" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    </Contenedor>
  )
}

/**
 * Acción principal siempre a mano en celulares: reemplaza a la navegación
 * inferior mientras se ve la ficha (regla en index.css) y mide lo mismo.
 */
function BarraProducto({ final, venta, whatsapp }: { final: string; venta: string | null; whatsapp: string | null }) {
  return (
    <div
      data-barra-producto
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(3_4_94/0.25)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex h-(--barra-inferior) max-w-lg items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 flex-col leading-tight">
          <span className={cn('text-xs text-muted-foreground tabular-nums', venta && 'line-through')}>
            {venta ? formatearGs(venta) : 'Precio'}
          </span>
          <span className="text-lg font-bold whitespace-nowrap text-brand tabular-nums">{formatearGs(final)}</span>
        </div>
        {whatsapp ? (
          <Button
            asChild
            size="lg"
            className="h-11 rounded-full bg-whatsapp px-5 text-base font-semibold text-whatsapp-foreground hover:bg-whatsapp/85"
          >
            <a href={whatsapp} target="_blank" rel="noopener noreferrer">
              <WhatsappIcon data-icon="inline-start" />
              Consultar
            </a>
          </Button>
        ) : (
          <Skeleton className="h-11 w-36 rounded-full" />
        )}
      </div>
    </div>
  )
}
