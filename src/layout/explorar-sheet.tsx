import { useMemo, useState } from 'react'
import { ChevronRightIcon, FilterIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'

import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Buscador } from '@/components/catalogo/buscador'
import { useTodasLasCategorias, useTodasLasMarcas } from '@/hooks/use-catalogo'
import { useExplorar, type PestaniaExplorar } from '@/layout/explorar-context'
import { inicial, normalizar } from '@/lib/texto'
import type { Referencia } from '@/types/catalogo'

const RUTAS: Record<PestaniaExplorar, string> = {
  categorias: '/buscar/categorias',
  marcas: '/buscar/marcas',
}

/** Panel lateral: buscador y listas completas de categorías y marcas. */
export function ExplorarSheet() {
  const { abierto, setAbierto, pestania, setPestania } = useExplorar()
  const navigate = useNavigate()
  const categorias = useTodasLasCategorias(abierto && pestania === 'categorias')
  const marcas = useTodasLasMarcas(abierto && pestania === 'marcas')

  function buscar(termino: string) {
    setAbierto(false)
    navigate(termino ? `/buscar/productos?q=${encodeURIComponent(termino)}` : '/buscar/productos')
  }

  return (
    <Sheet open={abierto} onOpenChange={setAbierto}>
      <SheetContent
        side="left"
        className="w-[88vw] gap-0 p-0 sm:max-w-sm"
        // El foco va al panel y no al buscador: en el celular abriría el teclado.
        onOpenAutoFocus={(evento) => {
          evento.preventDefault()
          ;(evento.currentTarget as HTMLElement | null)?.focus()
        }}
      >
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle className="text-base">Explorar</SheetTitle>
          <SheetDescription className="sr-only">
            Buscá productos o recorré el catálogo por categoría o por marca.
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pt-4">
          <Buscador id="buscar-explorar" onBuscar={buscar} />
        </div>

        <Tabs
          value={pestania}
          onValueChange={(valor) => setPestania(valor as PestaniaExplorar)}
          className="flex min-h-0 flex-1 flex-col gap-0 pt-4"
        >
          <TabsList className="mx-4 grid w-auto grid-cols-2">
            <TabsTrigger value="categorias">Categorías</TabsTrigger>
            <TabsTrigger value="marcas">Marcas</TabsTrigger>
          </TabsList>

          <TabsContent value="categorias" className="flex min-h-0 flex-1 flex-col">
            <ListaReferencias
              tipo="categorias"
              items={categorias.data}
              cargando={categorias.isPending}
              error={categorias.isError}
              onReintentar={() => categorias.refetch()}
              onElegir={() => setAbierto(false)}
            />
          </TabsContent>
          <TabsContent value="marcas" className="flex min-h-0 flex-1 flex-col">
            <ListaReferencias
              tipo="marcas"
              items={marcas.data}
              cargando={marcas.isPending}
              error={marcas.isError}
              onReintentar={() => marcas.refetch()}
              onElegir={() => setAbierto(false)}
            />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}

interface ListaReferenciasProps {
  tipo: PestaniaExplorar
  items: Referencia[] | undefined
  cargando: boolean
  error: boolean
  onReintentar: () => void
  onElegir: () => void
}

function ListaReferencias({ tipo, items, cargando, error, onReintentar, onElegir }: ListaReferenciasProps) {
  const [filtro, setFiltro] = useState('')
  const etiqueta = tipo === 'categorias' ? 'categorías' : 'marcas'

  // Agrupadas por letra inicial: son listas largas y alfabéticas.
  const grupos = useMemo(() => {
    const termino = normalizar(filtro)
    const visibles = (items ?? []).filter((item) => !termino || normalizar(item.nombre).includes(termino))
    const porLetra = new Map<string, Referencia[]>()
    for (const item of visibles) {
      const letra = inicial(item.nombre)
      porLetra.set(letra, [...(porLetra.get(letra) ?? []), item])
    }
    return Array.from(porLetra, ([letra, referencias]) => ({ letra, referencias }))
  }, [items, filtro])

  return (
    <>
      <div className="px-4 py-3">
        <InputGroup className="h-10">
          <InputGroupAddon>
            <FilterIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={filtro}
            onChange={(evento) => setFiltro(evento.target.value)}
            placeholder={`Filtrar ${etiqueta}`}
            aria-label={`Filtrar ${etiqueta}`}
          />
        </InputGroup>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-6">
        {cargando ? (
          <div className="flex flex-col gap-2 px-2">
            {Array.from({ length: 10 }, (_, indice) => (
              <Skeleton key={indice} className="h-8 w-full" />
            ))}
          </div>
        ) : error ? (
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyTitle>No pudimos cargar las {etiqueta}</EmptyTitle>
              <EmptyDescription>Revisá tu conexión y probá de nuevo.</EmptyDescription>
            </EmptyHeader>
            <Button variant="outline" onClick={onReintentar}>
              Reintentar
            </Button>
          </Empty>
        ) : grupos.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-muted-foreground">
            Ninguna {tipo === 'categorias' ? 'categoría' : 'marca'} coincide con “{filtro}”.
          </p>
        ) : (
          grupos.map((grupo) => (
            <section key={grupo.letra} aria-label={`${etiqueta} con ${grupo.letra}`}>
              <h3 className="sticky top-0 z-10 bg-popover px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                {grupo.letra}
              </h3>
              <ul className="flex flex-col">
                {grupo.referencias.map((referencia) => (
                  <li key={referencia.id}>
                    <Link
                      to={`${RUTAS[tipo]}/${referencia.id}`}
                      state={{ nombres: { [referencia.id]: referencia.nombre } }}
                      onClick={onElegir}
                      className="group/item flex items-center justify-between gap-2 rounded-md px-2 py-3 text-[0.9375rem] outline-none md:py-2 md:text-sm hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="truncate">{referencia.nombre}</span>
                      <ChevronRightIcon
                        className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/item:opacity-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </>
  )
}
