import { useSyncExternalStore } from 'react'

const consulta = '(prefers-reduced-motion: reduce)'

function suscribir(avisar: () => void) {
  const media = window.matchMedia(consulta)
  media.addEventListener('change', avisar)
  return () => media.removeEventListener('change', avisar)
}

export function usePrefersReducedMotion() {
  return useSyncExternalStore(
    suscribir,
    () => window.matchMedia(consulta).matches,
    () => false,
  )
}
