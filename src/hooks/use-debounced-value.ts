import { useEffect, useState } from 'react'

/** Devuelve `valor` recién cuando dejó de cambiar durante `demora` ms. */
export function useDebouncedValue<T>(valor: T, demora = 300) {
  const [estable, setEstable] = useState(valor)

  useEffect(() => {
    const temporizador = window.setTimeout(() => setEstable(valor), demora)
    return () => window.clearTimeout(temporizador)
  }, [valor, demora])

  return estable
}
