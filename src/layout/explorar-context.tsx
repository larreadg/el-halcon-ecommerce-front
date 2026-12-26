import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type PestaniaExplorar = 'categorias' | 'marcas'

interface ExplorarContexto {
  abierto: boolean
  pestania: PestaniaExplorar
  abrir: (pestania?: PestaniaExplorar) => void
  setAbierto: (abierto: boolean) => void
  setPestania: (pestania: PestaniaExplorar) => void
}

const Contexto = createContext<ExplorarContexto | null>(null)

/** Estado del panel lateral "Explorar" (categorías y marcas). */
export function ExplorarProvider({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState(false)
  const [pestania, setPestania] = useState<PestaniaExplorar>('categorias')

  const abrir = useCallback((destino?: PestaniaExplorar) => {
    if (destino) setPestania(destino)
    setAbierto(true)
  }, [])

  const valor = useMemo(
    () => ({ abierto, pestania, abrir, setAbierto, setPestania }),
    [abierto, pestania, abrir],
  )

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExplorar() {
  const contexto = useContext(Contexto)
  if (!contexto) throw new Error('useExplorar debe usarse dentro de <ExplorarProvider>')
  return contexto
}
