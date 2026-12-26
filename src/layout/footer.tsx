import { ClockIcon, MapPinIcon, NavigationIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { WhatsappIcon } from '@/components/catalogo/whatsapp-icon'
import { NOMBRE_SITIO } from '@/config/sitio'
import { useEmpresa, useSucursales } from '@/hooks/use-catalogo'
import { urlWhatsapp } from '@/lib/formato'
import { desdeMayusculas } from '@/lib/texto'

const ANIO = new Date().getFullYear()

export function Footer() {
  const { data: empresa } = useEmpresa()
  // Si el endpoint todavía no existe en un entorno, el bloque simplemente no se muestra.
  const { data: sucursales = [] } = useSucursales()
  const whatsapp = urlWhatsapp(empresa?.whatsapp)

  return (
    <>
      <footer className="mt-12 md:mt-16">
        <div className="cinta-metrica h-3" aria-hidden="true" />

        <div className="bg-card">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[minmax(0,14rem)_1fr] md:gap-16 md:py-12">
            <div className="flex flex-col items-start gap-3">
              <img src="/logo1.png" alt={NOMBRE_SITIO} width={1920} height={1920} className="size-24 object-contain md:size-36" />
              {empresa?.slogan ? <p className="max-w-[28ch] text-sm text-muted-foreground">{empresa.slogan}</p> : null}
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {sucursales.map((sucursal) => (
                <section key={`${sucursal.nombre}-${sucursal.direccion}`} className="flex flex-col gap-2.5 text-sm">
                  <h2 className="text-base font-semibold text-brand">{desdeMayusculas(sucursal.nombre)}</h2>
                  <p className="flex gap-2 text-muted-foreground">
                    <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{desdeMayusculas(sucursal.direccion)}</span>
                  </p>
                  {sucursal.horario ? (
                    <p className="flex gap-2 text-muted-foreground">
                      <ClockIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{sucursal.horario}</span>
                    </p>
                  ) : null}
                  {sucursal.urlMapa ? (
                    <a
                      href={sucursal.urlMapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-2 font-medium text-brand underline-offset-4 hover:underline"
                    >
                      <NavigationIcon className="size-4 text-primary" aria-hidden="true" />
                      Cómo llegar
                    </a>
                  ) : null}
                </section>
              ))}

              {whatsapp ? (
                <section className="flex flex-col items-start gap-3 text-sm">
                  <h2 className="text-base font-semibold text-brand">Consultas</h2>
                  <p className="max-w-[32ch] text-muted-foreground">
                    Pedí stock, precios y medios de pago directamente al equipo de ventas.
                  </p>
                  <Button asChild size="lg" className="bg-whatsapp font-semibold text-whatsapp-foreground hover:bg-whatsapp/85">
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      <WhatsappIcon data-icon="inline-start" />
                      Escribir por WhatsApp
                    </a>
                  </Button>
                </section>
              ) : null}
            </div>
          </div>
        </div>

        <div className="bg-brand text-brand-foreground">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-sm md:flex-row md:items-center md:justify-between lg:pr-24">
            <span>
              © {ANIO} {NOMBRE_SITIO}. Todos los derechos reservados.
            </span>
            <span className="text-brand-foreground/75">
              Desarrollado por{' '}
              <a
                href="https://larreadg.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-foreground underline-offset-4 hover:underline"
              >
                larreadg.dev
              </a>
            </span>
          </div>
        </div>
      </footer>

      {whatsapp ? (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escribir por WhatsApp"
          className="fixed right-6 bottom-6 z-40 hidden size-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg shadow-brand/20 transition-transform outline-none hover:scale-105 focus-visible:ring-4 focus-visible:ring-ring/50 lg:flex"
        >
          <WhatsappIcon className="size-7" />
        </a>
      ) : null}
    </>
  )
}

