# CLAUDE.md — El Halcón Ecommerce Front

Guía de trabajo para Claude Code en este proyecto Angular 21.

---

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Angular 21 (standalone, signals) |
| UI Components | PrimeNG 21 |
| Layout / Utilities CSS | PrimeFlex 4 |
| Iconos | PrimeIcons 7 (`pi pi-*`) |
| Estilos | SCSS (componente-scoped) |
| HTTP | `HttpClient` + `Observable` + `rxjs` |
| Pruebas | Vitest + jsdom |

---

## Angular 21 — Reglas obligatorias

- **Siempre standalone.** Ningún componente usa `NgModule`. No crear módulos nuevos.
- **Signals para estado reactivo.** Usar `signal()`, `computed()`, `effect()`. No usar `BehaviorSubject` para estado local.
- **Inyección con `inject()`.** No usar el constructor para inyectar dependencias.
- **Control flow moderno.** Usar `@if`, `@for`, `@else`, `@switch`. No usar `*ngIf`, `*ngFor`, `*ngSwitch`.
- **Lazy loading en rutas.** Todas las páginas nuevas se agregan con `loadComponent` en `app.routes.ts`.
- **Inputs con signals:** Preferir `input()` e `output()` en lugar de `@Input()` / `@Output()` en componentes nuevos.

---

## PrimeNG — Preferencia sobre HTML custom

**Regla principal:** Si PrimeNG tiene el componente, úsalo. No reinventar botones, inputs, modales, tooltips, chips, badges, ni skeletons.

Componentes ya en uso en el proyecto:

| Necesidad | Componente PrimeNG |
|---|---|
| Botón | `p-button` con `[text]`, `[rounded]`, `[outlined]`, `[severity]` |
| Input texto | directiva `pInputText` sobre `<input>` nativo |
| Loading placeholder | `p-skeleton` |
| Panel deslizante mobile | `p-drawer` |
| Carrusel | `p-carousel` |
| Iconos inline | `<i class="pi pi-*">` |

Importar módulos de PrimeNG en el array `imports` del componente standalone. No importar el módulo global si solo se usa un componente.

---

## PrimeFlex — Layout y spacing

**Regla principal:** Toda composición de layout se hace con clases de PrimeFlex. No escribir CSS manual para `display: flex`, `gap`, `grid`, `padding`, `margin` si PrimeFlex lo cubre.

Clases de uso frecuente en el proyecto:

- **Flexbox:** `flex`, `flex-column`, `align-items-center`, `justify-content-between`, `gap-2`
- **Grid:** `grid`, `col-12`, `md:col-6`, `lg:col-4`
- **Spacing:** `p-2`, `px-3`, `mt-4`, `mb-0`
- **Display responsive:** `hidden`, `lg:flex`, `md:block`
- **Texto:** `text-center`, `font-bold`, `text-sm`, `text-color-secondary`

Breakpoints disponibles: `sm:` (576px), `md:` (768px), `lg:` (992px), `xl:` (1200px).

---

## PrimeIcons — Iconografía

Usar siempre clases `pi pi-*`. No usar SVGs inline, FontAwesome, ni otros icon sets.

Ejemplos: `pi pi-search`, `pi pi-shopping-cart`, `pi pi-phone`, `pi pi-angle-right`, `pi pi-star-fill`.

En botones de PrimeNG usar el prop `icon="pi pi-*"`.

---

## CSS y SCSS

- Cada componente tiene su propio `.scss` de scope (`:host` si hace falta, `:host ::ng-deep` solo como último recurso para sobreescribir PrimeNG).
- Estilos globales solo en `src/styles.scss`.
- Variables CSS del proyecto definidas en `:root`:
  - `--color-primary: #f97316` (naranja)
  - `--color-secondary: #03045e` (azul oscuro)
  - `--navbar-height: 56px` (móvil) / `68px` (lg+)
  - Variables PrimeNG: `--p-*` (no sobreescribir sin necesidad)
- **No escribir CSS manual** para cosas que PrimeFlex cubre (flex, grid, spacing, responsive).
- Escribir CSS custom solo cuando PrimeFlex/PrimeNG no cubran el caso. Si lo haces, deja un comentario explicando por qué.

---

## Convenciones de nombres

| Artefacto | Convención | Ejemplo |
|---|---|---|
| Componente | `PascalCase` + `Component` | `BuscarComponent` |
| Servicio | `PascalCase` + `Service` | `ProductosService` |
| Modelo / Interface | `PascalCase` singular | `Producto`, `Marca` |
| Archivo componente | `kebab-case.component.{ts,html,scss}` | `navbar.component.ts` |
| Archivo servicio | `kebab-case.service.ts` | `productos.service.ts` |
| Archivo modelo | `kebab-case.model.ts` | `producto.model.ts` |
| Selector CSS componente | `app-*` | `app-navbar` |
| Métodos y variables | `camelCase`, nombres en español | `cargarProductos()`, `cargandoBanners` |
| Signals de carga | prefijo `cargando` | `cargandoDestacados = signal(true)` |
| Signals de datos | nombre de la entidad | `productos = signal<Producto[]>([])` |

---

## Estructura de carpetas

```
src/app/
├── core/
│   ├── models/       ← interfaces y tipos (sin lógica)
│   └── services/     ← servicios HTTP con inject(HttpClient)
├── layout/
│   ├── navbar/
│   └── footer/
└── pages/            ← una carpeta por ruta, lazy-loaded
    ├── home/
    ├── buscar/
    └── item/
```

- Cada nueva página va en `pages/<nombre>/` con sus 3 archivos (`.ts`, `.html`, `.scss`).
- Los servicios compartidos van en `core/services/`.
- No crear subcarpetas `shared/` ni `components/` genéricos sin consenso previo.

---

## Servicios HTTP

Patrón estándar del proyecto:

```typescript
@Injectable({ providedIn: 'root' })
export class MiServicio {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  readonly imageBase = environment.imageBase;

  getData(): Observable<MiModelo[]> {
    return this.http
      .get<HalconApiResponse<MiModelo[]>>(`${this.baseUrl}/endpoint`)
      .pipe(map(res => res.data));
  }
}
```

- Usar `HalconApiResponse<T>` (definido en `banner.model.ts`) como wrapper de respuesta. **No crear nuevos tipos wrapper** (hay una inconsistencia existente con `ApiResponse<T>` en categorías — no propagarla).
- Construir query strings con `URLSearchParams` (ver `ProductosService.buscar()`).
- No poner lógica de UI en servicios.

---

## Patrones de componente

```typescript
@Component({
  selector: 'app-mi-pagina',
  standalone: true,
  imports: [ButtonModule, SkeletonModule, RouterLink],  // solo lo necesario
  templateUrl: './mi-pagina.component.html',
  styleUrl: './mi-pagina.component.scss',
})
export class MiPaginaComponent implements OnInit {
  private readonly miServicio = inject(MiServicio);

  items = signal<MiModelo[]>([]);
  cargando = signal(true);
  itemsFiltrados = computed(() => this.items().filter(...));

  ngOnInit(): void {
    this.miServicio.getData().subscribe(data => {
      this.items.set(data);
      this.cargando.set(false);
    });
  }
}
```

- Mostrar `p-skeleton` mientras `cargando()` sea `true`.
- Manejar estados vacíos con `@if (items().length === 0)`.

---

## Routing

Agregar rutas en `app.routes.ts`:

```typescript
{
  path: 'mi-pagina',
  loadComponent: () =>
    import('./pages/mi-pagina/mi-pagina.component').then(m => m.MiPaginaComponent)
}
```

- Usar `data: { scope: '...' }` para pasar contexto a componentes reutilizables (ver `BuscarComponent`).
- Usar `[routerLink]` en templates, `Router.navigate()` en lógica.

---

## Accesibilidad básica

- Todos los `<img>` deben tener `alt` descriptivo.
- Botones icon-only deben tener `aria-label`.
- Inputs deben tener `<label>` asociado con `for` / `id`, o usar `aria-label`.
- Mantener orden lógico de headings (`h1` → `h2` → `h3`).
- No usar `<div>` ni `<span>` clicables; usar `<button>` o `<a>`.

---

## Consistencia visual

- El color primario es naranja (`--color-primary`). Usar `severity="primary"` en botones principales.
- El color secundario es azul oscuro (`--color-secondary`). Usar para headers y elementos de marca.
- Fuente: Google Sans (cargada en `styles.scss`). No importar otras fuentes.
- Imágenes de productos y marcas: siempre con `imageBase` del servicio correspondiente como prefijo de URL.
- Cards de producto: mantener estructura visual consistente con las ya existentes en `home.component.html`.

---

## Refactors y cambios grandes

Antes de hacer cualquiera de estas acciones, **proponer el enfoque y esperar aprobación**:

- Reorganizar carpetas o mover archivos.
- Cambiar el sistema de estado (agregar NgRx, Akita, etc.).
- Modificar `app.routes.ts` de forma estructural.
- Alterar `styles.scss` globales o el tema de PrimeNG.
- Extraer componentes reutilizables de componentes existentes.
- Cambiar la interfaz de un modelo que ya usan varios servicios.

Para cambios pequeños (agregar una clase PrimeFlex, corregir un template, agregar un botón con PrimeNG), proceder directamente.
