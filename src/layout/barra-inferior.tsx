import type { ComponentType, ReactNode, SVGProps } from 'react'
import { HomeIcon, LayoutGridIcon, SearchIcon } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router'

import { WhatsappIcon } from '@/components/catalogo/whatsapp-icon'
import { useEmpresa } from '@/hooks/use-catalogo'
import { useExplorar } from '@/layout/explorar-context'
import { urlWhatsapp } from '@/lib/formato'
import { cn } from '@/lib/utils'

/**
 * Navegación principal en celulares: fija abajo, a mano del pulgar. Ocupa
 * exactamente el relleno inferior que deja el layout, así que no queda hueco.
 * En la ficha de producto la reemplaza su barra de acción (ver index.css).
 */
export function BarraInferior() {
  const location = useLocation()
  const navigate = useNavigate()
  const { abierto, abrir } = useExplorar()
  const { data: empresa } = useEmpresa()
  const whatsapp = urlWhatsapp(empresa?.whatsapp)

  const enInicio = location.pathname === '/'
  const enBuscar = location.pathname.startsWith('/buscar')

  function irABuscar() {
    const campo = document.getElementById(enInicio ? 'busqueda-home' : 'busqueda-catalogo')
    if (campo instanceof HTMLInputElement) {
      campo.scrollIntoView({ behavior: 'smooth', block: 'center' })
      campo.focus({ preventScroll: true })
      return
    }
    navigate('/buscar/productos', { state: { enfocarBusqueda: true } })
  }

  return (
    <nav
      aria-label="Navegación principal"
      data-barra-inferior
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(3_4_94/0.25)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid h-(--barra-inferior) max-w-lg grid-cols-4">
        <li>
          <Link to="/" className={claseItem(enInicio && !abierto)} aria-current={enInicio ? 'page' : undefined}>
            <Icono icono={HomeIcon} />
            Inicio
          </Link>
        </li>
        <li>
          <button type="button" onClick={irABuscar} className={claseItem(enBuscar && !abierto)}>
            <Icono icono={SearchIcon} />
            Buscar
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => abrir('categorias')}
            className={claseItem(abierto)}
            aria-expanded={abierto}
            aria-haspopup="dialog"
          >
            <Icono icono={LayoutGridIcon} />
            Categorías
          </button>
        </li>
        <li>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={claseItem(false)}>
              <CirculoWhatsapp>
                <WhatsappIcon className="size-4" />
              </CirculoWhatsapp>
              WhatsApp
            </a>
          ) : (
            <span className={cn(claseItem(false), 'opacity-50')} aria-hidden="true">
              <CirculoWhatsapp>
                <WhatsappIcon className="size-4" />
              </CirculoWhatsapp>
              WhatsApp
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}

function claseItem(activo: boolean) {
  return cn(
    'relative flex size-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-medium text-muted-foreground outline-none',
    'transition-colors active:bg-accent focus-visible:bg-accent focus-visible:text-brand',
    // Indicador superior de la sección actual.
    'before:absolute before:top-0 before:h-0.5 before:w-10 before:rounded-b-full before:bg-primary before:opacity-0 before:transition-opacity',
    activo && 'font-semibold text-brand before:opacity-100',
  )
}

function Icono({ icono: Componente }: { icono: ComponentType<SVGProps<SVGSVGElement>> }) {
  return (
    <span className="flex size-7 items-center justify-center" aria-hidden="true">
      <Componente className="size-5" />
    </span>
  )
}

function CirculoWhatsapp({ children }: { children: ReactNode }) {
  return (
    <span
      className="flex size-7 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground"
      aria-hidden="true"
    >
      {children}
    </span>
  )
}
