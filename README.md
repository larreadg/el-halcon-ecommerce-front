# El Halcón Ecommerce Front

Catálogo público de la Ferretería El Halcón: React 19, shadcn/ui, Tailwind CSS v4, react-router y React Query.

## Desarrollo

Requiere el back de desarrollo (`VITE_BACK_PROXY_TARGET` en `.env.development`, hoy `https://192.168.0.56:3443`).

```bash
npm install
npm run dev      # http://localhost:4200
```

Las variables están en `.env.development`; las de producción se documentan en `.env.example`.

## Scripts

- `npm run dev`: servidor de desarrollo (puerto 4200, con proxy de `/api` y `/uploads` al back).
- `npm run build`: chequeo de tipos y build de producción en `dist/`.
- `npm run preview`: sirve el build.
- `npm run lint`: oxlint.
