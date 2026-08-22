import { Injectable, inject } from '@angular/core';
import { from, map, Observable } from 'rxjs';
import { Parametro, ParametrosMap } from '../models/parametro.model';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable({ providedIn: 'root' })
export class ParametrosService {
  private readonly sb = inject(SupabaseService);

  getAll(): Observable<Parametro[]> {
    return from(this.getAllAsync());
  }

  getMap(): Observable<ParametrosMap> {
    return this.getAll().pipe(
      map(lista => Object.fromEntries(lista.map(p => [p.clave, p.valor])))
    );
  }

  private async getAllAsync(): Promise<Parametro[]> {
    const { data, error } = await this.sb.client
      .from('parametro')
      .select('clave, valor, descripcion');
    if (error) throw error;
    return (data ?? []) as Parametro[];
  }
}
