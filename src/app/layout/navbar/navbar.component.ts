import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DrawerModule } from 'primeng/drawer';
import { SkeletonModule } from 'primeng/skeleton';
import { CategoriasService } from '../../core/services/categorias.service';
import { Categoria } from '../../core/models/categoria.model';

interface GrupoCategoria {
  padre: string | null;
  hijos: Categoria[];
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, ButtonModule, InputTextModule, DrawerModule, SkeletonModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly categoriasService = inject(CategoriasService);

  drawerVisible = signal(false);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  busqueda = signal('');

  grupos = computed<GrupoCategoria[]>(() => {
    const cats = this.categorias();
    const mapa = new Map<string, GrupoCategoria>();

    for (const cat of cats) {
      const clave = cat.padre_nombre ?? '__raiz__';
      if (!mapa.has(clave)) {
        mapa.set(clave, { padre: cat.padre_nombre, hijos: [] });
      }
      mapa.get(clave)!.hijos.push(cat);
    }

    return Array.from(mapa.values());
  });

  ngOnInit(): void {
    this.categoriasService.getAll().subscribe({
      next: data => {
        this.categorias.set(data);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  abrirDrawer(): void {
    this.drawerVisible.set(true);
  }

  cerrarDrawer(): void {
    this.drawerVisible.set(false);
  }

  actualizarBusqueda(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.busqueda.set(target?.value ?? '');
  }

  buscarProductos(): void {
    const nombre = this.busqueda().trim();

    this.cerrarDrawer();
    void this.router.navigate(['/buscar/productos'], {
      queryParams: {
        q: nombre || null
      }
    });
  }
}
