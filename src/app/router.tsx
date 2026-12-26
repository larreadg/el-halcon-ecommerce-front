import { createBrowserRouter } from 'react-router'

import { RootLayout } from '@/layout/root-layout'
import { ErrorRuta, NoEncontradaPage } from '@/pages/no-encontrada-page'
import { HomePage } from '@/pages/home/home-page'
import type { Alcance } from '@/pages/buscar/buscar-page'

/** Las páginas, salvo la portada, se cargan bajo demanda. */
const buscar = (alcance: Alcance) => async () => {
  const { BuscarPage } = await import('@/pages/buscar/buscar-page')
  return { Component: () => <BuscarPage alcance={alcance} /> }
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    ErrorBoundary: ErrorRuta,
    children: [
      { index: true, Component: HomePage },
      { path: 'buscar/productos', lazy: buscar('general') },
      { path: 'buscar/marcas/:id', lazy: buscar('marca') },
      { path: 'buscar/categorias/:id', lazy: buscar('categoria') },
      {
        path: 'item/:codigo',
        lazy: async () => ({ Component: (await import('@/pages/item/item-page')).ItemPage }),
      },
      { path: '*', Component: NoEncontradaPage },
    ],
  },
])
