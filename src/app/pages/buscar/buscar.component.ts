import { FormsModule } from '@angular/forms';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom, combineLatest } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { ProductoCardComponent } from '../../shared/producto-card/producto-card.component';
import { Categoria } from '../../core/models/categoria.model';
import { Marca } from '../../core/models/marca.model';
import { ParametrosMap } from '../../core/models/parametro.model';
import { Producto } from '../../core/models/producto.model';
import { ParametrosService } from '../../core/services/parametros.service';
import { BuscarProductosParams, OrdenProductos, ProductosService } from '../../core/services/productos.service';

type SearchScope = 'general' | 'marca' | 'tipo';

interface FilterOption {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-buscar',
  imports: [FormsModule, ButtonModule, ChipModule, InputTextModule, PaginatorModule, SelectModule, SkeletonModule, ProductoCardComponent],
  templateUrl: './buscar.component.html',
  styleUrl: './buscar.component.scss'
})
export class BuscarComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productosService = inject(ProductosService);
  private readonly parametrosService = inject(ParametrosService);

  private readonly perPageDefault = 12;
  private productosRequestId = 0;
  private filtrosContextoRequestId = 0;

  readonly imageBase = this.productosService.imageBase;

  readonly scope = signal<SearchScope>('general');
  readonly contextId = signal<number | null>(null);

  readonly cargandoCatalogos = signal(true);
  readonly cargandoProductos = signal(true);
  readonly cargandoFiltrosContexto = signal(false);

  readonly marcas = signal<Marca[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly parametros = signal<ParametrosMap>({});

  readonly productos = signal<Producto[]>([]);
  readonly total = signal(0);
  readonly paginaActual = signal(1);
  readonly itemsPorPagina = signal(this.perPageDefault);
  readonly totalPaginas = signal(0);

  readonly nombreAplicado = signal<string | null>(null);
  readonly nombreDraft = signal('');
  readonly marcaFiltroId = signal<number | null>(null);
  readonly tipoFiltroId = signal<number | null>(null);
  readonly orden = signal<OrdenProductos | null>(null);

  readonly marcasContexto = signal<FilterOption[]>([]);
  readonly tiposContexto = signal<FilterOption[]>([]);

  // Se ocultan los precios solo si el parámetro es exactamente "NO".
  readonly mostrarPrecios = computed(() => (this.parametros()['mostrar_precios'] ?? 'SI').toUpperCase() !== 'NO');

  readonly marcaActual = computed(() => {
    const id = this.contextId();
    if (!id) return null;
    return this.marcas().find(m => m.id === id) ?? null;
  });

  readonly tipoActual = computed(() => {
    const id = this.contextId();
    if (!id) return null;
    return this.categorias().find(c => c.id === id) ?? null;
  });

  readonly opcionesMarca = computed(() => {
    if (this.scope() === 'tipo') {
      return this.marcasContexto();
    }
    return [...this.marcas()]
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
      .map(m => ({ id: m.id, nombre: m.nombre }));
  });

  readonly opcionesTipo = computed(() => {
    if (this.scope() === 'marca') {
      return this.tiposContexto();
    }
    return [...this.categorias()]
      .sort((a, b) => this.formatCategoriaNombre(a).localeCompare(this.formatCategoriaNombre(b), 'es'))
      .map(c => ({ id: c.id, nombre: this.formatCategoriaNombre(c) }));
  });

  readonly titulo = computed(() => {
    if (this.scope() === 'marca') return this.marcaActual()?.nombre ?? 'Productos por marca';
    if (this.scope() === 'tipo') return this.tipoActual()?.nombre ?? 'Productos por tipo';
    return 'Buscar productos';
  });

  readonly descripcion = computed(() => {
    if (this.scope() === 'marca') {
      const marca = this.marcaActual()?.nombre ?? 'esta marca';
      return `Buscá por nombre o descripción y filtrá los tipos de producto disponibles para ${marca}.`;
    }
    if (this.scope() === 'tipo') {
      const tipo = this.tipoActual()?.nombre ?? 'este tipo';
      return `Buscá por nombre o descripción y filtrá las marcas disponibles en ${tipo}.`;
    }
    return 'Explorá todo el catálogo con búsqueda por nombre o descripción, y filtrá por marca y tipo de producto.';
  });

  readonly etiquetaContexto = computed(() => {
    if (this.scope() === 'marca') return 'Marca';
    if (this.scope() === 'tipo') return 'Tipo de producto';
    return null;
  });

  readonly valorContexto = computed(() => {
    if (this.scope() === 'marca') return this.marcaActual()?.nombre ?? null;
    if (this.scope() === 'tipo') {
      const tipo = this.tipoActual();
      return tipo ? this.formatCategoriaNombre(tipo) : null;
    }
    return null;
  });

  readonly mensajeVacio = computed(() => {
    if (this.scope() === 'marca') {
      const marca = this.marcaActual()?.nombre ?? 'esta marca';
      return `No encontramos productos de ${marca} con los filtros actuales.`;
    }
    if (this.scope() === 'tipo') {
      const tipo = this.tipoActual()?.nombre ?? 'este tipo';
      return `No encontramos productos en la categoría "${tipo}" con los filtros actuales.`;
    }
    return 'Probá con otro término o ajustá los filtros para ampliar la búsqueda.';
  });

  readonly ordenOpciones: Array<{ label: string; value: OrdenProductos }> = [
    { label: 'Precio: menor a mayor', value: 'precio_asc' },
    { label: 'Precio: mayor a menor', value: 'precio_desc' },
  ];

  readonly mostrarFiltroMarca = computed(() => this.scope() !== 'marca');
  readonly mostrarFiltroTipo = computed(() => this.scope() !== 'tipo');

  readonly marcaFiltroNombre = computed(() => {
    const id = this.marcaFiltroId();
    if (!id) return null;
    return this.opcionesMarca().find(m => m.id === id)?.nombre ?? null;
  });

  readonly tipoFiltroNombre = computed(() => {
    const id = this.tipoFiltroId();
    if (!id) return null;
    return this.opcionesTipo().find(c => c.id === id)?.nombre ?? null;
  });

  readonly resumenResultados = computed(() => {
    if (this.cargandoProductos()) return 'Buscando productos...';
    const total = this.total();
    if (total === 0) return 'No encontramos productos con los filtros actuales.';
    const desde = (this.paginaActual() - 1) * this.itemsPorPagina() + 1;
    const hasta = Math.min(this.paginaActual() * this.itemsPorPagina(), total);
    return `Mostrando ${desde} a ${hasta} de ${total} productos.`;
  });

  ngOnInit(): void {
    void this.cargarCatalogosBase();

    combineLatest([
      this.route.data,
      this.route.paramMap,
      this.route.queryParamMap
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([data, params, queryParams]) => {
        const nextScope = this.normalizeScope(data['scope']);
        const nextContextId = this.parsePositiveInt(params.get('id'));
        const contextChanged = nextScope !== this.scope() || nextContextId !== this.contextId();

        this.scope.set(nextScope);
        this.contextId.set(nextContextId);
        this.paginaActual.set(this.parsePositiveInt(queryParams.get('page')) ?? 1);

        const q = queryParams.get('q')?.trim() ?? '';
        this.nombreAplicado.set(q || null);
        this.nombreDraft.set(q);

        this.marcaFiltroId.set(nextScope === 'marca' ? null : this.parsePositiveInt(queryParams.get('marca')));
        this.tipoFiltroId.set(nextScope === 'tipo' ? null : this.parsePositiveInt(queryParams.get('tipo')));
        this.orden.set(this.parseOrden(queryParams.get('orden')));

        if (contextChanged) {
          void this.cargarFiltrosDeContexto();
        }

        void this.cargarProductos();
      });
  }

  actualizarNombre(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.nombreDraft.set(target?.value ?? '');
  }

  buscarPorNombre(): void {
    const q = this.nombreDraft().trim();
    this.navegarConQuery({ q: q || null, page: 1 });
  }

  cambiarMarca(id: number | null): void {
    this.navegarConQuery({ marca: id, page: 1 });
  }

  cambiarTipo(id: number | null): void {
    this.navegarConQuery({ tipo: id, page: 1 });
  }

  cambiarOrden(valor: OrdenProductos | null): void {
    this.navegarConQuery({ orden: valor, page: 1 });
  }

  limpiarBusqueda(): void {
    this.nombreDraft.set('');
    this.navegarConQuery({ q: null, page: 1 });
  }

  limpiarFiltros(): void {
    this.nombreDraft.set('');
    this.navegarConQuery({ q: null, marca: null, tipo: null, orden: null, page: 1 });
  }

  irAPagina(page: number): void {
    if (page < 1 || page > this.totalPaginas() || page === this.paginaActual()) return;
    this.navegarConQuery({ page });
  }

  whatsappProductoUrl(producto: Producto): string {
    const numero = this.parametros()['whatsapp'];
    if (!numero) return '#';
    const texto = encodeURIComponent(`Hola! Me interesa el producto: ${producto.nombre}`);
    return `https://wa.me/${numero}?text=${texto}`;
  }

  private async cargarCatalogosBase(): Promise<void> {
    this.cargandoCatalogos.set(true);

    try {
      const [filtros, parametros] = await Promise.all([
        firstValueFrom(this.productosService.getFiltros()),
        firstValueFrom(this.parametrosService.getMap())
      ]);

      this.marcas.set(filtros.marcas);
      this.categorias.set(filtros.categorias);
      this.parametros.set(parametros);
    } catch {
      this.marcas.set([]);
      this.categorias.set([]);
    } finally {
      this.cargandoCatalogos.set(false);
    }
  }

  private async cargarProductos(): Promise<void> {
    const requestId = ++this.productosRequestId;
    this.cargandoProductos.set(true);

    try {
      const respuesta = await firstValueFrom(this.productosService.buscar(this.buildSearchParams()));

      if (requestId !== this.productosRequestId) return;

      this.productos.set(respuesta.items);
      this.total.set(respuesta.total);
      this.itemsPorPagina.set(respuesta.per_page);
      this.totalPaginas.set(respuesta.total_pages);
    } catch {
      if (requestId !== this.productosRequestId) return;
      this.productos.set([]);
      this.total.set(0);
      this.itemsPorPagina.set(this.perPageDefault);
      this.totalPaginas.set(0);
    } finally {
      if (requestId === this.productosRequestId) {
        this.cargandoProductos.set(false);
      }
    }
  }

  private async cargarFiltrosDeContexto(): Promise<void> {
    const scope = this.scope();
    const contextId = this.contextId();

    if (scope === 'general' || !contextId) {
      this.filtrosContextoRequestId += 1;
      this.marcasContexto.set([]);
      this.tiposContexto.set([]);
      this.cargandoFiltrosContexto.set(false);
      return;
    }

    const requestId = ++this.filtrosContextoRequestId;
    this.cargandoFiltrosContexto.set(true);

    try {
      const productos = await this.fetchAllProducts(
        scope === 'marca'
          ? { marcas: [contextId] }
          : { tipos: [contextId] }
      );

      if (requestId !== this.filtrosContextoRequestId) return;

      if (scope === 'marca') {
        this.tiposContexto.set(this.buildTipoOptions(productos));
        this.marcasContexto.set([]);
      } else {
        this.marcasContexto.set(this.buildMarcaOptions(productos));
        this.tiposContexto.set([]);
      }
    } catch {
      if (requestId !== this.filtrosContextoRequestId) return;
      this.marcasContexto.set([]);
      this.tiposContexto.set([]);
    } finally {
      if (requestId === this.filtrosContextoRequestId) {
        this.cargandoFiltrosContexto.set(false);
      }
    }
  }

  private async fetchAllProducts(filters: BuscarProductosParams): Promise<Producto[]> {
    const firstPage = await firstValueFrom(
      this.productosService.buscar({ ...filters, page: 1, per_page: 100 })
    );

    const productos = [...firstPage.items];
    if (firstPage.total_pages <= 1) return productos;

    const requests: Array<Promise<{ items: Producto[] }>> = [];
    for (let page = 2; page <= firstPage.total_pages; page += 1) {
      requests.push(
        firstValueFrom(this.productosService.buscar({ ...filters, page, per_page: 100 }))
      );
    }

    const pages = await Promise.all(requests);
    for (const page of pages) {
      productos.push(...page.items);
    }

    return productos;
  }

  private buildSearchParams(): BuscarProductosParams {
    const params: BuscarProductosParams = {
      page: this.paginaActual(),
      per_page: this.perPageDefault,
      q: this.nombreAplicado(),
      orden: this.orden(),
    };

    if (this.scope() === 'general') {
      const marcaId = this.marcaFiltroId();
      const tipoId = this.tipoFiltroId();
      if (marcaId) params.marcas = [marcaId];
      if (tipoId) params.tipos = [tipoId];
      return params;
    }

    if (this.scope() === 'marca') {
      params.marcas = [this.contextId()!];
      const tipoId = this.tipoFiltroId();
      if (tipoId) params.tipos = [tipoId];
      return params;
    }

    // scope === 'tipo'
    params.tipos = [this.contextId()!];
    const marcaId = this.marcaFiltroId();
    if (marcaId) params.marcas = [marcaId];
    return params;
  }

  private buildMarcaOptions(productos: Producto[]): FilterOption[] {
    const marcas = new Map<number, string>();
    for (const p of productos) marcas.set(p.marca_id, p.marca_nombre);
    return Array.from(marcas.entries())
      .map(([id, nombre]) => ({ id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  private buildTipoOptions(productos: Producto[]): FilterOption[] {
    const tipos = new Map<number, string>();
    for (const p of productos) tipos.set(p.categoria_id, p.categoria_nombre);
    return Array.from(tipos.entries())
      .map(([id, nombre]) => ({ id, nombre }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }

  private formatCategoriaNombre(categoria: Categoria): string {
    return categoria.padre_nombre
      ? `${categoria.padre_nombre} / ${categoria.nombre}`
      : categoria.nombre;
  }

  private navegarConQuery(changes: {
    q?: string | null;
    marca?: number | null;
    tipo?: number | null;
    orden?: OrdenProductos | null;
    page?: number | null;
  }): void {
    const q = changes.q !== undefined ? changes.q : this.nombreAplicado();
    const marca = changes.marca !== undefined ? changes.marca : this.marcaFiltroId();
    const tipo = changes.tipo !== undefined ? changes.tipo : this.tipoFiltroId();
    const orden = changes.orden !== undefined ? changes.orden : this.orden();
    const page = changes.page !== undefined ? changes.page : this.paginaActual();

    const queryParams: Record<string, number | string | null> = {
      q: q?.trim() ? q.trim() : null,
      page: page && page > 1 ? page : null,
      orden: orden ?? null,
    };

    if (this.scope() !== 'marca') queryParams['marca'] = marca;
    if (this.scope() !== 'tipo') queryParams['tipo'] = tipo;

    this.router.navigate([], { relativeTo: this.route, queryParams });
  }

  private normalizeScope(scope: unknown): SearchScope {
    return scope === 'marca' || scope === 'tipo' ? scope : 'general';
  }

  private parseOrden(value: string | null | undefined): OrdenProductos | null {
    return value === 'precio_asc' || value === 'precio_desc' ? value : null;
  }

  private parsePositiveInt(value: string | null): number | null {
    if (!value) return null;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) return null;
    return parsed;
  }
}
