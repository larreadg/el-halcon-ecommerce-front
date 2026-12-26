import { Outlet, ScrollRestoration, type Location } from 'react-router'

import { BarraInferior } from '@/layout/barra-inferior'
import { ExplorarProvider } from '@/layout/explorar-context'
import { ExplorarSheet } from '@/layout/explorar-sheet'
import { Footer } from '@/layout/footer'
import { Navbar } from '@/layout/navbar'

// Toda carga completa de página arranca con la clave "default": sin esto, una
// página recién abierta heredaría el scroll de la anterior.
const claveScroll = (location: Location) =>
  location.key === 'default' ? location.pathname + location.search : location.key

export function RootLayout() {
  return (
    <ExplorarProvider>
      {/* En celulares el relleno inferior mide lo mismo que la barra fija: el
          footer termina justo donde empieza la barra. */}
      <div className="flex min-h-dvh flex-col pb-[calc(var(--barra-inferior)+env(safe-area-inset-bottom))] lg:pb-0">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Saltar al contenido
        </a>
        <Navbar />
        <ExplorarSheet />
        <main id="contenido" className="flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <BarraInferior />
      <ScrollRestoration getKey={claveScroll} />
    </ExplorarProvider>
  )
}
