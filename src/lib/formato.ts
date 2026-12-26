import { env } from '@/config/env'
import type { Articulo, Empresa } from '@/types/catalogo'

const guaranies = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 })
const porcentaje = new Intl.NumberFormat('es-PY', { maximumFractionDigits: 1 })
const enteros = new Intl.NumberFormat('es-PY')

export const formatearGs = (monto: string | number) => `Gs. ${guaranies.format(Number(monto))}`

export const formatearDescuento = (valor: string | number) => `-${porcentaje.format(Number(valor))}%`

export const formatearCantidad = (valor: number) => enteros.format(valor)

/** Precio de venta, precio que se paga y descuento, tal como los manda el back. */
export function preciosDe(articulo: Articulo) {
  return {
    venta: articulo.precioVenta,
    final: articulo.oferta?.precioConOferta ?? articulo.precioVenta,
    descuento: articulo.oferta?.porcentaje ?? null,
  }
}

/** Las imágenes llegan como rutas del back (/uploads/...). */
export const urlImagen = (ruta: string) =>
  /^https?:\/\//.test(ruta) ? ruta : `${env.assetsUrl}${ruta}`

export function urlWhatsapp(numero: string | null | undefined, texto?: string) {
  if (!numero) return null
  return texto ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : `https://wa.me/${numero}`
}

export const nombreEmpresa = (empresa: Empresa | undefined) =>
  empresa?.nombreFantasia ?? empresa?.razonSocial ?? 'El Halcón'

export function urlPublicaArticulo(codigo: string) {
  const origen = env.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  return `${origen}/item/${encodeURIComponent(codigo)}`
}
