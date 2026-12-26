import { HeadphonesIcon, ShieldCheckIcon, StarIcon, TruckIcon, type LucideIcon } from 'lucide-react'

export const NOMBRE_SITIO = 'El Halcón Ferretería'

/**
 * Banners fijos de la portada. No vienen del back.
 *
 * Cada banner se dibuja con la paleta del sitio. Si más adelante hay piezas
 * gráficas, agregá `imagen` (y opcionalmente `imagenMobile`) con rutas de
 * /public/banners: en ese caso se muestra la imagen en lugar del diseño.
 */
export type AccionBanner =
  | { tipo: 'ruta'; etiqueta: string; to: string }
  | { tipo: 'whatsapp'; etiqueta: string; mensaje: string }
  | { tipo: 'explorar'; etiqueta: string; pestania: 'categorias' | 'marcas' }

export interface Banner {
  id: string
  titulo: string
  bajada: string
  accion: AccionBanner
  variante: 'naranja' | 'azul' | 'claro'
  imagen?: { src: string; srcMobile?: string; alt: string }
}

export const BANNERS: Banner[] = [
  {
    id: 'catalogo',
    variante: 'naranja',
    titulo: 'Todo para tu obra, en un solo lugar',
    bajada: 'Herramientas, materiales, electricidad y plomería. Buscá por nombre, código o marca.',
    accion: { tipo: 'ruta', etiqueta: 'Ver catálogo', to: '/buscar/productos' },
  },
  {
    id: 'whatsapp',
    variante: 'azul',
    titulo: '¿No encontrás lo que buscás?',
    bajada: 'Escribinos por WhatsApp y te ayudamos a conseguirlo.',
    accion: {
      tipo: 'whatsapp',
      etiqueta: 'Escribir por WhatsApp',
      mensaje: 'Hola! Estoy buscando un producto y quería consultar.',
    },
  },
  {
    id: 'marcas',
    variante: 'claro',
    titulo: 'Encontrá tu marca de confianza',
    bajada: 'Explorá el catálogo por marca o por categoría.',
    accion: { tipo: 'explorar', etiqueta: 'Ver marcas', pestania: 'marcas' },
  },
]

export interface SenalConfianza {
  icono: LucideIcon
  texto: string
}

export const SENALES_CONFIANZA: SenalConfianza[] = [
  { icono: TruckIcon, texto: 'Envíos a todo el país' },
  { icono: HeadphonesIcon, texto: 'Atención personalizada' },
  { icono: ShieldCheckIcon, texto: 'Calidad garantizada' },
  { icono: StarIcon, texto: 'Más de 10 años en el rubro' },
]

/** Colores para los monogramas de categorías y marcas (no tienen imagen). */
export const PALETA_MONOGRAMAS = [
  { fondo: '#f97316', texto: '#03045e' },
  { fondo: '#03045e', texto: '#ffffff' },
  { fondo: '#0077b6', texto: '#ffffff' },
  { fondo: '#48cae4', texto: '#03045e' },
  { fondo: '#52b788', texto: '#03045e' },
  { fondo: '#e76f51', texto: '#03045e' },
  { fondo: '#264653', texto: '#ffffff' },
  { fondo: '#e9c46a', texto: '#03045e' },
] as const

/** Por posición: así dos tarjetas contiguas nunca comparten color. */
export const colorMonograma = (indice: number) => PALETA_MONOGRAMAS[indice % PALETA_MONOGRAMAS.length]
