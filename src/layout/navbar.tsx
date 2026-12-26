import { MenuIcon } from 'lucide-react'
import { Link, useLocation, useSearchParams } from 'react-router'

import { Button } from '@/components/ui/button'
import { Buscador } from '@/components/catalogo/buscador'
import { NOMBRE_SITIO } from '@/config/sitio'
import { useExplorar } from '@/layout/explorar-context'

export function Navbar() {
  const { abrir } = useExplorar()
  const location = useLocation()
  const [params] = useSearchParams()
  const enBuscador = location.pathname.startsWith('/buscar')
  const termino = enBuscador ? (params.get('q') ?? '') : ''

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-(--navbar-height) max-w-7xl items-center gap-3 px-4">
        <Button
          variant="ghost"
          size="icon-lg"
          className="lg:hidden"
          onClick={() => abrir()}
          aria-label="Abrir categorías y marcas"
        >
          <MenuIcon />
        </Button>

        <Link
          to="/"
          className="absolute left-1/2 -translate-x-1/2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:static lg:translate-x-0"
        >
          <img src="/logo3.png" alt={`${NOMBRE_SITIO}, inicio`} width={1445} height={466} className="h-8 w-auto lg:h-10" />
        </Link>

        <Button size="lg" className="hidden rounded-full px-4 font-semibold lg:inline-flex" onClick={() => abrir()}>
          <MenuIcon data-icon="inline-start" />
          Categorías
        </Button>

        <Buscador key={termino} id="buscar-navbar" valorInicial={termino} className="hidden max-w-2xl flex-1 lg:block" />
      </div>
    </header>
  )
}
