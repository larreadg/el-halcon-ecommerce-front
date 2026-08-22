import { Injectable, inject } from '@angular/core';
import { from, Observable } from 'rxjs';
import { Banner } from '../models/banner.model';
import { environment } from '../../../environments/environment';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable({ providedIn: 'root' })
export class BannersService {
  private readonly sb = inject(SupabaseService);
  readonly imageBase = environment.imageBase;

  getAll(): Observable<Banner[]> {
    return from(this.getAllAsync());
  }

  private async getAllAsync(): Promise<Banner[]> {
    // Solo banners vigentes (fecha actual dentro del rango).
    const hoy = new Date().toISOString().slice(0, 10);
    const { data, error } = await this.sb.client
      .from('banner')
      .select('id, nombre, descripcion, imagen, imagen_mobile, fecha_desde, fecha_hasta')
      .lte('fecha_desde', hoy)
      .gte('fecha_hasta', hoy)
      .order('fecha_desde', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Banner[];
  }
}
