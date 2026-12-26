import { Link } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductoImagen } from '@/components/catalogo/producto-imagen'
import { WhatsappIcon } from '@/components/catalogo/whatsapp-icon'
import { useEmpresa } from '@/hooks/use-catalogo'
import { formatearDescuento, formatearGs, preciosDe, urlPublicaArticulo, urlWhatsapp } from '@/lib/formato'
import { cn } from '@/lib/utils'
import type { Articulo } from '@/types/catalogo'

interface ProductoCardProps {
  articulo: Articulo
  /** Muestra categoría y marca como enlaces (en el buscador). */
  mostrarTaxonomia?: boolean
  className?: string
}

export function ProductoCard({ articulo, mostrarTaxonomia = false, className }: ProductoCardProps) {
  const { data: empresa } = useEmpresa()
  const precios = preciosDe(articulo)
  const rutaDetalle = `/item/${encodeURIComponent(articulo.codigo)}`
  const categoria = articulo.categorias[0]
  const whatsapp = urlWhatsapp(
    empresa?.whatsapp,
    `Hola! Me interesa el producto: ${articulo.nombre} (código ${articulo.codigo})\n${urlPublicaArticulo(articulo.codigo)}`,
  )

  return (
    <article
      className={cn(
        'group/card flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] hover:border-primary/60 hover:shadow-md hover:shadow-brand/5',
        className,
      )}
    >
      <Link to={rutaDetalle} className="relative block aspect-square overflow-hidden" tabIndex={-1} aria-hidden="true">
        <ProductoImagen imagen={articulo.imagen} alt={articulo.nombre} marca={articulo.marca?.nombre} />
        {precios.descuento ? (
          <Badge className="absolute top-2 left-2 bg-oferta font-semibold text-oferta-foreground">
            {formatearDescuento(precios.descuento)}
          </Badge>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <span className="text-xs font-medium text-muted-foreground tabular-nums">{articulo.codigo}</span>
        <h3 className="text-sm leading-snug font-medium">
          <Link
            to={rutaDetalle}
            className="line-clamp-2 rounded-sm outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50"
            title={articulo.nombre}
          >
            {articulo.nombre}
          </Link>
        </h3>

        {mostrarTaxonomia && (categoria || articulo.marca) ? (
          <div className="flex flex-col gap-0.5 text-xs">
            {categoria ? (
              <Link
                to={`/buscar/categorias/${categoria.id}`}
                state={{ nombres: { [categoria.id]: categoria.nombre } }}
                className="truncate text-muted-foreground hover:text-foreground hover:underline"
              >
                {categoria.nombre}
              </Link>
            ) : null}
            {articulo.marca ? (
              <Link
                to={`/buscar/marcas/${articulo.marca.id}`}
                state={{ nombres: { [articulo.marca.id]: articulo.marca.nombre } }}
                className="truncate font-semibold text-brand hover:underline"
              >
                {articulo.marca.nombre}
              </Link>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex flex-col gap-2 pt-2 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 flex-col">
            <span
              className={cn(
                'text-xs whitespace-nowrap text-muted-foreground tabular-nums line-through',
                !precios.descuento && 'invisible',
              )}
            >
              {formatearGs(precios.venta)}
            </span>
            <span className="text-base font-bold whitespace-nowrap text-brand tabular-nums sm:text-lg">
              {formatearGs(precios.final)}
            </span>
          </div>

          {whatsapp ? (
            <>
              <Button
                asChild
                className="h-9 w-full rounded-full bg-whatsapp font-semibold text-whatsapp-foreground hover:bg-whatsapp/85 md:hidden"
              >
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Consultar por WhatsApp: ${articulo.nombre}`}
                >
                  <WhatsappIcon data-icon="inline-start" />
                  Consultar
                </a>
              </Button>
              <Button
                asChild
                size="icon-lg"
                className="hidden shrink-0 rounded-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/85 md:inline-flex"
              >
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Consultar por WhatsApp: ${articulo.nombre}`}
                >
                  <WhatsappIcon />
                </a>
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function ProductoCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border bg-card">
      <Skeleton className="aspect-square rounded-none" />
      <div className="flex flex-col gap-2 p-3">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-3 h-6 w-1/2" />
      </div>
    </div>
  )
}
