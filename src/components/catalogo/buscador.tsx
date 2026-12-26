import { useState, type FormEvent } from 'react'
import { SearchIcon } from 'lucide-react'
import { useNavigate } from 'react-router'

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

interface BuscadorProps {
  id: string
  /** Valor con el que arranca el campo. Cambiá `key` para reiniciarlo. */
  valorInicial?: string
  placeholder?: string
  /** Si no se pasa, navega al catálogo con ?q=. */
  onBuscar?: (termino: string) => void
  className?: string
  etiqueta?: string
}

export function Buscador({
  id,
  valorInicial = '',
  placeholder = 'Buscar por nombre, código o marca',
  onBuscar,
  className,
  etiqueta = 'Buscar productos',
}: BuscadorProps) {
  const navigate = useNavigate()
  const [termino, setTermino] = useState(valorInicial)

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const limpio = termino.trim()
    if (onBuscar) {
      onBuscar(limpio)
      return
    }
    navigate(limpio ? `/buscar/productos?q=${encodeURIComponent(limpio)}` : '/buscar/productos')
  }

  return (
    <form role="search" onSubmit={enviar} className={cn('w-full', className)}>
      <label htmlFor={id} className="sr-only">
        {etiqueta}
      </label>
      <InputGroup className="h-11 rounded-full bg-card pr-1 shadow-xs">
        <InputGroupAddon className="pl-4">
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={placeholder}
          value={termino}
          onChange={(evento) => setTermino(evento.target.value)}
          className="text-base md:text-sm"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton type="submit" variant="default" size="sm" className="h-9 rounded-full px-4 font-semibold">
            Buscar
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
