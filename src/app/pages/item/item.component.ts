import { DecimalPipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { ParametrosMap } from '../../core/models/parametro.model';
import { Producto } from '../../core/models/producto.model';
import { ParametrosService } from '../../core/services/parametros.service';
import { ProductosService } from '../../core/services/productos.service';

interface FichaItem {
  label: string;
  value: string;
}

@Component({
  selector: 'app-item',
  imports: [RouterLink, DecimalPipe, NgClass, SkeletonModule, ButtonModule, TagModule, TooltipModule],
  templateUrl: './item.component.html',
  styleUrl: './item.component.scss'
})
export class ItemComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productosService = inject(ProductosService);
  private readonly parametrosService = inject(ParametrosService);

  private requestId = 0;

  readonly imageBase = this.productosService.imageBase;

  readonly cargando = signal(true);
  readonly notFound = signal(false);
  readonly producto = signal<Producto | null>(null);
  readonly parametros = signal<ParametrosMap>({});
  readonly imagenActiva = signal(0);

  readonly imagenPrincipal = computed(() => {
    const producto = this.producto();
    if (!producto?.imagenes.length) return null;

    const index = this.imagenActiva();
    return producto.imagenes[index] ?? producto.imagenes[0] ?? null;
  });

  readonly descripcionParrafos = computed(() => {
    const descripcion = this.producto()?.descripcion ?? '';
    return descripcion
      .split(/\r?\n+/)
      .map(parrafo => parrafo.trim())
      .filter(Boolean);
  });

  readonly verMasDescripcion = signal(false);

  readonly hayDescripcionLarga = computed(() => {
    const parrafos = this.descripcionParrafos();
    return parrafos.length > 3 || parrafos.join(' ').length > 450;
  });

  readonly fichaRapida = computed<FichaItem[]>(() => {
    const producto = this.producto();
    if (!producto) return [];

    return [
      {
        label: 'Código',
        value: producto.codigo?.trim() || `#${producto.id}`,
      },
      {
        label: 'Marca',
        value: producto.marca_nombre,
      },
      {
        label: 'Categoría',
        value: producto.categoria_padre_nombre
          ? `${producto.categoria_padre_nombre} / ${producto.categoria_nombre}`
          : producto.categoria_nombre,
      },
      {
        label: 'Etiquetas',
        value: producto.etiquetas.length
          ? producto.etiquetas.map(etiqueta => etiqueta.nombre).join(', ')
          : 'Sin etiquetas publicadas',
      },
    ];
  });

  // Se ocultan los precios solo si el parámetro es exactamente "NO".
  readonly mostrarPrecios = computed(() => (this.parametros()['mostrar_precios'] ?? 'SI').toUpperCase() !== 'NO');

  readonly whatsappDisponible = computed(() => Boolean(this.parametros()['whatsapp']));

  readonly whatsappUrl = computed(() => {
    const numero = this.parametros()['whatsapp'];
    const producto = this.producto();

    if (!numero || !producto) return '#';

    const codigo = producto.codigo?.trim() ? ` (código ${producto.codigo.trim()})` : '';
    const texto = encodeURIComponent(`Hola! Quiero consultar por ${producto.nombre}${codigo}.`);
    return `https://wa.me/${numero}?text=${texto}`;
  });

  ngOnInit(): void {
    this.parametrosService.getMap()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: parametros => this.parametros.set(parametros)
      });

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const id = Number(params.get('id'));

        if (!Number.isInteger(id) || id <= 0) {
          this.producto.set(null);
          this.notFound.set(true);
          this.cargando.set(false);
          return;
        }

        void this.cargarProducto(id);
      });
  }

  seleccionarImagen(index: number): void {
    this.imagenActiva.set(index);
  }

  copiarCodigo(): void {
    const codigo = this.producto()?.codigo?.trim();
    if (codigo) {
      navigator.clipboard.writeText(codigo).catch(() => {});
    }
  }

  private async cargarProducto(id: number): Promise<void> {
    const requestId = ++this.requestId;
    this.cargando.set(true);
    this.notFound.set(false);

    try {
      const producto = await firstValueFrom(this.productosService.getById(id));

      if (requestId !== this.requestId) return;
      if (!producto) throw new Error('Producto no encontrado');

      this.producto.set(producto);
      this.imagenActiva.set(0);
      this.verMasDescripcion.set(false);
    } catch {
      if (requestId !== this.requestId) return;
      this.producto.set(null);
      this.notFound.set(true);
    } finally {
      if (requestId === this.requestId) {
        this.cargando.set(false);
      }
    }
  }
}
