import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Marca } from '../models/marca.model';
import { Categoria } from '../models/categoria.model';
import { Producto } from '../models/producto.model';
import { HalconApiResponse } from '../models/banner.model';
import { environment } from '../../../environments/environment';

export type OrdenProductos = 'precio_asc' | 'precio_desc';

export interface BuscarProductosParams {
  page?: number;
  per_page?: number;
  q?: string | null;
  marcas?: number[];
  tipos?: number[];
  etiquetas?: number[];
  orden?: OrdenProductos | null;
}

export interface ProductosPaginados {
  items: Producto[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface FiltrosPublicos {
  marcas: Marca[];
  categorias: Categoria[];
  etiquetas: { id: number; nombre: string }[];
}

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;
  readonly imageBase = environment.imageBase;

  getDestacados(): Observable<Producto[]> {
    return this.http
      .get<HalconApiResponse<Producto[]>>(`${this.baseUrl}/productos/destacados`)
      .pipe(map(res => res.data));
  }

  getOfertas(): Observable<Producto[]> {
    return this.http
      .get<HalconApiResponse<Producto[]>>(`${this.baseUrl}/productos/ofertas`)
      .pipe(map(res => res.data));
  }

  getFiltros(): Observable<FiltrosPublicos> {
    return this.http
      .get<HalconApiResponse<FiltrosPublicos>>(`${this.baseUrl}/filtros`)
      .pipe(map(res => res.data));
  }

  getById(id: number): Observable<Producto> {
    return this.http
      .get<HalconApiResponse<Producto>>(`${this.baseUrl}/productos/${id}`)
      .pipe(map(res => res.data));
  }

  buscar(params: BuscarProductosParams = {}): Observable<ProductosPaginados> {
    const sp = new URLSearchParams();

    if (params.page) sp.set('page', String(params.page));
    if (params.per_page) sp.set('per_page', String(params.per_page));
    if (params.q?.trim()) sp.set('q', params.q.trim());
    if (params.orden) sp.set('orden', params.orden);

    for (const id of params.marcas ?? []) sp.append('marca[]', String(id));
    for (const id of params.tipos ?? []) sp.append('tipos[]', String(id));
    for (const id of params.etiquetas ?? []) sp.append('etiquetas[]', String(id));

    const query = sp.toString();
    const url = query ? `${this.baseUrl}/productos?${query}` : `${this.baseUrl}/productos`;

    return this.http
      .get<HalconApiResponse<ProductosPaginados>>(url)
      .pipe(map(res => res.data));
  }
}
