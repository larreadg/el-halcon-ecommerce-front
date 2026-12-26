import { CompassIcon } from 'lucide-react'
import { Link, isRouteErrorResponse, useRouteError } from 'react-router'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { NOMBRE_SITIO } from '@/config/sitio'

export function NoEncontradaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10">
      <title>{`Página no encontrada | ${NOMBRE_SITIO}`}</title>
      <Empty className="rounded-2xl border border-dashed bg-card py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CompassIcon />
          </EmptyMedia>
          <EmptyTitle>Esta página no existe</EmptyTitle>
          <EmptyDescription>Revisá la dirección o seguí desde el catálogo.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild className="rounded-full font-semibold">
            <Link to="/buscar/productos">Ir al catálogo</Link>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}

/** Error inesperado al renderizar o al cargar una ruta. */
export function ErrorRuta() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NoEncontradaPage />

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10">
      <Empty className="rounded-2xl border border-dashed bg-card py-16">
        <EmptyHeader>
          <EmptyTitle>Algo salió mal</EmptyTitle>
          <EmptyDescription>Recargá la página. Si el problema sigue, escribinos por WhatsApp.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={() => window.location.reload()} className="rounded-full font-semibold">
            Recargar
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
