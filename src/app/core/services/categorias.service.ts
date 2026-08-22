import { Injectable, inject } from '@angular/core';
import { from, Observable } from 'rxjs';
import { Categoria } from '../models/categoria.model';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private readonly sb = inject(SupabaseService);

  getAll(): Observable<Categoria[]> {
    return from(this.getAllAsync());
  }

  private async getAllAsync(): Promise<Categoria[]> {
    const { data, error } = await this.sb.client
      .from('vw_categoria_detalle')
      .select('id, nombre, padre_id, padre_nombre, imagen')
      .order('nombre');
    if (error) throw error;
    return (data ?? []) as Categoria[];
  }
}
