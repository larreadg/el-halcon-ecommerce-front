import { QueryClient } from '@tanstack/react-query'

import { ApiError } from '@/lib/api'

/**
 * El back limita a 60 pedidos por minuto por IP: no se reintenta un 4xx y no se
 * vuelve a pedir al recuperar el foco. Un 429 se reintenta una sola vez, tarde.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
      retry: (intentos, error) => {
        if (error instanceof ApiError) {
          if (error.status === 429) return intentos < 1
          if (error.status >= 400 && error.status < 500) return false
        }
        return intentos < 2
      },
      retryDelay: (intento, error) =>
        error instanceof ApiError && error.status === 429 ? 15_000 : Math.min(1000 * 2 ** intento, 8000),
    },
  },
})
