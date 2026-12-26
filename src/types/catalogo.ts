/**
 * Contrato del catálogo público del back (/api/v1/articulos-publicos/:ruc).
 * Los montos y porcentajes llegan como string: se formatean, no se recalculan.
 */

export interface Imagen {
  url: string
  urlMiniatura: string
  ancho: number
  alto: number
}

export interface ImagenDetalle extends Imagen {
  principal: boolean
}

export interface Referencia {
  id: string
  nombre: string
}

export type Marca = Referencia
export type Categoria = Referencia

export interface Unidad {
  codigo: string
  nombre: string
}

export interface Oferta {
  porcentaje: string
  precioConOferta: string
}

export interface Articulo {
  codigo: string
  nombre: string
  descripcion: string | null
  marca: Marca | null
  categorias: Categoria[]
  unidad: Unidad
  precioVenta: string
  imagen: Imagen | null
  oferta: Oferta | null
}

export interface ArticuloDetalle extends Articulo {
  imagenes: ImagenDetalle[]
}

export interface Paginado<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ColorMarca {
  fondo: string
  texto: string | null
}

export interface Empresa {
  razonSocial: string
  nombreFantasia: string | null
  /** Normalizado para wa.me (ej. 595981123456). */
  whatsapp: string | null
  slogan: string | null
  colores: { primario: ColorMarca; secundario: ColorMarca } | null
  logo: Imagen | null
}

/**
 * Sucursal que la empresa marca para mostrar (GET /:ruc/sucursales, sin
 * paginar). Nombre y dirección vienen en mayúsculas; `horario` es texto libre
 * de una línea y `urlMapa` un enlace listo a Google Maps.
 */
export interface Sucursal {
  nombre: string
  direccion: string
  horario: string | null
  urlMapa: string | null
}

export type OrdenArticulos = 'precio_asc' | 'precio_desc'

export interface FiltrosArticulos {
  page?: number
  pageSize?: number
  buscar?: string | null
  marcaIds?: string[]
  categoriaIds?: string[]
  orden?: OrdenArticulos | null
}

export interface FiltrosReferencias {
  page?: number
  pageSize?: number
  buscar?: string | null
}
