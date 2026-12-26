/** Minúsculas y sin tildes, para filtrar listas sin distinguir acentos. */
export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/**
 * Pasa un texto en mayúsculas (como llegan nombres y direcciones de sucursal) a
 * mayúscula inicial por palabra. Deja como están las palabras con números.
 */
export const desdeMayusculas = (texto: string) =>
  texto
    .toLowerCase()
    .replace(/(^|[\s(/-])(\p{L})/gu, (_, separador: string, letra: string) => separador + letra.toUpperCase())

export const inicial = (texto: string) => {
  const letra = normalizar(texto).match(/\p{L}|\d/u)?.[0]
  return letra ? letra.toUpperCase() : '#'
}

/**
 * Copia al portapapeles. Si la API moderna no está disponible o el navegador la
 * bloquea (contexto no seguro, vistas embebidas), recurre a la selección de texto.
 */
export async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const campo = document.createElement('textarea')
    campo.value = texto
    campo.setAttribute('readonly', '')
    campo.style.position = 'fixed'
    campo.style.opacity = '0'
    document.body.append(campo)
    campo.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      campo.remove()
    }
  }
}
