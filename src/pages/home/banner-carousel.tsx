import { useEffect, useState } from 'react'
import Autoplay from 'embla-carousel-autoplay'
import { ArrowRightIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { WhatsappIcon } from '@/components/catalogo/whatsapp-icon'
import { BANNERS, type Banner } from '@/config/sitio'
import { useEmpresa, useMarcas } from '@/hooks/use-catalogo'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { useExplorar } from '@/layout/explorar-context'
import { urlWhatsapp } from '@/lib/formato'
import { cn } from '@/lib/utils'

export function BannerCarousel() {
  const reducirMovimiento = usePrefersReducedMotion()
  const [autoplay] = useState(() => Autoplay({ delay: 7000, stopOnInteraction: true, stopOnMouseEnter: true }))
  const [api, setApi] = useState<CarouselApi>()
  const [actual, setActual] = useState(0)

  useEffect(() => {
    if (!api) return
    const actualizar = () => setActual(api.selectedScrollSnap())
    actualizar()
    api.on('select', actualizar)
    return () => {
      api.off('select', actualizar)
    }
  }, [api])

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      plugins={reducirMovimiento ? [] : [autoplay]}
      aria-label="Novedades de El Halcón"
    >
      <CarouselContent className="ml-0">
        {BANNERS.map((banner, indice) => (
          <CarouselItem
            key={banner.id}
            className="pl-0"
            aria-label={`${indice + 1} de ${BANNERS.length}`}
          >
            <Slide banner={banner} prioridad={indice === 0} />
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="mt-1 flex justify-center">
        {BANNERS.map((banner, indice) => (
          <button
            key={banner.id}
            type="button"
            onClick={() => api?.scrollTo(indice)}
            aria-label={`Ver banner ${indice + 1}: ${banner.titulo}`}
            aria-current={indice === actual}
            className="group/punto flex h-8 items-center px-1 outline-none"
          >
            <span
              className={cn(
                'block h-1.5 rounded-full transition-[width,background-color] group-focus-visible/punto:ring-3 group-focus-visible/punto:ring-ring/50',
                indice === actual ? 'w-8 bg-primary' : 'w-1.5 bg-brand/20 group-hover/punto:bg-brand/35',
              )}
            />
          </button>
        ))}
      </div>
    </Carousel>
  )
}

const VARIANTES: Record<Banner['variante'], string> = {
  naranja: 'bg-primary text-primary-foreground',
  azul: 'bg-brand text-brand-foreground',
  claro: 'bg-card text-brand border',
}

function Slide({ banner, prioridad }: { banner: Banner; prioridad: boolean }) {
  if (banner.imagen) {
    return (
      <AccionEnvoltorio banner={banner} className="block overflow-hidden rounded-2xl">
        <picture>
          {banner.imagen.srcMobile ? <source media="(max-width: 767px)" srcSet={banner.imagen.srcMobile} /> : null}
          <img
            src={banner.imagen.src}
            alt={banner.imagen.alt}
            loading={prioridad ? 'eager' : 'lazy'}
            className="h-80 w-full object-cover md:h-96"
          />
        </picture>
      </AccionEnvoltorio>
    )
  }

  return (
    <div
      className={cn(
        'relative isolate flex h-[19.5rem] overflow-hidden rounded-2xl sm:h-[22rem] md:h-96',
        VARIANTES[banner.variante],
      )}
    >
      <div className="relative z-10 flex max-w-xl flex-col justify-center gap-3 p-5 pb-8 sm:gap-4 sm:p-10 md:p-14">
        <h2 className="text-[2rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
          {banner.titulo}
        </h2>
        <p
          className={cn(
            'max-w-[42ch] text-base text-pretty sm:text-lg',
            banner.variante === 'azul' ? 'text-brand-foreground/80' : 'text-current/80',
          )}
        >
          {banner.bajada}
        </p>
        <div className="pt-2">
          <AccionBoton banner={banner} />
        </div>
      </div>

      <Decoracion banner={banner} prioridad={prioridad} />

      {banner.variante !== 'naranja' ? (
        <div className="cinta-metrica absolute inset-x-0 bottom-0 h-2.5" aria-hidden="true" />
      ) : null}
    </div>
  )
}

function Decoracion({ banner, prioridad }: { banner: Banner; prioridad: boolean }) {
  const { data: marcas } = useMarcas({ pageSize: 24 }, banner.variante === 'claro')

  if (banner.variante === 'naranja') {
    return (
      <img
        src="/logo2.png"
        alt=""
        width={1920}
        height={1920}
        loading={prioridad ? 'eager' : 'lazy'}
        className="pointer-events-none absolute -right-16 -bottom-14 -z-0 size-64 opacity-25 select-none sm:size-80 md:right-6 md:-bottom-10 md:size-[26rem] md:opacity-100"
        aria-hidden="true"
      />
    )
  }

  if (banner.variante === 'azul') {
    return (
      <WhatsappIcon className="pointer-events-none absolute -right-10 -bottom-10 size-64 text-white/[0.07] md:right-12 md:bottom-auto md:size-80" />
    )
  }

  // Claro: nombres reales de marcas del catálogo, como placas.
  const nombres = (marcas?.items ?? []).slice(0, 9).map((marca) => marca.nombre)
  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] content-center items-center gap-2 p-10 lg:flex lg:flex-wrap"
      aria-hidden="true"
    >
      {nombres.map((nombre, indice) => (
        <span
          key={nombre}
          className={cn(
            'rounded-lg border px-4 py-2 text-lg font-bold tracking-tight',
            indice % 3 === 0 ? 'border-primary bg-accent text-brand' : 'bg-secondary text-brand/70',
          )}
        >
          {nombre}
        </span>
      ))}
    </div>
  )
}

function AccionBoton({ banner }: { banner: Banner }) {
  const { abrir } = useExplorar()
  const { data: empresa } = useEmpresa()
  const { accion } = banner
  const clasesBase = 'h-11 rounded-full px-5 text-base font-semibold'
  const clasesVariante =
    banner.variante === 'naranja'
      ? 'bg-brand text-brand-foreground hover:bg-brand/90'
      : banner.variante === 'azul'
        ? 'bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90'
        : 'bg-primary text-primary-foreground hover:bg-primary/90'

  if (accion.tipo === 'ruta') {
    return (
      <Button asChild className={cn(clasesBase, clasesVariante)}>
        <Link to={accion.to}>
          {accion.etiqueta}
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </Button>
    )
  }

  if (accion.tipo === 'whatsapp') {
    const url = urlWhatsapp(empresa?.whatsapp, accion.mensaje)
    if (!url) return null
    return (
      <Button asChild className={cn(clasesBase, clasesVariante)}>
        <a href={url} target="_blank" rel="noopener noreferrer">
          <WhatsappIcon data-icon="inline-start" />
          {accion.etiqueta}
        </a>
      </Button>
    )
  }

  return (
    <Button className={cn(clasesBase, clasesVariante)} onClick={() => abrir(accion.pestania)}>
      {accion.etiqueta}
      <ArrowRightIcon data-icon="inline-end" />
    </Button>
  )
}

/** Para banners con imagen: toda la pieza es el enlace. */
function AccionEnvoltorio({
  banner,
  className,
  children,
}: {
  banner: Banner
  className?: string
  children: React.ReactNode
}) {
  const { abrir } = useExplorar()
  const { data: empresa } = useEmpresa()
  const { accion } = banner

  if (accion.tipo === 'ruta') {
    return (
      <Link to={accion.to} className={className} aria-label={banner.titulo}>
        {children}
      </Link>
    )
  }
  if (accion.tipo === 'whatsapp') {
    const url = urlWhatsapp(empresa?.whatsapp, accion.mensaje) ?? undefined
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={className} aria-label={banner.titulo}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" onClick={() => abrir(accion.pestania)} className={cn('w-full', className)} aria-label={banner.titulo}>
      {children}
    </button>
  )
}
