import { useState } from 'react'
import { PackageIcon } from 'lucide-react'

import { cn } from '@/lib/utils'
import { urlImagen } from '@/lib/formato'
import type { Imagen } from '@/types/catalogo'

interface ProductoImagenProps {
  imagen: Imagen | null
  alt: string
  /** Se muestra en el placeholder: la mayoría de los artículos no tiene foto. */
  marca?: string | null
  tamanio?: 'miniatura' | 'completa'
  prioridad?: boolean
  className?: string
}

export function ProductoImagen({
  imagen,
  alt,
  marca,
  tamanio = 'miniatura',
  prioridad = false,
  className,
}: ProductoImagenProps) {
  const [fallo, setFallo] = useState(false)

  if (!imagen || fallo) {
    return (
      <div
        className={cn(
          'flex size-full flex-col items-center justify-center gap-2 bg-secondary px-3 text-brand/25',
          className,
        )}
      >
        <PackageIcon className="size-10" strokeWidth={1.25} aria-hidden="true" />
        {marca ? (
          <span className="max-w-full truncate text-xs font-semibold text-muted-foreground">{marca}</span>
        ) : null}
        <span className="sr-only">{alt}, sin imagen</span>
      </div>
    )
  }

  return (
    <img
      src={urlImagen(tamanio === 'miniatura' ? imagen.urlMiniatura : imagen.url)}
      width={imagen.ancho}
      height={imagen.alto}
      alt={alt}
      loading={prioridad ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFallo(true)}
      className={cn('size-full bg-card object-contain', className)}
    />
  )
}
