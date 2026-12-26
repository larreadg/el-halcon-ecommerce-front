/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** RUC de El Halcón. El catálogo siempre consulta esta empresa. */
  readonly VITE_EMPRESA_RUC: string
  /** Base de la API. En desarrollo es relativa y pasa por el proxy de Vite. */
  readonly VITE_API_URL?: string
  /** Origen que se antepone a las rutas de imágenes (/uploads/...). */
  readonly VITE_ASSETS_URL?: string
  /** URL pública del sitio, para los enlaces que se comparten. */
  readonly VITE_SITE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
