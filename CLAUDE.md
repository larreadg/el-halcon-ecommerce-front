# CLAUDE.md — El Halcón Ecommerce Front

Catálogo público, de solo lectura, de la Ferretería El Halcón. Sin carrito ni login: las consultas y compras se cierran por WhatsApp.

---

## Stack

| Capa | Tecnología |
|---|---|
| Build | Vite 8 (`npm run dev` en el puerto **4200**) |
| UI | React 19 + TypeScript |
| Componentes | shadcn/ui (base radix, preset `nova`), en `src/components/ui` |
| Estilos | Tailwind CSS v4 (tema en `src/index.css`, sin `tailwind.config`) |
| Iconos | lucide-react |
| Rutas | react-router 8 (`createBrowserRouter`, páginas con `lazy`) |
| Datos | @tanstack/react-query 5 sobre `fetch` |
| Lint | oxlint (`npm run lint`) |

Comprobación antes de entregar: `npm run build` (incluye `tsc -b`) y `npm run lint`.

---

## Backend

- API propia (proyecto `factyble-gestion-back`, documentada en `docs/modulos/articulo-publico.md`). Ante dudas o cambios en endpoints, consultar a la sesión **back**.
- **El alcance es siempre la empresa El Halcón**: todas las rutas llevan su RUC, `/api/v1/articulos-publicos/:ruc/...`. El RUC sale de `VITE_EMPRESA_RUC` (dev: `1234567-9`; producción: el real).
- Envoltorio: `{ ok: true, data }` o `{ ok: false, error: { code, message } }`. `apiGet` (`src/lib/api.ts`) lo desenvuelve y lanza `ApiError`.
- Endpoints: lista de artículos, artículo por **código** (no por id), `marcas`, `categorias`, `empresa`, `sucursales`.
- Los montos llegan como **string**: se formatean con `formatearGs`, nunca se recalculan. El precio final es `oferta?.precioConOferta ?? precioVenta` (`preciosDe`).
- Las imágenes son rutas relativas (`/uploads/...`): siempre pasar por `urlImagen`.
- **Límite: 60 pedidos/min por IP** para todo el catálogo. No traer el catálogo completo, no pedir facetas armadas en el front y reutilizar la caché de React Query. Las listas completas de marcas y categorías se cargan solo donde hacen falta (panel Explorar, portada).
- En dev, Vite hace proxy de `/api` y `/uploads` al back de `VITE_BACK_PROXY_TARGET` (hoy `https://192.168.0.56:3443`, con certificado autofirmado: el proxy usa `secure: false`). Así no dependemos de CORS.

---

## Estructura

```
src/
  app/          router y QueryClient
  config/       env (variables VITE_*) y sitio (banners estáticos, textos fijos)
  types/        tipos del contrato con el back
  lib/          api, formato (Gs., WhatsApp, imágenes), texto, utils (cn)
  services/     llamadas a la API
  hooks/        hooks de React Query (use-catalogo) y utilitarios
  layout/       navbar, panel Explorar, footer, root-layout
  components/
    ui/         shadcn (generados; no editar salvo necesidad)
    catalogo/   piezas propias reutilizables (tarjeta, buscador, carrusel…)
  pages/        home, buscar (general / marca / categoría), item, 404
```

Rutas: `/`, `/buscar/productos`, `/buscar/marcas/:id`, `/buscar/categorias/:id`, `/item/:codigo`.

---

## Reglas de UI

- **Si shadcn tiene el componente, usarlo.** Para agregar uno: `npx shadcn@latest add <componente>`.
- Clases semánticas del tema (`bg-primary`, `text-brand`, `bg-whatsapp`, `bg-oferta`, `text-muted-foreground`…), no colores sueltos.
- Espaciado con `gap-*` (no `space-y-*`); tamaños con `size-*`; iconos dentro de botones con `data-icon`.
- Estados vacíos con `Empty`, carga con `Skeleton`, avisos con `toast` de sonner, formularios con `Field`.
- Marca: naranja `#f97316` (primario, con texto navy para contraste) y navy `#03045e` (`brand`). Tipografía Google Sans en un solo `.woff2` recortado a latín (`src/assets/fuentes`, precargado en `index.html`); si se cambia, regenerarlo recortado, nunca servir el `.ttf` completo. El elemento distintivo es la utilidad `cinta-metrica`.
- Banners **fijos y estáticos** en `src/config/sitio.ts`.
- **100% mobile first.** Se diseña y se revisa primero en ~360 px; escritorio (`lg`) es la ampliación.
  - Debajo de `lg`: barra de navegación inferior de ancho completo (`src/layout/barra-inferior.tsx`: Inicio, Buscar, Categorías, WhatsApp). El layout reserva abajo exactamente su alto (`--barra-inferior` + área segura): nada de huecos ni elementos flotantes que tapen contenido.
  - En la ficha de producto, una barra con precio y "Consultar" reemplaza a la de navegación (`data-barra-producto`, regla en `index.css`).
  - Filtros secundarios en hojas inferiores; áreas táctiles de 40-44 px; campos con 16 px de letra en celulares (iOS hace zoom con menos).
  - El botón flotante de WhatsApp es solo de escritorio.
- Accesibilidad: textos alternativos, `aria-label` en botones de solo icono, foco visible, `prefers-reduced-motion` respetado.

---

## Convenciones

- Código, nombres y textos en español (voseo rioplatense en la interfaz: "Buscá", "Consultá").
- Componentes funcionales con exports nombrados; alias `@/` hacia `src/`.
- Estado de filtros en la URL (`useSearchParams`); los nombres de marca y categoría viajan en el `state` de la navegación para no pedirlos de nuevo.
- TypeScript estricto con `erasableSyntaxOnly`: sin `enum` ni propiedades de parámetro en constructores.
- Comentarios solo cuando explican el porqué.

---

## Despliegue

- Netlify (`netlify.toml`): build `npm run build`, publica `dist`, redirección SPA.
- `netlify/edge-functions/og-product.ts` sirve metadatos Open Graph de `/item/:codigo` a los bots de redes y mensajería.
- Variables en Netlify: `VITE_EMPRESA_RUC`, `VITE_API_URL`, `VITE_ASSETS_URL`, `VITE_SITE_URL` (ver `.env.example`). El back debe permitir el dominio en `CATALOGO_PUBLICO_ORIGENES`.
