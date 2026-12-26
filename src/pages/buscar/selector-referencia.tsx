import { useState } from 'react'
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategorias, useMarcas } from '@/hooks/use-catalogo'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { cn } from '@/lib/utils'
import type { Referencia } from '@/types/catalogo'

interface SelectorReferenciaProps {
  id: string
  tipo: 'marca' | 'categoria'
  valor: string | null
  nombre: string | null
  onCambiar: (referencia: Referencia | null) => void
  className?: string
}

const TEXTOS = {
  marca: { todas: 'Todas las marcas', buscar: 'Buscar marca', vacio: 'Ninguna marca coincide.' },
  categoria: { todas: 'Todas las categorías', buscar: 'Buscar categoría', vacio: 'Ninguna categoría coincide.' },
}

/**
 * Combobox con búsqueda en el servidor: hay ~500 marcas y ~250 categorías, así
 * que se piden de a 50 y filtradas por lo que se escribe.
 */
export function SelectorReferencia({ id, tipo, valor, nombre, onCambiar, className }: SelectorReferenciaProps) {
  const [abierto, setAbierto] = useState(false)
  const [busqueda, setBusqueda] = useState('')
  const termino = useDebouncedValue(busqueda.trim(), 300)
  const filtros = { pageSize: 50, buscar: termino || null }
  const marcas = useMarcas(filtros, abierto && tipo === 'marca')
  const categorias = useCategorias(filtros, abierto && tipo === 'categoria')
  const consulta = tipo === 'marca' ? marcas : categorias
  const items = consulta.data?.items ?? []
  const textos = TEXTOS[tipo]

  // Con la búsqueda en el servidor cmdk no resalta solo el primer resultado:
  // se controla para que Enter elija la primera coincidencia.
  const primero = items[0]?.id ?? ''
  const [resaltado, setResaltado] = useState(primero)
  const [primeroPrevio, setPrimeroPrevio] = useState(primero)
  if (primero !== primeroPrevio) {
    setPrimeroPrevio(primero)
    setResaltado(primero)
  }

  function elegir(referencia: Referencia | null) {
    onCambiar(referencia)
    setAbierto(false)
    setBusqueda('')
  }

  return (
    // modal: dentro de la hoja de filtros (un diálogo), sin esto la lista no se desplaza.
    <Popover open={abierto} onOpenChange={setAbierto} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={abierto}
          className={cn('h-10 w-full justify-between bg-card px-3 font-normal', className)}
        >
          <span className={cn('truncate', !valor && 'text-muted-foreground')}>
            {valor ? (nombre ?? 'Cargando…') : textos.todas}
          </span>
          <ChevronsUpDownIcon data-icon="inline-end" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <Command shouldFilter={false} value={resaltado} onValueChange={setResaltado}>
          <CommandInput placeholder={textos.buscar} value={busqueda} onValueChange={setBusqueda} />
          <CommandList>
            {consulta.isPending ? (
              <div className="flex flex-col gap-2 p-2" aria-busy="true">
                {Array.from({ length: 5 }, (_, indice) => (
                  <Skeleton key={indice} className="h-7 w-full" />
                ))}
              </div>
            ) : (
              <>
                {consulta.isError ? (
                  <p className="p-4 text-center text-sm text-muted-foreground">No pudimos cargar la lista.</p>
                ) : (
                  <CommandEmpty>{textos.vacio}</CommandEmpty>
                )}
                <CommandGroup>
                  {valor && !termino ? (
                    <CommandItem value="__todas__" onSelect={() => elegir(null)} className="py-2.5 md:py-1.5">
                      <span className="size-4" aria-hidden="true" />
                      {textos.todas}
                    </CommandItem>
                  ) : null}
                  {items.map((referencia) => (
                    <CommandItem
                      key={referencia.id}
                      value={referencia.id}
                      onSelect={() => elegir(referencia)}
                      className="py-2.5 md:py-1.5"
                    >
                      <CheckIcon className={cn(referencia.id === valor ? 'opacity-100' : 'opacity-0')} />
                      {referencia.nombre}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
