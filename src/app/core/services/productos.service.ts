import { Injectable, inject } from '@angular/core';
import { from, Observable } from 'rxjs';
import { Marca } from '../models/marca.model';
import { Categoria } from '../models/categoria.model';
import { Producto } from '../models/producto.model';
import { environment } from '../../../environments/environment';
import { SupabaseService } from '../supabase/supabase.service';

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

const VISTA = 'vw_producto_detalle';
const PER_PAGE_DEFAULT = 12;

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly sb = inject(SupabaseService);
  readonly imageBase = environment.imageBase;

  getDestacados(): Observable<Producto[]> {
    return from(this.getDestacadosAsync());
  }

  getOfertas(): Observable<Producto[]> {
    return from(this.getOfertasAsync());
  }

  getFiltros(): Observable<FiltrosPublicos> {
    return from(this.getFiltrosAsync());
  }

  getById(id: number): Observable<Producto> {
    return from(this.getByIdAsync(id));
  }

  buscar(params: BuscarProductosParams = {}): Observable<ProductosPaginados> {
    return from(this.buscarAsync(params));
  }

  // ── Async ──────────────────────────────────────────────────────────────

  private async getDestacadosAsync(): Promise<Producto[]> {
    // Un producto destacado es el que tiene la etiqueta "Destacado".
    const { data: etiquetas, error: etError } = await this.sb.client
      .from('etiqueta')
      .select('id')
      .ilike('nombre', 'Destacado')
      .limit(1);
    if (etError) throw etError;

    const etiquetaId = etiquetas?.[0]?.id ?? null;

    // Sin etiqueta "Destacado": fallback a los 10 productos activos más recientes.
    if (etiquetaId === null) {
      const { data, error } = await this.sb.client
        .from(VISTA)
        .select('*')
        .eq('activo', 1)
        .order('creado_el', { ascending: false })
        .limit(10);
      if (error) throw error;
      return (data ?? []) as Producto[];
    }

    const { data, error } = await this.sb.client
      .from(VISTA)
      .select('*')
      .eq('activo', 1)
      .contains('etiqueta_ids', [etiquetaId])
      .order('creado_el', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Producto[];
  }

  private async getOfertasAsync(): Promise<Producto[]> {
    const { data, error } = await this.sb.client
      .from(VISTA)
      .select('*')
      .eq('activo', 1)
      .gt('descuento', 0)
      .order('descuento', { ascending: false })
      .limit(24);
    if (error) throw error;
    return (data ?? []) as Producto[];
  }

  private async getByIdAsync(id: number): Promise<Producto> {
    const { data, error } = await this.sb.client
      .from(VISTA)
      .select('*')
      .eq('id', id)
      .eq('activo', 1)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Producto no encontrado');
    return data as Producto;
  }

  private async getFiltrosAsync(): Promise<FiltrosPublicos> {
    const [marcas, categorias, etiquetas] = await Promise.all([
      this.sb.client.from('marca').select('id, nombre, imagen').order('nombre'),
      this.sb.client
        .from('vw_categoria_detalle')
        .select('id, nombre, padre_id, padre_nombre, imagen')
        .order('nombre'),
      this.sb.client.from('etiqueta').select('id, nombre').order('nombre'),
    ]);

    if (marcas.error) throw marcas.error;
    if (categorias.error) throw categorias.error;
    if (etiquetas.error) throw etiquetas.error;

    return {
      marcas: (marcas.data ?? []) as Marca[],
      categorias: (categorias.data ?? []) as Categoria[],
      etiquetas: (etiquetas.data ?? []) as { id: number; nombre: string }[],
    };
  }

  private async buscarAsync(params: BuscarProductosParams): Promise<ProductosPaginados> {
    const page = params.page && params.page > 0 ? params.page : 1;
    const perPage = params.per_page && params.per_page > 0 ? params.per_page : PER_PAGE_DEFAULT;
    const desde = (page - 1) * perPage;
    const hasta = desde + perPage - 1;

    let query = this.sb.client.from(VISTA).select('*', { count: 'exact' }).eq('activo', 1);

    const q = params.q?.trim();
    if (q) {
      // Se limpian los caracteres que rompen la sintaxis de PostgREST `.or()`.
      const termino = `%${q.replace(/[,()]/g, ' ')}%`;
      query = query.or(`nombre.ilike.${termino},descripcion.ilike.${termino},codigo.ilike.${termino}`);
    }

    if (params.marcas?.length) {
      query = query.in('marca_id', params.marcas);
    }

    if (params.tipos?.length) {
      // Un "tipo" puede ser una categoría padre: incluye sus productos directos
      // y los de sus categorías hijas.
      const ids = params.tipos.join(',');
      query = query.or(`categoria_id.in.(${ids}),categoria_padre_id.in.(${ids})`);
    }

    if (params.etiquetas?.length) {
      query = query.overlaps('etiqueta_ids', params.etiquetas);
    }

    if (params.orden === 'precio_asc') {
      query = query.order('precio_final', { ascending: true });
    } else if (params.orden === 'precio_desc') {
      query = query.order('precio_final', { ascending: false });
    } else {
      query = query.order('nombre', { ascending: true });
    }

    query = query.range(desde, hasta);

    const { data, count, error } = await query;
    if (error) throw error;

    const total = count ?? 0;
    return {
      items: (data ?? []) as Producto[],
      total,
      page,
      per_page: perPage,
      total_pages: perPage > 0 ? Math.ceil(total / perPage) : 0,
    };
  }
}
