import { useEffect, useState, type ReactNode } from 'react'

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

interface FilaCarruselProps {
  /** Cada hijo es un elemento de la fila. */
  elementos: { key: string; contenido: ReactNode }[]
  /** Ancho de cada elemento según el viewport. */
  basisClassName?: string
  etiqueta: string
  className?: string
}

/** Fila horizontal con flechas (md+) y puntos por página. */
export function FilaCarrusel({
  elementos,
  basisClassName = 'basis-[44%] sm:basis-1/3 lg:basis-1/4 xl:basis-1/5',
  etiqueta,
  className,
}: FilaCarruselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [paginas, setPaginas] = useState(0)
  const [actual, setActual] = useState(0)

  useEffect(() => {
    if (!api) return
    const actualizar = () => {
      setPaginas(api.scrollSnapList().length)
      setActual(api.selectedScrollSnap())
    }
    actualizar()
    api.on('select', actualizar)
    api.on('reInit', actualizar)
    return () => {
      api.off('select', actualizar)
      api.off('reInit', actualizar)
    }
  }, [api])

  return (
    <Carousel
      setApi={setApi}
      opts={{ align: 'start', slidesToScroll: 'auto', containScroll: 'trimSnaps' }}
      aria-label={etiqueta}
      className={cn('group/fila', className)}
    >
      <CarouselContent className="-ml-3 py-1 md:-ml-4">
        {elementos.map((elemento) => (
          <CarouselItem key={elemento.key} className={cn('pl-3 md:pl-4', basisClassName)}>
            {elemento.contenido}
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious
        variant="secondary"
        size="icon-lg"
        className="-left-3 hidden bg-card shadow-md disabled:opacity-0 md:inline-flex"
        aria-label="Anterior"
      />
      <CarouselNext
        variant="secondary"
        size="icon-lg"
        className="-right-3 hidden bg-card shadow-md disabled:opacity-0 md:inline-flex"
        aria-label="Siguiente"
      />

      {paginas > 1 ? (
        <div className="mt-2 flex justify-center">
          {Array.from({ length: paginas }, (_, indice) => (
            <button
              key={indice}
              type="button"
              onClick={() => api?.scrollTo(indice)}
              aria-label={`Ir a la página ${indice + 1} de ${paginas}`}
              aria-current={indice === actual}
              className="group/punto flex h-8 items-center px-1 outline-none"
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full transition-[width,background-color] group-focus-visible/punto:ring-3 group-focus-visible/punto:ring-ring/50',
                  indice === actual ? 'w-6 bg-primary' : 'w-1.5 bg-brand/15 group-hover/punto:bg-brand/30',
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </Carousel>
  )
}
