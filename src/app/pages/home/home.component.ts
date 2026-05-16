import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CarouselModule } from 'primeng/carousel';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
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

@Component({
  selector: 'app-home',
  imports: [CarouselModule, SkeletonModule, ButtonModule, DecimalPipe, NgTemplateOutlet, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private readonly bannersService     = inject(BannersService);
  private readonly productosService   = inject(ProductosService);
  private readonly marcasService      = inject(MarcasService);
  private readonly categoriasService  = inject(CategoriasService);
  private readonly parametrosService  = inject(ParametrosService);

  banners          = signal<Banner[]>([]);
  cargandoBanners  = signal(true);

  destacados          = signal<Producto[]>([]);
  cargandoDestacados  = signal(true);

  ofertas          = signal<Producto[]>([]);
  cargandoOfertas  = signal(true);

  marcas          = signal<Marca[]>([]);
  cargandoMarcas  = signal(true);

  categorias          = signal<Categoria[]>([]);
  cargandoCategorias  = signal(true);

  parametros = signal<ParametrosMap>({});

  categoriasPadre = computed(() => this.categorias().filter(c => c.padre_id === null));

  destacadosTagId = computed(() => {
    for (const producto of this.destacados()) {
      const tag = producto.etiquetas.find(e => e.nombre.toLowerCase() === 'destacados');
      if (tag) return tag.id;
    }
    return null;
  });

  readonly imageBase = this.bannersService.imageBase;

  whatsappProductoUrl(producto: Producto): string {
    const num = this.parametros()['whatsapp'];
    if (!num) return '#';
    const texto = encodeURIComponent(`Hola! Me interesa el producto: ${producto.nombre}`);
    return `https://wa.me/${num}?text=${texto}`;
  }

  readonly trustSignals = [
    { icon: 'pi pi-truck',      label: 'Envíos a todo el país' },
    { icon: 'pi pi-headphones', label: 'Atención personalizada' },
    { icon: 'pi pi-shield',     label: 'Calidad garantizada' },
    { icon: 'pi pi-star',       label: 'Más de 10 años en el rubro' },
  ];

  readonly categoriaColors = [
    '#f97316', '#03045e', '#0077b6', '#00b4d8',
    '#ef476f', '#06d6a0', '#7209b7', '#023e8a',
  ];

  readonly carouselResponsiveOptions = [
    { breakpoint: '1199px', numVisible: 5, numScroll: 1 },
    { breakpoint: '991px',  numVisible: 4, numScroll: 1 },
    { breakpoint: '767px',  numVisible: 2, numScroll: 1 },
  ];

  readonly marcasResponsiveOptions = [
    { breakpoint: '1199px', numVisible: 6, numScroll: 1 },
    { breakpoint: '991px',  numVisible: 4, numScroll: 1 },
    { breakpoint: '767px',  numVisible: 2, numScroll: 1 },
  ];

  ngOnInit(): void {
    this.bannersService.getAll().subscribe({
      next: data => { this.banners.set(data); this.cargandoBanners.set(false); },
      error: ()   => this.cargandoBanners.set(false)
    });

    this.productosService.getDestacados().subscribe({
      next: data => { this.destacados.set(data); this.cargandoDestacados.set(false); },
      error: ()   => this.cargandoDestacados.set(false)
    });

    this.productosService.getOfertas().subscribe({
      next: data => { this.ofertas.set(data); this.cargandoOfertas.set(false); },
      error: ()   => this.cargandoOfertas.set(false)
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
