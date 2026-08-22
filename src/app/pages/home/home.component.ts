import { Component, inject, signal, computed, OnInit, WritableSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { BannersService } from '../../core/services/banners.service';
import { ProductosService } from '../../core/services/productos.service';
import { MarcasService } from '../../core/services/marcas.service';
import { CategoriasService } from '../../core/services/categorias.service';
import { ParametrosService } from '../../core/services/parametros.service';
import { Banner } from '../../core/models/banner.model';
import { Producto } from '../../core/models/producto.model';
import { Marca } from '../../core/models/marca.model';
import { Categoria } from '../../core/models/categoria.model';
import { ParametrosMap } from '../../core/models/parametro.model';
import { ProductoCardComponent } from '../../shared/producto-card/producto-card.component';

@Component({
  selector: 'app-home',
  imports: [SkeletonModule, ButtonModule, InputTextModule, RouterLink, ProductoCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private readonly router             = inject(Router);
  private readonly bannersService     = inject(BannersService);
  private readonly productosService   = inject(ProductosService);
  private readonly marcasService      = inject(MarcasService);
  private readonly categoriasService  = inject(CategoriasService);
  private readonly parametrosService  = inject(ParametrosService);

  banners          = signal<Banner[]>([]);
  cargandoBanners  = signal(true);

  destacados          = signal<Producto[]>([]);
  cargandoDestacados  = signal(true);

  marcas          = signal<Marca[]>([]);
  cargandoMarcas  = signal(true);

  categorias          = signal<Categoria[]>([]);
  cargandoCategorias  = signal(true);

  parametros = signal<ParametrosMap>({});
  busquedaHome = signal('');

  // Se ocultan los precios solo si el parámetro es exactamente "NO".
  mostrarPrecios = computed(() => (this.parametros()['mostrar_precios'] ?? 'SI').toUpperCase() !== 'NO');

  categoriasPadre = computed(() => this.categorias().filter(c => c.padre_id === null));

  readonly imageBase = this.bannersService.imageBase;

  private readonly catPalette = [
    '#f97316', '#03045e', '#0077b6', '#48cae4',
    '#52b788', '#e76f51', '#264653', '#e9c46a',
  ];

  catColor(index: number): string {
    return this.catPalette[index % this.catPalette.length];
  }

  whatsappProductoUrl(producto: Producto): string {
    const num = this.parametros()['whatsapp'];
    if (!num) return '#';
    const texto = encodeURIComponent(`Hola! Me interesa el producto: ${producto.nombre}`);
    return `https://wa.me/${num}?text=${texto}`;
  }

  // ── Indicators — dots por página ─────────────────────────────────────────────
  bannerIdx   = signal(0);
  destIdx     = signal(0);
  catIdx      = signal(0);
  marcasIdx   = signal(0);

  private itemsPerPage(): number {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1200;
    if (w >= 1200) return 5;
    if (w >= 992)  return 4;
    if (w >= 768)  return 3;
    return 2;
  }

  // Math.round (no Math.ceil): la última "página" parcial no genera scroll extra,
  // por lo que el índice máximo alcanzable es Math.round(total/perPage), no Math.ceil.
  destPageCount   = computed(() => Math.max(1, Math.round(this.destacados().length       / this.itemsPerPage())));
  catPageCount    = computed(() => Math.max(1, Math.round(this.categoriasPadre().length  / this.itemsPerPage())));
  marcasPageCount = computed(() => Math.max(1, Math.round(this.marcas().length           / this.itemsPerPage())));

  range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  onBannerScroll(el: HTMLElement): void {
    const w = el.clientWidth;
    if (w > 0) this.bannerIdx.set(Math.round(el.scrollLeft / w));
  }

  onRowScroll(el: HTMLElement, idx: WritableSignal<number>, pageCount: number): void {
    const w = el.clientWidth;
    if (w <= 0) return;
    // Cuando el usuario llega al final del scroll, forzar el último dot aunque
    // scrollLeft no alcance exactamente (pageCount-1)*cW por el ancho fraccionario de items
    if (el.scrollLeft + w >= el.scrollWidth - 2) {
      idx.set(pageCount - 1);
    } else {
      idx.set(Math.round(el.scrollLeft / w));
    }
  }

  jumpToPage(el: HTMLElement, page: number): void {
    el.scrollTo({ left: page * el.clientWidth, behavior: 'smooth' });
  }

  readonly trustSignals = [
    { icon: 'pi pi-truck',      label: 'Envíos a todo el país' },
    { icon: 'pi pi-headphones', label: 'Atención personalizada' },
    { icon: 'pi pi-shield',     label: 'Calidad garantizada' },
    { icon: 'pi pi-star',       label: 'Más de 10 años en el rubro' },
  ];

  scrollRow(el: HTMLElement, dir: 1 | -1): void {
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  }

  actualizarBusquedaHome(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.busquedaHome.set(target?.value ?? '');
  }

  buscarProductos(): void {
    const nombre = this.busquedaHome().trim();

    void this.router.navigate(['/buscar/productos'], {
      queryParams: {
        q: nombre || null
      }
    });
  }

  ngOnInit(): void {
    this.bannersService.getAll().subscribe({
      next: data => { this.banners.set(data); this.cargandoBanners.set(false); },
      error: ()   => this.cargandoBanners.set(false)
    });

    this.productosService.getDestacados().subscribe({
      next: data => { this.destacados.set(data); this.cargandoDestacados.set(false); },
      error: ()   => this.cargandoDestacados.set(false)
    });

    this.marcasService.getAll().subscribe({
      next: data => { this.marcas.set(data); this.cargandoMarcas.set(false); },
      error: ()   => this.cargandoMarcas.set(false)
    });

    this.categoriasService.getAll().subscribe({
      next: data => { this.categorias.set(data); this.cargandoCategorias.set(false); },
      error: ()   => this.cargandoCategorias.set(false)
    });

    this.parametrosService.getMap().subscribe({
      next: data => this.parametros.set(data)
    });
  }
}
